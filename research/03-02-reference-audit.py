"""Reference audit only: don't turn absent pressure or task labels into truth.
Arguments: filtered mesh zip, UnderPressure zip, native dance zip, CoP zip, labelled dance zip.
"""
import sys, json, zipfile, io, hashlib
import numpy as np
import torch
from scipy.spatial.transform import Rotation

def npz(z,name):
    return np.load(io.BytesIO(z.read(name)),allow_pickle=False)

def require(a,msg):
    if not a: raise AssertionError(msg)

def main(paths):
    mesh,up,dance,cop,labelled=[zipfile.ZipFile(p) for p in paths]
    reports=[]
    for model in ('sample0','sample1'):
        for clip in ('60_01','60_02'):
            key=model+'-'+clip
            r=json.loads(mesh.read(key+'.json'))
            a=np.asarray(r['frames'],dtype=float); n=len(a)
            require(n=={'60_01':561,'60_02':525}[clip],key+' frames')
            require(np.isfinite(a).all(),key+' nonfinite pose')
            p=np.array(r['parents']);require(p[0]==-1 and all(0<=x<i for i,x in enumerate(p[1:],1)),key+' hierarchy')
            q=a[:,:,3:];err=float(abs(np.linalg.norm(q,axis=-1)-1).max())
            require((np.linalg.norm(q,axis=-1)>0).all(),key+' zero quaternion')
            rawNormViolations=int((abs(np.linalg.norm(q,axis=-1)-1)>1e-6).sum())
            # Published VRMA has normalized int16 quaternion channels. Raw
            # norms from the unmodified renderer are reported as-is; SciPy
            # Rotation normalizes for this independent FK calculation only.
            # Do not claim the raw norm passed the former strict check.
            q=q/np.linalg.norm(q,axis=-1,keepdims=True)
            require(abs(np.linalg.norm(q,axis=-1)-1).max()<1e-6,key+' normalized FK quaternion norm')
            rest=np.array(r['rest'])
            # Original normalized nodes' local translations should not change
            # except for the root. Measure residual, don't invent dance limit.
            change=np.linalg.norm(a[:,1:,:3]-rest[None,1:,:3],axis=2)
            pos=np.zeros(a.shape[:2]+(3,));rots=[]
            for i,parent in enumerate(p):
                local=Rotation.from_quat(q[:,i])
                if parent==-1:
                    rots.append(local);pos[:,i]=a[:,i,:3]
                else:
                    rots.append(rots[parent]*local)
                    pos[:,i]=pos[:,parent]+rots[parent].apply(a[:,i,:3])
            require(np.isfinite(pos).all(),key+' nonfinite FK')
            t=np.array([x['t'] for x in r['rows']]);np.testing.assert_allclose(t,np.arange(n)/30,rtol=0,atol=1e-9)
            verts=np.frombuffer(mesh.read(key+'.f32'),dtype='<f4').reshape(n,sum(r['counts']),3)
            require(np.isfinite(verts).all(),key+' nonfinite geometry')
            start=0;mins=[]
            for side,count in zip(('left','right'),r['counts']):
                ids=r['vertexIDs'][side]; require(len(ids)==count==len(set((v['mesh'],v['vertex']) for v in ids)),key+' vertex identity')
                part=verts[:,start:start+count];start+=count
                for region in ('heel','toe'):
                    i=[j for j,v in enumerate(ids) if v['region']==region];require(bool(i),key+' empty region')
                    h=part[:,i,1].min(1)-r['floor'];mins.append(h)
                    np.testing.assert_allclose(h,[x['foot'][side]['regions'][region]['height'] for x in r['rows']],atol=1e-6,rtol=0)
            h=np.stack(mins,1)
            # Deliberately unknown: not the predicted tags saved in source.
            truth=np.full((n,4),-1,dtype=np.int8)
            reports.append(dict(key=key,frames=n,joints=a.shape[1],maxRawQuaternionNormError=err,rawNormViolationsAt1e6=rawNormViolations,maxNonRootTranslationChangeM=float(change.max()),maxDepthM=float(max(0,-h.min())),depthOverHistorical1cm=int((h<-.01).any(1).sum()),physicalKnown=int((truth>=0).sum()),physicalUnknown=int((truth<0).sum())))
    # Original force-derived ground-truth, not network or geometry labels.
    samples=[];count=0;positives=np.zeros(4,dtype=np.int64);patterns=np.zeros(16,dtype=np.int64)
    for name in sorted(x for x in up.namelist() if x.endswith('.pt')):
        data=torch.load(io.BytesIO(up.read(name)),map_location='cpu',weights_only=True)
        c=data['contacts'];require(c.dtype==torch.bool and c.shape[1:]==(2,2),name+' labels')
        y=c.numpy().reshape(-1,4)[:,[2,0,3,1]]
        require(len(y)==len(data['positions'])==len(data['forces']),name+' length')
        require(torch.isfinite(data['positions']).all().item() and torch.isfinite(data['forces']).all().item(),name+' data')
        count+=len(y);positives+=y.sum(0);patterns+=np.bincount(y@np.array([1,2,4,8]),minlength=16)
        samples.append(dict(name=name,frames=len(y)))
    require(len(samples)==22 and count==188800,'original pressure dataset completeness')
    d=npz(dance,'dance-native-reference.npz');c=npz(cop,'cop-reference.npz')
    require(np.array_equal(d['channel_order'],['LH','LF','RH','RF']),'channel order')
    valid=d['region_valid'];obs=d['pressure_present'];forces=d['region_force_N']
    require(np.array_equal(obs<0,~valid),'unknown preservation')
    require(np.array_equal(np.isfinite(forces),valid),'force validity')
    require(np.array_equal(obs[valid],(forces[valid]>0).astype(np.int8)),'measured observations')
    require(np.array_equal(d['time_s'],c['time']),'CoP clock')
    require(np.array_equal(valid,c['region_valid']),'CoP masks')
    np.testing.assert_allclose(forces,c['region_force_N'],equal_nan=True,rtol=0,atol=0)
    cv=c['valid'];cp=c['cop_normalized'];require(np.array_equal(np.isfinite(cp).all(2),cv),'CoP validity')
    require((np.abs(cp[cv])<=.5).all() and (c['force_N'][cv]>0).all(),'CoP source range')
    l=json.loads(labelled.read('report.json'))
    require({a['id'] for a in l['rows']}=={'05_02','05_09','05_12','05_13'},'labelled motions')
    require(all(a['frames']>0 and all(v['horizontalPathM']>0 for v in a['feet'].values()) for a in l['rows']),'labelled measured paths')
    # Missing truth is explicitly excluded, never treated as negative.
    fixture_truth=np.array([1,0,-1,1,0,-1]);prediction=np.array([1,1,1,0,0,0])
    m=fixture_truth>=0
    require([int(((prediction==p)&(fixture_truth==q)&m).sum()) for p,q in [(1,1),(1,0),(0,1),(0,0)]]==[1,1,1,1],'masked confusion matrix')
    out=dict(referenceAudit='PASS',cmuGeometry=reports,underPressure=dict(frames=count,sequences=len(samples),positives=positives.tolist(),patterns=patterns.tolist()),dancePressure=dict(frames=len(obs),validFrames=int(valid.all(1).sum()),unknownRegions=int((~valid).sum()),copValid=cv.sum(0).tolist()),labelledMotion=l['rows'],limitations=dict(cmuPhysicalTruth='UNAVAILABLE',cmuChoreographyFrameIntent='UNAVAILABLE',dancePressure='observed pressure presence, not bodyweight-normalized contact',cop='insole-local only',labelledMotion='clip-level, not per-frame'),productQuality='NOT_EVALUATED')
    print(json.dumps(out,ensure_ascii=False,indent=2))

if __name__=='__main__':
    main(sys.argv[1:])
