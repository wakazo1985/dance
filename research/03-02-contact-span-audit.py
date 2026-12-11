"""Audit and reconstruct open-vrma inferred contact spans.
Usage: python 03-02-contact-span-audit.py original-bvh-replay.zip vrm-foot-reference.zip
The reference here is source metadata, not physical contact truth.
"""
import sys, json, zipfile
import numpy as np

z=zipfile.ZipFile(sys.argv[1]); v=zipfile.ZipFile(sys.argv[2]); report=[]; tracks={}
for name in sorted(n for n in v.namelist() if n.endswith('-before.json')):
    a=json.loads(v.read(name)); id=a['id']; b=json.loads(z.read(id+'-analysis.json')); m=json.loads(z.read(id+'-published.motion.json'))
    fps=b['fps']; t=np.array([r['t'] for r in a['rows']]); f=np.rint(t*fps).astype(int); old=np.array(a['contacts'],bool)
    assert np.array_equal(old[:,0],old[:,1]) and np.array_equal(old[:,2],old[:,3])
    assert np.max(abs(t-f/fps))<1e-9 and f.max()<b['frames']
    track={}
    for i,s in enumerate(['left','right']):
        spans=b['contacts'][s]; mask=np.zeros(b['frames'],bool)
        for start,end in spans: mask[round(start*fps):round(end*fps)+1]=True
        ref=mask[f]; pred=old[:,2*i]
        events=sorted([e for e in m['events'] if e.get('side')==s and e['type'] in ('contact','lift')],key=lambda e:e['t'])
        rebuilt=np.array([next((e['type']=='contact' for e in reversed(events) if e['t']<=time),False) for time in t])
        assert np.array_equal(pred,rebuilt)
        expected=[[min(lo,m['duration']),min(hi,m['duration'])] for lo,hi in spans if min(hi,m['duration'])-min(lo,m['duration'])>=.05]
        ranges=[[r['from'],r['to']] for r in m['ranges'] if r['type']=='footLock' and r['side']==s]
        assert expected==ranges
        first=np.zeros(len(t),bool)
        if spans and spans[0][0]==0: first=f<=round(spans[0][1]*fps)
        missed=ref&~pred
        height=np.array([row['foot'][s]['minHeight'] for row in a['rows']])
        report.append(dict(model=a['model'],id=id,side=s,frames=len(f),source_frames=b['frames'],source_positive=int(ref.sum()),old_positive=int(pred.sum()),false_relative_to_source=int((pred&~ref).sum()),missed_relative_to_source=int(missed.sum()),missed_initial=int((missed&first).sum()),missed_other=int((missed&~first).sum()),event_reproduction_mismatch=int(np.sum(rebuilt!=pred)),omitted_short_ranges=len(spans)-len(ranges),source_positive_above_bind_floor=int((ref&(height>0)).sum())))
        track[s]=ref.astype(int).tolist()
    tracks[name]={'fps':fps,'frames':f.tolist(),'source_inferred_contact':track}
print(json.dumps({'report':report,'tracks':tracks},indent=2))
