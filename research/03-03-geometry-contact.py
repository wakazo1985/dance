"""Four-region geometric contact and explicit pin intent.

This validates actual virtual mesh-floor contact; pressure estimation remains
a different problem. Never accepts reference labels as inference inputs.
Intent is a control input, not inferred from the dancer's appearance:
-1 unspecified, 0 free/release (including slide or flight), 1 hold.
A fixed vertex ID persists throughout a hold; unsatisfied holds are failures.
"""
import numpy as np
ORDER=("LH","LF","RH","RF")
TOL=1e-6 # existing geometry arithmetic tolerance, not a new physical gate

def measure_contacts(tracks, region_indices, floor, intent):
    x=np.asarray(tracks,dtype=float);i=np.asarray(intent)
    if x.ndim!=3 or x.shape[2]!=3 or i.shape!=(len(x),4) or len(region_indices)!=4:
        raise ValueError("N x V x 3 mesh, four regions and N x 4 explicit intents required")
    if not np.isfinite(x).all() or not np.isfinite(floor) or not np.isin(i,[-1,0,1]).all():
        raise ValueError("invalid geometry or intent")
    indices=[np.asarray(a,dtype=int) for a in region_indices]
    if any(a.ndim!=1 or len(a)==0 or (a<0).any() or (a>=x.shape[1]).any() for a in indices):
        raise ValueError("invalid region vertices")
    joined=np.concatenate(indices)
    if len(np.unique(joined))!=len(joined):
        raise ValueError("regions overlap")
    height=np.stack([x[:,a,1].min(1)-floor for a in indices],axis=1)
    touch=np.abs(height)<=TOL;penetration=height < -TOL
    planned=i==1;unknown=i==-1
    ids=np.full((len(x),4),-1,np.int64);drift=np.full((len(x),4),np.nan);anchor_y=np.full_like(drift,np.nan)
    anchor=np.full((4,3),np.nan);last=np.full(4,-1,np.int64)
    # No force/contact truth or expected output is passed in.
    for f in range(len(x)):
        for j,a in enumerate(indices):
            if not planned[f,j]:
                last[j]=-1
                continue
            if f==0 or not planned[f-1,j]:
                last[j]=-1
            # Acquire the fixed vertex only after the first actual floor
            # contact. A pending hold in the air is still an unmet hold,
            # not an anchor at an airborne location. Retain the first
            # anchor across an unintended interruption until explicit release.
            if last[j]<0 and touch[f,j]:
                last[j]=a[np.argmin(x[f,a,1])]
                anchor[j]=x[f,last[j]]
            if last[j]<0:
                continue
            k=last[j]
            ids[f,j]=k
            drift[f,j]=np.linalg.norm((x[f,k]-anchor[j])[[0,2]])
            anchor_y[f,j]=x[f,k,1]-floor
    # Geometric eligibility is not a prediction of pressure or intent.
    pin=planned&touch&~penetration&(np.abs(anchor_y)<=TOL)
    # 'pin' is permission to apply a corrective constraint, not evidence
    # that the fixed world-space target is already satisfied. A sliding
    # planted vertex can be eligible for correction but cannot be called
    # stationary. Keep the measured drift for the unchanged quality gate.
    stationary=pin&np.isfinite(drift)&(drift<=TOL)
    return dict(height=height,touch=touch,penetration=penetration,requested=planned,unknown=unknown,pin=pin,unmet=planned&~pin,anchor_id=ids,anchor_drift_m=drift,anchor_height_m=anchor_y,stationary=stationary,correction_required=planned&~stationary)
