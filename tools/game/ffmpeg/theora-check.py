"""Compare the native texture readback to the original frame and its neighbors."""
import numpy as np
from av1 import root, out

for q in (8,10):
    audit=root/'build/theora-c'/f'q{q}'
    for section,n in [('astra.start',207),('astra.loop',54),('lord.start',410),('lord.loop',168)]:
        yuv=np.memmap(out/(section+'.yuv'),mode='r',dtype=np.uint8).reshape(n,1620,1920)
        rgb=np.stack([np.fromfile(audit/f'{section}-{i}.rgba',np.uint8).reshape(36,64,4)[:,:,:3]
                      for i in range(n)]).astype(np.float32)
        # Nearest-neighbor texel location depends on the engine resize path.
        y=16+(rgb @ np.array([.299,.587,.114],dtype=np.float32))*(219/255)
        def sample(offset):
            return yuv[:,offset:1080:30,offset::30].astype(np.float32)
        ref=min((sample(k) for k in [0,14,15]),key=lambda r:np.mean(abs(r-y)))
        mse=np.mean((ref-y)**2,axis=(1,2))
        issues=[]
        for step in [-1,1]:
            other=np.mean((np.roll(ref,step,axis=0)-y)**2,axis=(1,2))
            issues.extend(np.where(other+16<mse*.5)[0].tolist())
        print(q,section,n,'RMSE',round(float(np.sqrt(mse.mean())),2),'closer to neighbor',issues[:20],len(issues))
        if issues: raise ValueError('Check synchronization')
