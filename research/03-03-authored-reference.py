"""Independent, authored virtual-sole reference clips for 03-03.

Author mode uses the frozen VRM bind meshes and SciPy rigid transforms.
It does not import or execute any contact detector. Source labels are fixed
by the authored scene before inference. Prediction mode sees input clips
and choreography commands only. Verify mode alone reads the separate labels.
This is controlled virtual geometry, not human sensor ground truth.
"""
import argparse, json, pathlib, zipfile, hashlib, importlib.util
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.optimize import brentq

ORDER = ('LH','LF','RH','RF')
N = 60
FPS = 30
TOL = 1e-6  # existing numerical mesh-contact tolerance, not a quality relaxation

def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()

def author(source, dest):
    dest=pathlib.Path(dest)
    inp=dest/'inputs';truth=dest/'truth'
    inp.mkdir(parents=True,exist_ok=True);truth.mkdir(parents=True,exist_ok=True)
    z=zipfile.ZipFile(source)
    rows=[]
    for model in ('sample0','sample1'):
        r=json.loads(z.read(model+'-60_01.json'))
        shapes=[];regions=[];offset=0
        for side in ('left','right'):
            p=np.asarray(r['bindPositions'][side],float)
            ix=[np.array([j for j,v in enumerate(r['vertexIDs'][side]) if v['region']==k]) for k in ('heel','toe')]
            regions.extend([a+offset for a in ix]);offset+=len(p)
            def h(a):return np.array([a[k,1].min() for k in ix])
            def rot(a):return Rotation.from_euler('x',a,degrees=True).apply(p-p.mean(0))+p.mean(0)
            def delta(a):return np.diff(h(rot(a)))[0]
            grid=np.linspace(-85,85,171)
            crossings=[(a,b) for a,b in zip(grid[:-1],grid[1:]) if delta(a)*delta(b)<0]
            flat=min((brentq(delta,a,b,xtol=1e-12) for a,b in crossings),key=abs) if crossings else min((a for a in grid if abs(delta(a))<=TOL),key=abs)
            both=rot(flat);both[:,1]-=both[:,1].min()
            v={'both':both}
            for name,j in [('heel',0),('toe',1)]:
                opts=[rot(a) for a in grid if h(rot(a))[1-j]-h(rot(a))[j]>TOL]
                s=min(opts,key=lambda a:abs(h(a)[1-j]-h(a)[j]-.03));s[:,1]-=s[:,1].min()
                v[name]=s
            shapes.append(v)
        # The source scene intentionally defines fixed and free regions; the
        # evaluator never derives its labels from the candidate result.
        def static(v): return np.repeat(v[None],N,axis=0)
        def base():return [static(s['both']) for s in shapes]
        def emit(name, reference, observed, command, contact, fixed, drift):
            stem=model+'-'+name
            ref=np.concatenate(reference,axis=1)
            obs=np.concatenate(observed,axis=1)
            # Confirm authored labels against the independent source scene,
            # not the detector. Check lowest support geometry and stable
            # vertex location for every authored fixed region.
            for j,idx in enumerate(regions):
                h=ref[:,idx,1].min(axis=1)
                np.testing.assert_array_equal(np.abs(h)<=TOL,contact[:,j])
                assert (h>=-TOL).all()
                for start in np.flatnonzero(fixed[:,j]&~np.r_[False,fixed[:-1,j]]):
                    end=start+1
                    while end<N and fixed[end,j]:end+=1
                    k=idx[np.argmin(ref[start,idx,1])]
                    assert np.max(np.linalg.norm(ref[start:end,k]-ref[start,k],axis=1))<=TOL
            # Explicit user/choreographer command is separate from labels.
            # E.g. request a hold in the air, but the physical answer is no pin.
            ip=inp/(stem+'.npz');tp=truth/(stem+'.npz')
            np.savez_compressed(ip,mesh=obs,command=command,time_s=np.arange(N)/FPS,
                                floor=np.array(0.),**{f'idx{j}':a for j,a in enumerate(regions)})
            np.savez_compressed(tp,reference_mesh=ref,contact=contact,fixed=fixed,
                                unintended_drift=drift,time_s=np.arange(N)/FPS)
            rows.append(dict(clip=stem,input_sha256=digest(ip),truth_sha256=digest(tp),frames=N))
        # Phase-controlled whole-clip slide, paired with exactly the same
        # observed trajectory as an unintended drift. Separate ideal source
        # and explicit authoring distinguish otherwise ambiguous motion.
        t=np.linspace(0,1,N)
        d=.12*np.sin(np.pi*t)**2
        for side in (0,1):
            cols=slice(2*side,2*side+2)
            moved=base();moved[side][:,:,0]+=d[:,None]
            for intentional in (True,False):
                ref=moved if intentional else base()
                cmd=np.ones((N,4),np.int8);fixed=np.ones((N,4),bool)
                if intentional:cmd[:,cols]=0;fixed[:,cols]=False
                contact=np.ones((N,4),bool);drift=np.zeros_like(contact)
                if not intentional:drift[:,cols]=(d>TOL)[:,None]
                emit(('intentional-slide-' if intentional else 'unintended-drift-')+str(side),ref,moved,cmd,contact,fixed,drift)
            # A complete heel or forefoot pivot with the other region lifted.
            for k,region in enumerate(('heel','toe')):
                a=base();p=shapes[side][region];pivot=p[np.argmin(p[:,1])]
                a[side]=np.stack([Rotation.from_euler('y',25*np.sin(np.pi*u),degrees=True).apply(p-pivot)+pivot for u in t])
                c=np.ones((N,4),bool);c[:,2*side+1-k]=False
                cmd=np.ones((N,4),np.int8)
                # Non-pivot is explicitly free, independently of its contact.
                cmd[:,2*side+1-k]=0
                emit('pivot-'+str(side)+'-'+region,a,a,cmd,c,c.copy(),np.zeros_like(c))
        # Explicit flight, landing and single-foot support. A pending hold
        # during flight is tested separately from an intentional release.
        airborne=np.arange(N)
        flying=(airborne>=10)&(airborne<50)
        y=np.zeros(N);y[flying]=.12*np.sin(np.pi*(airborne[flying]-9)/41)
        for moving in ((0,),(1,),(0,1)):
            a=base();c=np.ones((N,4),bool)
            cmd=np.ones((N,4),np.int8)
            for side in moving:
                a[side][:,:,1]+=y[:,None]
                c[flying,2*side:2*side+2]=False
            for explicit in (True,False):
                command=cmd.copy()
                if explicit:
                    for side in moving:command[flying,2*side:2*side+2]=0
                emit(('jump' if len(moving)==2 else 'lift-'+str(moving[0]))+('-release' if explicit else '-pending'),a,a,command,c,c.copy(),np.zeros_like(c))
    (truth/'manifest.json').write_text(json.dumps(dict(source_sha256=digest(pathlib.Path(source)),fps=FPS,order=ORDER,clips=rows,scope='Authored virtual VRM sole geometry; explicit intent; not real human measurements.'),indent=2))
    print('AUTHORED_REFERENCE',len(rows),len(rows)*N)

