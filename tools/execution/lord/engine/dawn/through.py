"""Rotoscope the drilled star separately from the ink on the near sword.
The seed is the painted 1024 gate. The edge is recovered at the available resolution.
"""
from cinema import np,cv

# x, y, approximate half-extent, projected thickness vector in original cel coordinates
PASS={
'comet':{n:(x,y,21,.6,-.92) for n,x,y in [
    (6,195,38),(8,152,47),(10,115,64),(12,104,88),
    (14,86,114),(16,80,138),(18,74,189),(20,89,270),(22,99,292),
    (25,113,310),(30,152,348),(38,175,364)]},
'stillpoint':{n:(x,y,35,1.04,-1.33) for n,x,y in [
    (0,175,364),(2,175,363),(4,128,415),(6,93,457),(8,66,500),(10,95,494),
    (12,114,487),(14,134,479),(16,134,479),(18,134,479),(21,134,479)]},
'sail':{0:(134,480,35,1.04,-1.33),2:(152,491,32,1.17,-1.52),7:(232,515,49,2.3,-1.54),
    9:(300,511,82,4.15,-2.84),11:(398,494,132,5.9,-4.17),16:(514,471,207,3.7,-7.4),
    20:(563,480,192,-6.7,-8.2),23:(652,461,197,-7.4,-5.17),25:(658,451,141,-6.2,-4.25),
    30:(673,429,72,-3.9,-1.3),34:(767,374,68,-2.2,-.8)},
'flight':{12:(800,292,56,-1.95,-.62),14:(795,235,45,-1.71,.051),16:(769,190,37,-1.32,.15),
          18:(748,168,29,-1.,.23)}
}

def bevel(image,stamp,name,n,revision=80):
    k=image.shape[1]/1024.
    x,y,r,*_=stamp
    l,t=[max(0,round((v-r-15)*k)) for v in (x,y)]
    tile=image[t:round((y+r+15)*k),l:round((x+r+15)*k)].astype('f')
    xx,yy=round(x*k)-l,round(y*k)-t
    value=np.maximum(tile[...,0]*.42+tile[...,2]*.58,tile[...,1]*.65)
    floor=np.median(value[yy-2:yy+3,xx-2:xx+3])
    if floor>120:raise ValueError(f'No mark on {name} {n} at {x},{y}: {floor}')
    mask=(value<floor*.5+107.).astype(np.uint8)
    if revision>=82 and name in ('stillpoint','comet','flight'):
        gy,gx=np.indices(mask.shape)
        radius={'comet':17.8,'stillpoint':29.,'flight':r-4.}[name]
        mask[(gx-xx)**2+(gy-yy)**2 > (radius*k)**2]=0
        if name=='comet':
            mask[tile[...,2]-tile[...,1]>57.]=0
            mask[value>117]=0
            if n<=18:
                mask[gy-yy>10.2*k]=0
            elif n<=25:
                mask[(gx-xx)*.82+(gy-yy)*.44>10.8*k]=0
    _,f=cv.connectedComponents(mask)
    inside=(f==f[yy,xx]).astype('uint8')
    if inside.mean()>.53 or inside.sum()<(r*k)**2*.042:
        raise ValueError(f'Stray paint on {name} {n} at {x},{y}: {inside.mean():.3f}/{inside.sum()}')
    # Preserve the painted asymmetry of the four lobes, including occlusion by the gate.
    d=cv.distanceTransform(inside,cv.DIST_L2,5)-cv.distanceTransform(1-inside,cv.DIST_L2,5)
    soft=np.clip((value-floor)/max(1.,211.-floor),0.,1.)
    aa=.5-soft
    d=((d+(.5-inside)+np.where(abs(d)<1.2,aa*.8+(.5-inside)*.44,0.))/k).astype('f')
    return d[...,None],(l/k,t/k,tile.shape[1]/k,tile.shape[0]/k)

def drill(s,takes,image,cam,name,n,revision):
    stamp=PASS.get(name,{}).get(n)
    if not stamp or revision<80:return image
    d,region=bevel(takes.hires if takes.refine else takes.original,stamp,name,n,revision)
    x,y,r,u,v=stamp
    offset=n if name=='sail' else -1
    return s.draw('bore.frag','lensHole',dict(actor=image,curves=s.update('cutDepth',d)),
        dict(mid=cam['center'],mag=cam['scale'],turn=cam.get('roll',0.),box=region,
             center=(x,y),radius=r,parallax=(u,v),tick=offset,proof=revision),'f2')
