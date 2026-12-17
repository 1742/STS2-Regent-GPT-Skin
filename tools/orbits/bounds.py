"""A separate raster check for edges and silhouettes, with no VFX/UI in the way."""
import csv, json, sys
import numpy as np
from review import play, dest

round_no=int(sys.argv[1]) if len(sys.argv)>1 else 21
ids=[68,69,70,72,75]+([76] if round_no>=21 else [])
out=dest/f'r{round_no}'/'audit'
def inspect(i):
    info={}
    cols='farElbow,nearElbow,nearX,nearY,farX,farY,headX,headY,farFlexion3D'.split(',')
    with open(out/f'{i}-joints.csv',encoding='utf-8-sig') as file:
        records=list(csv.DictReader(file))
        assert len(records)==1600
        x=np.array([[float(r[k]) for k in cols] for r in records])
        assert np.all(np.isfinite(x))
    screen=.205*2/3
    info['elbowFlexion3D']=[float(x[:,-1].min()),float(x[:,-1].max())]
    info['wristExcursionPx']=[round(float(np.max(np.linalg.norm(x[:,j:j+2]-x[0,j:j+2],axis=1)))*screen,2) for j in [2,4]]
    info['headExcursionPx']=round(float(np.max(np.linalg.norm(x[:,6:8]-x[0,6:8],axis=1)))*screen,2)
    frames=[]
    for j,img in enumerate(play(round_no,'0.30:a 24.30:f 25.60:x',30,384,424,[i])):
        mask=np.asarray(img)[:,:,3]
        yy,xx=np.where(mask>26)
        frames.append([int(xx.min()),int(yy.min()),383-int(xx.max()),423-int(yy.max())])
    info['rasterFrames']=len(frames)
    info['marginLTRB']=np.min(frames,axis=0).tolist()
    assert len(frames)==768 and min(info['marginLTRB'])>0
    # Each actor uses precisely the same root and scale. Count pixels
    # belonging to only one of the pair of thresholded body silhouettes.
    items=list(play(round_no,'keys',60,550,620,[i]))
    assert len(items)==6
    a,b,c=[np.asarray(im)[:,:,3]>128 for im in items[1::2]]
    def different(a,b):return round(float(np.sum(a^b)/np.sum(a|b)),4)
    info['idleHoldDifference']=different(a,b)
    info['holdReleaseDifference']=different(b,c)
    return info

if __name__=='__main__':
    data={}
    for i in ids:
        data[i]=inspect(i);print(i,data[i],flush=True)
    (out/'raster.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