def load(name):
    p=pathlib.Path(__file__).with_name(name)
    s=importlib.util.spec_from_file_location(p.stem,p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m

def predict(inputs,dest):
    g=load('03-03-geometry-contact.py');policy=load('03-03-contact-policy.py')
    dest=pathlib.Path(dest);dest.mkdir(parents=True,exist_ok=True)
    for p in sorted(pathlib.Path(inputs).glob('*.npz')):
        x=np.load(p,allow_pickle=False)
        o=g.measure_contacts(x['mesh'],[x[f'idx{j}'] for j in range(4)],float(x['floor']),x['command'])
        anchor=(o['touch']&~o['penetration']&(np.abs(o['anchor_height_m'])<=g.TOL)).astype(np.int8)
        r=policy.resolve(o['touch'],np.full(o['touch'].shape,-1),x['command'],geometry=o['touch'],anchor_contact=anchor)
        np.savez_compressed(dest/p.name,contact=r['effective_contact'],fixed=r['pin'],
                            correction_required=o['correction_required'],anchor_drift_m=o['anchor_drift_m'],
                            time_s=x['time_s'],input_sha256=np.array(digest(p)))
    print('REFERENCE_PREDICTIONS',len(list(dest.glob('*.npz'))))

def verify(truth,pred,dest):
    truth=pathlib.Path(truth);pred=pathlib.Path(pred)
    meta=json.loads((truth/'manifest.json').read_text())
    counts={k:np.zeros((4,4),np.int64) for k in ('contact','fixed')}
    rows=[]
    for row in meta['clips']:
        name=row['clip']+'.npz';tp=truth/name
        assert digest(tp)==row['truth_sha256']
        y=np.load(tp,allow_pickle=False);p=np.load(pred/name,allow_pickle=False)
        assert str(p['input_sha256'])==row['input_sha256']
        np.testing.assert_array_equal(p['time_s'],y['time_s'])
        for key in counts:
            a=p[key].astype(bool);b=y[key].astype(bool)
            counts[key]+=np.stack([(a&b).sum(0),(a&~b).sum(0),(~a&b).sum(0),(~a&~b).sum(0)],axis=1)
        # Every unintended drift in a physically planted region must request
        # correction; a deliberate slide must not request correction there.
        assert np.all(p['correction_required'][y['unintended_drift']])
        if 'intentional-slide' in name:
            assert not p['correction_required'].any()
        rows.append(dict(clip=row['clip'],frames=len(y['time_s']),contact_errors=int(np.count_nonzero(p['contact']!=y['contact'])),fixed_errors=int(np.count_nonzero(p['fixed']!=y['fixed']))))
    result=dict(scope=meta['scope'],clips=len(rows),frames=sum(r['frames'] for r in rows),rows=rows,
                confusion={k:{r:dict(zip(('tp','fp','fn','tn'),map(int,v[j]))) for j,r in enumerate(ORDER)} for k,v in counts.items()})
    pathlib.Path(dest).mkdir(parents=True,exist_ok=True)
    (pathlib.Path(dest)/'report.json').write_text(json.dumps(result,indent=2))
    print('REFERENCE_MATRIX',json.dumps(result['confusion']))
    print('REFERENCE_CLIPS',result['clips'],result['frames'])
    assert all((v[:,1:3]==0).all() for v in counts.values())

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('mode',choices=('author','predict','verify'));p.add_argument('first');p.add_argument('second');p.add_argument('third',nargs='?');a=p.parse_args()
    if a.mode=='author':author(a.first,a.second)
    elif a.mode=='predict':predict(a.first,a.second)
    else:verify(a.first,a.second,a.third)
