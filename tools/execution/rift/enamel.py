"""Take the hand-drawn edge of the gold band into the model. The center has to
remain bright when the near blade turns away from the camera."""
from stillpoint import *
from gem import Model

class Jewel(Model):
    def guard(self):
        self.slot=2
        def tip(x,y,z):return (165.+x,y,z)
        def mix(a,b,u):return tuple(np.array(a)*(1.-u)+np.array(b)*u)
        for side in [-1,1]:
            peak=tip(0.,0.,15.*side)
            for xsign in [-1.,1.]:
                for ysign in [-1.,1.]:
                    apex=tip(43.5 if xsign>0 else -64.,0.,2.1*side)
                    wing=tip(0.,75.*ysign,2.65*side)
                    notch=tip(xsign*18.,ysign*13.7,7.41*side)
                    under=tip(xsign*18.,ysign*13.7,0.)
                    valley=mix(peak,notch,.761)
                    b=(xsign*ysign*side<0)
                    for arm,col,gilt,lip in [(wing,b,'ffe098' if b else 'f8b759',.842),
                                           (apex,not b,'ef9e48' if b else 'ffefaf',.781)]:
                        inset=mix(peak,arm,lip)
                        base=tip(arm[0]-165.,arm[1],0.)
                        purple='ad78df' if col else '7a4296'
                        self.face(peak,inset,valley,purple,side)
                        self.quad(arm,inset,valley,notch,gilt,'ffdc76' if col else 'ffc976',side)
                        self.quad(arm,notch,under,base,'d79545',side=side)
                    if xsign<0 and side<0:
                        self.face(tip(-80.,0.,19.*side),tip(-43.,21.5*ysign,13.8*side),
                                  tip(-59.,0.,20.*side),'ffcc72' if b else 'ffe393',side)
                        self.face(tip(-71.,0.,19.8*side),tip(-48.,13.6*ysign,15.3*side),
                                  tip(-55.,0.,21.5*side),'a976cd',side)
    def grip(self):
        super().grip()
        for v in self.data:
            if v[-1]==3:
                if v[0]>-41.:v[0]=-40.
                if v[0]>-77.:v[2]*=.612
                z=np.clip((-v[0]-119.)/12.,0.,1.)
                v[6:9]=np.array(v[6:9])*(.76+.09*z)+np.array([.197,.139,.236])*(.79-.03*z)

def revised(r):
    if not hasattr(r,'bright'):
        r.bright=Gem(r.s,cel=True)
        g=r.bright
        data=np.array(Jewel(True).data,dtype='f4')
        g.vao.release()
        g.vbo.release()
        g.vbo=g.s.gl.buffer(data)
        g.vao=g.s.gl.vertex_array(g.prog,[(g.vbo,'3f 3f 3f 1f','pos','normal','pigment','slot')])
    return r.bright

CONTINUATION={
    26:((803,303),(991,43),1.123,-.024,1.36,(764,356),(1.866,1.693,.989)),
    2:((791,324),(1031,204),1.171,.05,1.366,(746,347),(1.78,1.676,1.036)),
    4:((776,333),(1058,317),1.108,-.017,1.367,(716,337),(1.902,1.58,1.123)),
    6:((727,306),(1014,399),1.063,-.053,1.37,(672,291),(1.671,1.58,1.134)),
    8:((710,303),(974,437),1.061,-.131,1.35,(666,288),(1.625,1.56,1.133)),
    11:((704,299),(967,442),1.07,-.106,1.337,(652,277),(1.73,1.54,1.142)),
    13:((697,294),(947,448),1.08,-.1,1.329,(649,272),(1.69,1.46,1.174))
}
JOINT={
    'tidal':[(6,681,299,-.018),(8,672.7,292.,-.05),(11,658.8,278.,.154),(13,658.7,278.,.189),(15,658.7,277.8,.19)],
    'fathom':[(1,658.7,277.8,.23),(4,658.,280.,.22),(6,652.,283.,.262),
           (8,649.,288.,.32),(10,643.,295.,.31),(13,639.,305.,.17),(16,630.,311.,.14)]}

class Enamel(Stillpoint):
    enamel=2
    crease=1
    def redraw(self,n,act,cam,line,reverse):
        if not self.enamel or n in (22,24):return super().redraw(n,act,cam,line,reverse)
        key=PALM[n]
        prop=self.gem
        try:
            if self.enamel>=2:PALM[n]=CONTINUATION[n]
            self.gem=revised(self)
            return super().redraw(n,act,cam,line,reverse)
        finally:self.gem=prop;PALM[n]=key
    def horizon(self,f):
        actor,b,opt=super().horizon(f)
        if f==189:
            k=7
            cam=arcCam(.3876,.59-.022/6.,.7265,-.025+.023*S(1,14,k),False)
            self.cel=('tidal',15,cam)
            self.lens0=cam
            self.prop=tr(cam,(696,289)),tr(cam,(947,442))
        if self.crease and self.cel is not None and 185<=f<=205:
            name,n,cam=self.cel
            if name in JOINT:
                x,y,t=clocked(n,JOINT[name])
                actor=self.s.draw(shader('knuckle.frag'),'joint',
                        dict(cel=actor),dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],
                        spot=(x,y),angle=t),'f2')
        return actor,b,opt

def enameltests(name,methods,w=355):
    r=Enamel(size(1920),.88)
    try:
        v=[]
        for f in range(186,195):
            for variant in methods:
                r.enamel=variant
                r.crease=int(variant>0)
                a=r.plain(f)
                x,y=(np.array(r.tracked()[0])*[1920,1080]).round().astype(int)
                v.append((str(f)+'/'+str(variant),a[y-152:y+172,x-253:x+186]))
        board(SCRATCH/(name+'.jpg'),v,w,len(methods))
    finally:r.close()
if __name__=='__main__':enameltests('enamel1',[0,1,2])
