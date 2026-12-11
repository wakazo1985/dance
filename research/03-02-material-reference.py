"""Reference-only material filter. No physical GT inferred from geometry.
Inputs: indexed mesh artifact 16545168800, source material audit 16546238329.
"""
import sys, json, zipfile, hashlib
import numpy as np
src=zipfile.ZipFile(sys.argv[1]); mats=zipfile.ZipFile(sys.argv[2]); out=zipfile.ZipFile(sys.argv[3],'w',zipfile.ZIP_DEFLATED)
mat=json.loads(mats.read('material-audit.json'))
assert mat['sha256']==hashlib.sha256(mats.read('sample0.vrm')).hexdigest()=='b86b0b8a66d48911431d6f920a5211a974226f83aa672eca3f3dfade58ac346e'
body=next(x for x in mat['meshes'] if x['name']=='Body.baked')
assert 'Bottoms' in mat['materials'][body['primitives'][5]['material']]['name']
assert 'Shoes' in mat['materials'][body['primitives'][6]['material']]['name']
reports=[]
for model in ('sample0','sample1'):
 for id in ('60_01','60_02'):
  key=model+'-'+id; r=json.loads(src.read(key+'.json')); n=len(r['frames']); assert n=={'60_01':561,'60_02':525}[id]
  old=np.frombuffer(src.read(key+'.f32'),dtype='<f4').reshape(n,sum(r['counts']),3)
  assert np.isfinite(old).all(); chunks=np.split(old,np.cumsum(r['counts'])[:-1],axis=1); kept=[]; oldfloor=r['floor']; before=[]; after=[]; feet={}
  for side,pts in zip(('left','right'),chunks):
   ids=r['vertexIDs'][side]; bp=np.asarray(r['bindPositions'][side]); mask=np.array([not(model=='sample0' and v['mesh']==18) for v in ids])
   if model=='sample0':
    assert sum(~mask)==31 and all(m['name']=='Bodybaked_5' for m in r['meshAudit'] if m['mesh']==18)
   ids=[v for v,k in zip(ids,mask) if k]; bp=bp[mask]; p=pts[:,mask]; kept.append(p); r['vertexIDs'][side]=ids; r['bindPositions'][side]=bp.tolist()
   assert len(set((v['mesh'],v['vertex']) for v in ids))==len(ids)
   before.append(pts[:,:,1].min(1));after.append(p[:,:,1].min(1)); feet[side]=dict(vertices=len(ids),removed=int(sum(~mask)),extentM=np.ptp(bp,axis=0).tolist(),regionCounts={k:sum(v['region']==k for v in ids) for k in ('heel','toe')})
  r['counts']=[p.shape[1] for p in kept]; floor=min(min(np.asarray(a)[:,1]) for a in r['bindPositions'].values()); r['floor']=floor
  for i,row in enumerate(r['rows']):
   for side,p in zip(('left','right'),kept):
    a=p[i]; v=row['foot'][side];v['minHeight']=float(a[:,1].min()-floor)
    for k in ('vertexHeight','vertexDrift','oldMinHeight'): v.pop(k,None)
    for region in ('heel','toe'):
     ind=np.array([j for j,x in enumerate(r['vertexIDs'][side]) if x['region']==region]); assert len(ind)>0
     low=int(ind[a[ind,1].argmin()]);v['regions'][region]={'vertex':low,'position':a[low].tolist(),'height':float(a[low,1]-floor)}
  r['referenceNote']='material-filtered geometry; original contacts/on are historical predicted tags, not GT'
  y=np.stack(after,1)-floor; b=np.stack(before,1)-oldfloor
  report=dict(key=key,frames=n,feet=feet,floorM=float(floor),oldFloorM=oldfloor,oldNewMaxHeightDeltaM=float(abs(y-b).max()),maxPenetrationM=float(max(0,-y.min())),bothAboveFloor=int((y>0).all(1).sum()),framesOverHistorical1cm=int((y<-.01).any(1).sum()),maxDepthFrame=int(np.argmin(y.min(1))),bothAboveMaxFrame=int(np.argmax(y.min(1))),maxBothAboveM=float(y.min(1).max()))
  reports.append(report);out.writestr(key+'.json',json.dumps(r));out.writestr(key+'.f32',np.concatenate(kept,axis=1).astype('<f4').tobytes())
out.writestr('material-filter-summary.json',json.dumps(reports,indent=2));out.close();print(json.dumps(reports,indent=2))
