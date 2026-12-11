"""Measurement fixtures, not a contact detector or physical pressure estimate.
The 1e-6 m tolerance is for numeric arithmetic only. Intent labels are set
by fixture design, not inferred from motion. Requires material-filtered archive.
"""
import sys, json, zipfile, itertools
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.optimize import brentq
TOL=1e-6
z=zipfile.ZipFile(sys.argv[1]); results=[]; geometry=[]
for model in ('sample0','sample1'):
    r=json.loads(z.read(model+'-60_01.json')); shapes={}
    for side in ('left','right'):
        p=np.asarray(r['bindPositions'][side],dtype=float)
        masks=[np.array([v['region']==region for v in r['vertexIDs'][side]]) for region in ('heel','toe')]
        assert all(x.any() for x in masks)
        def height(a,masks=masks): return np.array([a[m,1].min() for m in masks])
        def rotate(angle): return Rotation.from_euler('x',angle,degrees=True).apply(p-p.mean(0))+p.mean(0)
        def delta(angle): return np.diff(height(rotate(angle)))[0]
        angles=np.linspace(-85,85,171); crossings=[(a,b) for a,b in zip(angles[:-1],angles[1:]) if delta(a)*delta(b)<0]
        if not crossings:
            zeros=[a for a in angles if abs(delta(a))<=TOL]; assert zeros, (model,side,'no common support plane')
            flat=min(zeros,key=abs)
        else: flat=min((brentq(delta,a,b,xtol=1e-12) for a,b in crossings),key=abs)
        both=rotate(flat); both[:,1]-=both[:,1].min()
        variants={'both':both,'none':both+np.array([0,.1,0])}
        for name,idx in [('heel',0),('toe',1)]:
            candidates=[rotate(a) for a in angles if height(rotate(a))[1-idx]-height(rotate(a))[idx]>TOL]
            assert candidates,(model,side,name,'support region not separable')
            chosen=min(candidates,key=lambda a:abs(height(a)[1-idx]-height(a)[idx]-.03));chosen[:,1]-=chosen[:,1].min();variants[name]=chosen
        expected={'both':[1,1],'none':[0,0],'heel':[1,0],'toe':[0,1]}
        for name,a in variants.items():
            actual=(np.abs(height(a))<=TOL).astype(int).tolist();assert actual==expected[name],(model,side,name,actual,height(a))
            assert a[:,1].min()>=-TOL
        shapes[side]=(variants,height,expected)
        geometry.append(dict(model=model,side=side,vertices=len(p),flatPitchDeg=flat,regionCounts=[int(m.sum()) for m in masks],boundsM=np.ptp(p,axis=0).tolist(),heights={k:height(a).tolist() for k,a in variants.items()}))
        a=variants['both']; shifted=a+np.array([.12,0,0]); disp=np.linalg.norm((shifted-a)[:,[0,2]],axis=1)
        np.testing.assert_allclose(disp,.12,atol=TOL,rtol=0);np.testing.assert_allclose(height(shifted),height(a),atol=TOL,rtol=0)
        for intentional in (True,False): results.append(dict(model=model,side=side,case='slide',intentional=intentional,expectedAbnormalSlip=not intentional,measuredDisplacementM=float(disp.max())))
        for region in ('heel','toe'):
            a=variants[region]; idx=int(a[:,1].argmin()); pivot=a[idx]; moved=Rotation.from_euler('y',25,degrees=True).apply(a-pivot)+pivot
            np.testing.assert_allclose(moved[idx],pivot,atol=TOL,rtol=0);np.testing.assert_allclose(height(moved),height(a),atol=TOL,rtol=0)
            assert np.linalg.norm(moved-a,axis=1).max()>TOL
            results.append(dict(model=model,side=side,case='pivot-'+region,anchorErrorM=float(np.linalg.norm(moved[idx]-pivot))))
        penetration=a-np.array([0,.05,0]);np.testing.assert_allclose(penetration[:,1].min(),-.05,atol=TOL,rtol=0);results.append(dict(model=model,side=side,case='penetration',depthM=float(-penetration[:,1].min())))
    for left,right in itertools.product(('none','heel','toe','both'),repeat=2):
        actual=[];expected=[]
        for side,kind in [('left',left),('right',right)]:
            var,height,exp=shapes[side];actual+=list((abs(height(var[kind]))<=TOL).astype(int));expected+=exp[kind]
        assert actual==expected
        results.append(dict(model=model,case='support-combination',left=left,right=right,expected=expected,actual=[int(x) for x in actual]))
print(json.dumps(dict(cases=len(results),passed=len(results),channelOrder=['LH','LF','RH','RF'],numericToleranceM=TOL,geometry=geometry,results=results),indent=2))
