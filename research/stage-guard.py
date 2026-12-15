"""Research-stage execution guard. Does not change animation quality criteria.
A successful CI execution is not a completed research stage.
"""
import argparse
import hashlib
import json
from pathlib import Path
import sys
import unittest
from copy import deepcopy

ROOT = Path(__file__).resolve().parents[1]
ORDER = tuple(f"03-{i:02d}" for i in range(1, 13))
CURRENT = "03-03"  # historical contact evaluator only; not execution permission
REFERENCE_CURRENT = "03-02"
PRODUCTION_CURRENT = "01"
FEATURE_WORK = ("F-DDR", "F-MOTION", "F-AUDIO", "F-UI", "F-VRM", "F-PERF")
PROTECTED = {
    "ROADMAP.md": "958e604622bca53f3d17345d78e44491556e4b7d",
    "research/03-roadmap.md": "a7f56b6ec713fb1e76f8616cf5181fee85f889a2",
    "research/03-01-quality-gate.py": "dd796b55c70d1f39adbfe09045117636b5642b15",
    "research/03-01-evaluation-contract.md": "e7144fcb81c8cc4672db199cb796cf0c71519d41",
    "AGENTS.md": "f3e15d766b8950d6d6b0f4f85e7a765d79a28331",
    "index.html": "9c0c5d6de1b8126b52717c70cac5c448ef231446",
    "avatar.js": "7949e7015e05effa81d2389e40258622e0737e64",
}
REGIONS = ("LH", "LF", "RH", "RF")
ZERO = ("false_locks", "missed_support_events", "airborne_false_locks",
        "nonpivot_false_locks", "intentional_slide_false_locks",
        "jump_false_locks")
# The zeros for false locks and missed support events are from the existing
# evaluation contract, not a zero-error requirement for raw pressure prediction.

