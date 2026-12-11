"""Known geometry fixtures on actual bind-pose foot meshes; not a contact classifier.
Run with fixed-mesh-vertex-tracks.zip. 1e-6 m numeric comparison tolerance
from MotionBricks test_foot_contacts.py, not a quality/physical contact threshold.
"""
import sys, zipfile, json
import numpy as np
from scipy.spatial.transform import Rotation
z=zipfile.ZipFile(sys.argv[1]); result=[]
for model in ('sample0','sample1'):
    r=json.loads(z.read(model+'-60_01.json'))
    for side in ('left','right'):
        for region in ('heel','toe'):
            pts=np.asarray(r['bindPositions'][side],dtype=np.float64)[[i for i,v in enumerate(r['vertexIDs'][side]) if v['region']==region]]
            idx=pts[:,1].argmin(); pts[:,1]-=pts[idx,1]
            for name,delta in [('rest',[0,0,0]),('lift',[0,.1,0]),('penetration',[0,-.05,0]),('slide',[.12,0,0]),('lift-and-move',[.12,.1,0])]:
                delta=np.asarray(delta); moved=pts+delta
                h=float(moved[:,1].min()); speed=float(np.linalg.norm((moved-pts)[:,[0,2]],axis=1).max())*30
                np.testing.assert_allclose(h,delta[1],atol=1e-6,rtol=0)
                np.testing.assert_allclose(speed,np.linalg.norm(delta[[0,2]])*30,atol=1e-6,rtol=0)
                result.append(dict(model=model,side=side,region=region,case=name,height=h,horizontalSpeedMps=speed))
            pivot=pts[idx].copy(); moved=Rotation.from_euler('x',25,degrees=True).apply(pts-pivot)+pivot
            np.testing.assert_allclose(moved[idx],pivot,atol=1e-6,rtol=0)
            motion=float(np.linalg.norm(moved-pts,axis=1).max()); assert motion>0
            result.append(dict(model=model,side=side,region=region,case='pivot',anchorErrorM=float(np.linalg.norm(moved[idx]-pivot)),otherVertexMaxMotionM=motion))
print(json.dumps({'cases':len(result),'passed':len(result),'maxPivotErrorM':max(x.get('anchorErrorM',0) for x in result),'results':result},indent=2))
