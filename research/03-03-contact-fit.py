"""03-03: existing sklearn classifier, held-out published dance time intervals.
Labels are measured pressure presence, not fixed support or intent.
"""
import os
os.environ.setdefault('OMP_NUM_THREADS','2')
import numpy as np,zipfile,io,json,sys,pathlib,joblib
from sklearn.ensemble import HistGradientBoostingClassifier

def features(xyz):
    n=len(xyz); y=xyz[:,:,1];rel=xyz-xyz[:,0:1];vel=np.gradient(xyz,.04,axis=0);acc=np.gradient(vel,.04,axis=0)
    feet=[3,4,7,8];k=[0,2,3,4,6,7,8,13]
    blocks=[y[:,k],rel[:,k,1],vel[:,k,1],np.linalg.norm(vel[:,k][:,:,[0,2]],axis=-1),acc[:,feet,1],np.linalg.norm(acc[:,feet][:,:,[0,2]],axis=-1),np.linalg.norm(xyz[:,3]-xyz[:,7],axis=-1)[:,None],np.linalg.norm(xyz[:,4]-xyz[:,8],axis=-1)[:,None]]
    for a,b in [(3,4),(7,8),(2,3),(6,7)]:
        v=xyz[:,b]-xyz[:,a];blocks.append(v[:,1:2]/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-8))
    base=np.concatenate(blocks,axis=1);ix=np.arange(n)
    return np.concatenate([base[np.clip(ix+i,0,n-1)] for i in (-4,-2,0,2,4)],axis=1).astype('float32')

def score(p,g):
    m=g>=0;y=g==1;p=p.astype(bool);tp=int((p&y&m).sum());fp=int((p&~y&m).sum());fn=int((~p&y&m).sum());tn=int((~p&~y&m).sum());return dict(tp=tp,fp=fp,fn=fn,tn=tn,f1=2*tp/(2*tp+fp+fn),unknown=int((~m).sum()))

def main(native,baseline,out):
    out=pathlib.Path(out);out.mkdir(exist_ok=True,parents=True)
    d=np.load(io.BytesIO(zipfile.ZipFile(native).read('dance-native-reference.npz')));b=np.load(io.BytesIO(zipfile.ZipFile(baseline).read('dance-contact.npz')))
    y=d['pressure_present'];n=len(y);t=d['time_s'];assert np.array_equal(t,b['time_s']) and np.array_equal(y,b['observed_pressure'])
    xyz=np.concatenate([np.zeros((n,1,3)),d['poses'].reshape(n,21,3)],axis=1)+d['root'][:,None,:]
    X=features(xyz);assert np.isfinite(X).all()
    # Original 30 Hz split -> native 25 Hz times. Guard boundaries by 16 frames.
    train=((t>=16/25)&(t<280-16/25))|((t>=376+16/25)&(t<720-16/25))
    test=((t>=280+16/25)&(t<376-16/25))|((t>=720+16/25)&(t<800-16/25))
    assert not (train&test).any()
    preds=[];prob=[];models=[]
    for i in range(4):
        valid=train&(y[:,i]>=0)
        model=HistGradientBoostingClassifier(max_iter=100,max_leaf_nodes=31,l2_regularization=1,random_state=42,early_stopping=False)
        model.fit(X[valid],y[valid,i]);p=model.predict_proba(X)[:,1];preds.append(p>=.5);prob.append(p);models.append(model)
        print('REGION',i,'train',int(valid.sum()),'test',score(p[test]>=.5,y[test,i]),flush=True)
    pred=np.stack(preds,1);probs=np.stack(prob,1)
    report={'train_frames':int(train.sum()),'test_frames':int(test.sum()),'baseline':{k:score(b[k][test],y[test]) for k in ('UnderPressure','SOMA','video2mocap','agreement')},'adapted':score(pred[test],y[test]),'per_region':{name:score(pred[test,i],y[test,i]) for i,name in enumerate(['LH','LF','RH','RF'])},'scope':'same dancer, held-out time intervals; pressure presence not physical fixed support; no independent new dancer evaluation; feature future context 240ms including derivatives'}
    print(json.dumps(report,indent=2),flush=True);json.dump(report,open(out/'report.json','w'),indent=2);np.savez_compressed(out/'predictions.npz',time_s=t,train=train,test=test,prediction=pred,probability=probs,truth=y);joblib.dump(models,out/'classifier.joblib')
if __name__=='__main__':main(*sys.argv[1:])
