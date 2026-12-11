"""Research-only decision layer. No animation, detector, or metric reimplementation.
Uses the existing ROADMAP.md targets, plus separately reported original-source tests,
independent reference coverage, and visual inspection. Unknown is not PASS.
The caller must supply actual measured values and evidence; fixtures below are synthetic.
"""
import json
import math
import sys
import unittest

LIMITS = {
    "support_slide_max_m": 0.05,
    "sole_penetration_max_m": 0.01,
    "visual_response_max_ms": 100.0,
    "specified_beat_error_max_ms": 50.0,
}
ZERO = (
    "unintended_float_frames", "left_right_errors", "nonfinite_frames",
    "false_locks", "missed_support_events", "unmatched_required_beats",
    "double_judgments", "success_motion_after_miss",
    "one_foot_only_chords", "regressions",
)
EVIDENCE = (
    "independent_support_labels", "reference_motion_comparison",
    "model_specific_floor_calibration", "full_body_visual_review",
    "original_source_tests", "all_required_cases_covered",
    "visual_response_measurement", "audio_visual_clock_alignment",
    "render_completion_measurement",
)

def number(x):
    return type(x) in (int, float) and math.isfinite(x) and x >= 0

def evaluate(r):
    fail, unknown = [], []
    def check(key, predicate):
        x = r.get(key)
        if not number(x):
            unknown.append(key)
        elif not predicate(x):
            fail.append(key)
    for key, limit in LIMITS.items():
        check(key, lambda x, lim=limit: x <= lim)
    for key in ZERO:
        check(key, lambda x: x == 0 and type(x) is int)
    fps = r.get("active_fps_windows")
    if not isinstance(fps, list) or not fps or not all(number(x) for x in fps):
        unknown.append("active_fps_windows")
    elif min(fps) < 30:
        fail.append("active_fps_windows")
    else:
        pass
    for key in EVIDENCE:
        # 'pass' only with a separately recorded review or measurement reference.
        obj = r.get(key)
        if not isinstance(obj, dict) or not isinstance(obj.get("evidence"), str) or not obj["evidence"].strip():
            unknown.append(key)
        elif obj.get("result") == "fail":
            fail.append(key)
        elif obj.get("result") != "pass":
            unknown.append(key)
    # A hardware or actual presentation test cannot be silently replaced by a
    # requestAnimationFrame callback, a dummy clock, or a CI software renderer.
    if r.get("physical_presentation_required") is True:
        item = r.get("physical_presentation")
        if not isinstance(item, dict) or not item.get("evidence") or item.get("result") not in ("pass","fail"):
            unknown.append("physical_presentation")
        elif item["result"] == "fail":
            fail.append("physical_presentation")
    return dict(status="FAIL" if fail else "UNVERIFIED" if unknown else "PASS",
                failed=fail, unverified=unknown,
                fps_60_target_met=(min(fps)>=60 if isinstance(fps,list) and fps and all(number(x) for x in fps) else None))

class ContractTests(unittest.TestCase):
    @staticmethod
    def fixture():
        r=dict(LIMITS)
        r.update({k:0 for k in ZERO})
        r.update({k:dict(result="pass",evidence="synthetic unit fixture only") for k in EVIDENCE})
        r["active_fps_windows"]=[60,30,60]
        return r
    def test_exact_existing_limits(self):
        self.assertEqual(evaluate(self.fixture())["status"],"PASS")
    def test_each_numeric_violation(self):
        for key,value in LIMITS.items():
            with self.subTest(key=key):
                r=self.fixture();r[key]=math.nextafter(value,math.inf)
                self.assertEqual(evaluate(r)["status"],"FAIL")
    def test_each_zero_violation(self):
        for key in ZERO:
            with self.subTest(key=key):
                r=self.fixture();r[key]=1
                self.assertEqual(evaluate(r)["status"],"FAIL")
    def test_each_missing_measurement(self):
        for key in (*LIMITS,*ZERO,*EVIDENCE,"active_fps_windows"):
            with self.subTest(key=key):
                r=self.fixture();r.pop(key)
                self.assertEqual(evaluate(r)["status"],"UNVERIFIED")
    def test_nonfinite_or_negative_or_boolean(self):
        for x in (float("nan"),float("inf"),-1,False,None,"0"):
            with self.subTest(x=x):
                r=self.fixture();r["support_slide_max_m"]=x
                self.assertEqual(evaluate(r)["status"],"UNVERIFIED")
    def test_fps_minimum_not_average(self):
        r=self.fixture();r["active_fps_windows"]=[120,29.999,120]
        self.assertEqual(evaluate(r)["status"],"FAIL")
    def test_60_target_separate(self):
        r=self.fixture();self.assertFalse(evaluate(r)["fps_60_target_met"])
        r["active_fps_windows"]=[60,61];self.assertTrue(evaluate(r)["fps_60_target_met"])
    def test_review_failure_beats_numeric_pass(self):
        for key in EVIDENCE:
            with self.subTest(key=key):
                r=self.fixture();r[key]["result"]="fail"
                self.assertEqual(evaluate(r)["status"],"FAIL")
    def test_missing_evidence_link(self):
        r=self.fixture();r["independent_support_labels"]={"result":"pass"}
        self.assertEqual(evaluate(r)["status"],"UNVERIFIED")
    def test_physical_measurement_not_assumed(self):
        r=self.fixture();r["physical_presentation_required"]=True
        self.assertEqual(evaluate(r)["status"],"UNVERIFIED")
    def test_fail_not_hidden_by_missing(self):
        r={"support_slide_max_m":0.051}
        self.assertEqual(evaluate(r)["status"],"FAIL")

if __name__=="__main__":
    if len(sys.argv)==2 and sys.argv[1]!="--test":
        result=evaluate(json.load(open(sys.argv[1],encoding="utf-8")))
        print(json.dumps(result,ensure_ascii=False,indent=2))
        sys.exit(0 if result["status"]=="PASS" else 1)
    unittest.main(argv=[sys.argv[0]],verbosity=2)
