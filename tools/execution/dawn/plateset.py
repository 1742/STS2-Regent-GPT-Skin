"""Streaming edit of the archived takes, with separate detail and low-frequency plates."""
import json,math
from cinema import SRC, HERE, video, np

class Rushes:
    def __init__(self,studio,refine=0.):
        self.studio=studio
        self.refine=refine
        self.inked=False
        self.name=None
        self.raw=self.sharp=None
    def close(self):
        if self.raw:self.raw.close()
        if self.sharp:self.sharp.close()
        self.raw=self.sharp=self.name=None
    def seek(self,name,n):
        if name!=self.name or n<self.frame:
            self.close()
            self.name=name
            spec=json.loads((HERE/'shots'/(name+'.json')).read_text('utf-8'))
            root=SRC/spec['version']
            self.raw=video(root/'rgb'/(name+'.mkv'))
            self.sharp=video(root/'clean'/(name+'.mkv')) if self.refine else None
            self.frame=-1
        while self.frame<n:
            self.original=next(self.raw)
            self.hires=next(self.sharp) if self.sharp else None
            self.frame+=1
        a=self.original[::14,::14].astype(np.float32)/255.
        green=a[(a[:,:,1]-a[:,:,0]>.43)&(a[:,:,1]-a[:,:,2]>.12)]
        if name=='fold':
            # The guide briefly pushes the screen from emerald to lime and then cyan.
            green=a[(a[:,:,1]-a[:,:,0]>.43)&(a[:,:,1]-a[:,:,2]>-.038)]
        screen=np.median(green,axis=0) if len(green)>6 else [0.,.75,.50]
        low=self.studio.update('plate',self.original)
        hi=self.studio.update('sharp',self.hires) if self.sharp else low
        tone=dict(sharpen=self.refine,screen=tuple(screen))
        if self.inked:
            from pencil import key
            tone.update(key(name,n,self.inked))
            if self.inked>=93:
                from intake import draft
                tone.update(draft(name,n,self.inked))
        return dict(baseTex=low,cleanTex=hi),tone

def matte(studio,plates,*,center=(.5,.5),scale=1.,roll=0.,target='actor',**opts):
    textures,params=plates
    camera=dict(center=center,mag=scale,roll=roll)
    params={'lips':(0.,)*4,'wash':0.,'keyhole':(.0,.0),'strand':(.0,)*4,'hush':0.,'brush':(.0,)*3,**params}
    return studio.draw('matte.frag',target,textures,{'breathMark':0.,**params,**camera,**opts},'f2')

def coverage(cam):
    """Minimum uniform lens crop to keep all four corners inside the exposed gate."""
    cx,cy=cam['center']
    cs,sn=math.cos(cam.get('roll',0.)),math.sin(cam.get('roll',0.))
    z=0.
    for sx in (-cx,1.-cx):
        for sy in (-cy,1.-cy):
            z=max(z,2.*abs(sx*cs+sy*sn*9./16.),2.*abs(sy*cs-sx*sn*16./9.))
    return z+.004
