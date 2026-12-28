"""C1 writing pose. Use only the selected parts extracted from the workshop DLL."""
from pathlib import Path
import json, math, sys
from concurrent.futures import ThreadPoolExecutor
import cv2 as cv
import numpy as np

sys.path.insert(0,'tools/rig/c1-study')
import rig

out=Path('build/vfx/defense/cosmic-v002/astra')
source=Path('assets/vfx/cosmic/v002/source/astra-c1')
idle=json.loads((source/'idle.json').read_text('utf8'))
for name in 'body half closed near far cuff hair lining panel tail nearLeg farLeg'.split():
    im=cv.imread(str(source/(name+'.png')),cv.IMREAD_UNCHANGED)
    assert im.shape==(1536,1024,4)
    im[:,:,:3]=cv.multiply(im[:,:,:3],cv.cvtColor(im[:,:,3],cv.COLOR_GRAY2BGR),scale=1/255)
    rig.parts[name]=im
near=rig.parts['near'].copy()
cv.fillPoly(near,[2*np.array([(165,367),(200,370),(216,374),(231,373),(234,449),(165,449)],np.int32)],(0,0,0,0))
J=rig.J
def render(opts):
    i,nib,read,arm,fetch,turn=opts
    t=i/60
    # Sample the same 24-second idle track used by the C1 shader.
    d=rig.pose('idle',t)
    p=np.mean(idle[i//2:i//2+1+i%2],axis=0)
    d.update(lean=p[2]+5*read,nod=p[3]+17*read*(1+.035*math.sin(19*t)),half=.22<t<.294 or p[14]>.5)
    def trunk(pt):return np.array(rig.add(rig.rot(*pt,J['hip'],d['lean']),d['dx'],d['dy']))
    a,b=p[8]-5*read+15*fetch,p[9]+64*read+24*fetch
    fw=trunk(rig.rot(*rig.rot(*J['fw'],J['fe'],b),J['fs'],a))
    page=fw+[-45,-11+1.5*read*math.sin(14*t)]
    target=page+[nib[0]*math.cos(.12)+nib[1]*math.sin(.12),-nib[0]*math.sin(.12)+nib[1]*math.cos(.12)]-[59,23]
    sx,sy=trunk(J['ns'])
    dx,dy=target-[sx,sy]
    l,r=math.dist(J['ne'],J['ns']),math.dist(J['nw'],J['ne'])
    bend=math.acos(np.clip((dx*dx+dy*dy-l*l-r*r)/(2*l*r),-1,1))
    upper=math.atan2(dy,dx)+math.atan2(r*math.sin(bend),l+r*math.cos(bend))
    u=math.degrees(upper-math.atan2(94,-28))-d['lean']
    v=math.degrees(-bend+math.atan2(94,-28)-math.atan2(87,-24))
    u=p[6]*(1-arm)+u*arm+7*math.sin(arm*math.pi)
    v=p[7]*(1-arm)+v*arm
    wrist=trunk(rig.rot(*rig.rot(*J['nw'],J['ne'],v),J['ns'],u))
    if .48<=t<=1.268:assert math.dist(wrist,target)<.01,(i,wrist,target)
    d.update(angles=(u,v,a,b),near=near if turn>.5 else rig.parts['near'])
    d['hold']=.27<t<1.5
    body,front=rig.render(('idle',i),writing=d)
    for name,im in [('base',body),('arm',front)]:
        assert cv.imwrite(str(out/f'{name}{i}.png'),im,[cv.IMWRITE_PNG_COMPRESSION,1])
    return [i,list(page),list(wrist),list(fw)]
with ThreadPoolExecutor(4) as pool:
    result=list(pool.map(render,json.loads(sys.stdin.read())))
(out/'poses.json').write_text(json.dumps(result))