def blob_sha(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def integrity(root=ROOT):
    return [p for p, h in PROTECTED.items()
            if not (root / p).is_file() or blob_sha((root / p).read_bytes()) != h]

def counts(x):
    return (isinstance(x, dict) and set(x) == {"tp", "fp", "fn", "tn"}
            and all(type(n) is int and n >= 0 for n in x.values())
            and sum(x.values()) > 0)

def evidence_ref(x):
    return (isinstance(x, dict) and type(x.get("run_id")) is int
            and x["run_id"] > 0 and isinstance(x.get("artifact"), str)
            and bool(x["artifact"].strip()))

def contact_acceptance(data):
    """Evaluate only existing 03-03 conditions. Never use pressure as pin intent."""
    failures, missing = [], []
    matrix = data.get("contact_confusion")
    if not isinstance(matrix, dict) or set(matrix) != set(REGIONS) or not all(counts(v) for v in matrix.values()):
        missing.append("independent four-region contact confusion")
    if not evidence_ref(data.get("contact_evidence")):
        missing.append("contact evaluation evidence")
    pin = data.get("matched_fixed_support")
    if (not isinstance(pin, dict) or pin.get("same_measurement_conditions") is not True
            or pin.get("independent_intent_and_support") is not True
            or not evidence_ref(pin.get("evidence"))):
        missing.append("same-condition independent fixed-support and intent reference")
        pin = {}
    pm = pin.get("confusion")
    if not isinstance(pm, dict) or set(pm) != set(REGIONS) or not all(counts(v) for v in pm.values()):
        missing.append("four-region fixed-support confusion")
    else:
        if any(v["fp"] or v["fn"] for v in pm.values()):
            failures.append("fixed-support false positive/negative")
    coverage = pin.get("case_counts")
    for case in ("airborne", "pivot", "intentional_slide", "jump"):
        if not isinstance(coverage, dict) or type(coverage.get(case)) is not int or coverage[case] <= 0:
            missing.append("independent coverage: " + case)
    for k in ZERO:
        n = pin.get(k)
        if type(n) is not int or n < 0:
            missing.append(k)
        elif n:
            failures.append(k)
    return {"status": "FAIL" if failures else "UNVERIFIED" if missing else "PASS",
            "failed": failures, "unverified": missing}

def decision(stage, action, data, changed=()):
    """Historical decision logic, retained for existing unit tests; not live authorization."""
    if changed:
        return {"allowed": False, "reason": "protected files changed", "files": list(changed)}
    if stage in FEATURE_WORK:
        return {"allowed": action == "work",
                "reason": "independent feature work authorized; completion requires independent validation" if action == "work" else "feature completion evaluator unavailable"}
    if stage == "03-02" and action == "work":
        return {"allowed": True, "reason": "unresolved reference work authorized"}
    if stage not in ORDER or action not in ("work", "complete"):
        return {"allowed": False, "reason": "unknown stage or action"}
    if ORDER.index(stage) < ORDER.index(CURRENT):
        return {"allowed": False, "reason": "not the user-selected stage"}
    result = contact_acceptance(data)
    if stage == CURRENT and action == "work":
        return {"allowed": True, "reason": "work on current stage only", "acceptance": result}
    if stage == CURRENT:
        return {"allowed": result["status"] == "PASS", "acceptance": result}
    if stage == "03-04" and action == "work":
        return {"allowed": result["status"] == "PASS",
                "reason": "03-03 must pass before 03-04",
                "required_previous_stage": CURRENT, "acceptance": result}
    # Later-stage completion evaluators are not implemented. Do not invent
    # criteria or skip an intervening stage.
    return {"allowed": False, "reason": "later-stage authorization unavailable",
            "required_previous_stage": CURRENT, "acceptance": result}

def current_decision(stage, action, data, changed=()):
    """Current management gate; do not grant old research or feature permissions."""
    if changed:
        return {"allowed": False, "reason": "protected files changed", "files": list(changed)}
    result = {"allowed": False, "production_stage": PRODUCTION_CURRENT,
              "reference_stage": REFERENCE_CURRENT, "contact_evaluation_stage": CURRENT,
              "acceptance": contact_acceptance(data)}
    if (data.get("stage") != REFERENCE_CURRENT or data.get("production_stage") != PRODUCTION_CURRENT
            or data.get("contact_evaluation_stage") != CURRENT):
        return {**result, "reason": "stage metadata inconsistent"}
    if data.get("matched_fixed_support") is not None:
        return {**result, "reason": "no verified independent fixed-support artifact evaluator"}
    if stage == PRODUCTION_CURRENT and action == "work":
        return {**result, "allowed": True,
                "reason": "production 01 scope only; existing formal assignment and ownership required"}
    return {**result, "reason": "no authorization beyond production 01; reference 03-02 incomplete"}

class Tests(unittest.TestCase):
    def fixture(self):
        m = {r: {"tp": 5, "fp": 0, "fn": 0, "tn": 5} for r in REGIONS}
        e = {"run_id": 1, "artifact": "synthetic-unit-fixture"}
        return {"contact_confusion": deepcopy(m), "contact_evidence": e,
                "matched_fixed_support": {"same_measurement_conditions": True,
                    "independent_intent_and_support": True, "evidence": e,
                    "confusion": deepcopy(m),
                    "case_counts": {k: 1 for k in ("airborne","pivot","intentional_slide","jump")},
                    **{k: 0 for k in ZERO}}}
    def test_current_work(self):
        self.assertTrue(decision(CURRENT,"work",{})["allowed"])
    def test_missing(self):
        self.assertFalse(decision(CURRENT,"complete",{})["allowed"])
    def test_pass_logic_only(self):
        self.assertTrue(decision(CURRENT,"complete",self.fixture())["allowed"])
    def test_contact_not_pin(self):
        d=self.fixture();d.pop("matched_fixed_support")
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_each_error(self):
        for k in ZERO:
            d=self.fixture();d["matched_fixed_support"][k]=1
            self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_missing_region(self):
        d=self.fixture();d["contact_confusion"].pop("RH")
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_missing_case(self):
        d=self.fixture();d["matched_fixed_support"]["case_counts"]["jump"]=0
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_fake_success_string(self):
        self.assertFalse(decision(CURRENT,"complete",{"status":"PASS"})["allowed"])
    def test_confusion_errors(self):
        d=self.fixture();d["matched_fixed_support"]["confusion"]["LH"]["fp"]=1
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_changed_protected(self):
        self.assertFalse(decision(CURRENT,"work",{},["ROADMAP.md"])["allowed"])
    def test_later_block(self):
        for stage in ORDER[3:]:
            self.assertFalse(decision(stage,"work",{})["allowed"])
    def test_next_after_pass_logic_only(self):
        self.assertTrue(decision("03-04","work",self.fixture())["allowed"])
        self.assertFalse(decision("03-04","complete",self.fixture())["allowed"])
        self.assertFalse(decision("03-05","work",self.fixture())["allowed"])
    def test_earlier_block(self):
        self.assertFalse(decision("03-01","work",{})["allowed"])
        self.assertTrue(decision("03-02","work",{})["allowed"])
        self.assertFalse(decision("03-02","complete",{})["allowed"])
    def test_independent_feature_work(self):
        for package in FEATURE_WORK:
            self.assertTrue(decision(package,"work",{})["allowed"])
            self.assertFalse(decision(package,"complete",self.fixture())["allowed"])
            self.assertFalse(decision(package,"work",{},["ROADMAP.md"])["allowed"])
    def test_empty_evidence(self):
        d=self.fixture();d["contact_evidence"]["artifact"]=""
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])
    def test_invalid_counts(self):
        d=self.fixture();d["matched_fixed_support"]["false_locks"]=False
        self.assertFalse(decision(CURRENT,"complete",d)["allowed"])

def main():
    p=argparse.ArgumentParser()
    p.add_argument("action",choices=("work","complete","test","audit"))
    p.add_argument("stage",nargs="?",default=PRODUCTION_CURRENT)
    a=p.parse_args()
    if a.action=="test":
        unittest.main(argv=[sys.argv[0]],verbosity=2)
    changed=integrity()
    data=json.loads((ROOT/"research/stage-evidence.json").read_text(encoding="utf-8"))
    # No independent fixed-support measurement producer has yet passed the
    # original reference gate. Reject any hand-written replacement until its
    # actual artifact/measurement verifier is connected. Unit fixtures only
    # exercise the decision logic and never constitute evidence.
    if data.get("matched_fixed_support") is not None:
        print(json.dumps({"allowed":False,"reason":"no verified independent fixed-support artifact evaluator; do not trust self-reported metrics"},ensure_ascii=False))
        return 1
    if a.action=="audit":
        r={"allowed":not changed and current_decision(PRODUCTION_CURRENT,"work",data)["allowed"],
           "changed":changed,"acceptance":contact_acceptance(data),
           "current_scope":current_decision(PRODUCTION_CURRENT,"work",data),
           "reference_status":"UNVERIFIED"}
    else:
        r=current_decision(a.stage,a.action,data,changed)
    print(json.dumps(r,ensure_ascii=False,indent=2))
    return 0 if r["allowed"] else 1

if __name__=="__main__":
    sys.exit(main())
