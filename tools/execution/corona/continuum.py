"""One camera from horizontal pose to the established wide. Never sample the face insert."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v307')
from outward import *
from atelier import read_take
from study import D
from exposure import Gate

class River(Outward):
    take='drift'
    def __init__(self,width):
        super().__init__(width)
        # The old wide lens switched on a warm optical plate on its very first frame.
        # Fade only this optical pass up as the city comes into view.
        flare=shader('flare.frag')
        code=Path(flare).read_text('utf8')
        old='color=vec4(sum,1.);'
        assert old in code
        path=O/'unbroken.frag'
        path.write_text(code.replace(old,'color=vec4(mix(image,sum,S(229.,241.,realFrame)),1.);'),'utf8')
        draw=self.s.draw
        def optic(name,*args,**kw):
            return draw(str(path.resolve()) if name==flare else name,*args,**kw)
        self.s.draw=optic

    def entry(self,n,rgba):
        # Capture the actual plate settings, including inherited water and star fields.
        if n!=120:return Gate.entry(self,n,rgba)
        paint=self.ocean.paint
        def save(t,actor=None,**opts):
            self.start=self.ocean.config(t,**opts)
            return paint(t,actor,**opts)
        try:
            self.ocean.paint=save
            return Gate.entry(self,n,rgba)
        finally:self.ocean.paint=paint

    def sky(self,j):
        a=self.start
        b=self.ocean.config(249,**self.passage(249,{}))
        u=S(0,21,j)
        h=.6*u+.4*j/21
        cfg=dict(b)
        for key,v in b.items():
            if key not in a or isinstance(v,int):continue
            if isinstance(v,tuple):
                cfg[key]=tuple((1-h)*x+h*y for x,y in zip(a[key],v))
            else:cfg[key]=(1-h)*a[key]+h*v
        cfg['realFrame']=glide(j,[(0,195),(7,213),(14,237),(21,249),(22,250)])[0]
        cfg['slashTime']=(1-h)*a['slashTime']+h*b['slashTime']
        cfg['clockStars']=a['clockStars']+(b['clockStars']-a['clockStars'])*(.68*u+.32*j/21)
        cfg['phaseTilt']=a['phaseTilt']+(b['phaseTilt']-a['phaseTilt'])*u
        cfg['slope']=glide(j,[(0,a['slope']),(8,.664),(16,.741),(21,b['slope'])])[0]
        cfg['leftEnd']=glide(j,[(0,-1.4),(6,-1.04),(12,-.733),(16,-.672),(21,b['leftEnd'])])[0]
        cfg['aRadius']=glide(j,[(0,a['aRadius']),(4,.056),(10,.126),(16,.204),(21,b['aRadius'])])[0]
        cfg['horizon']=glide(j,[(0,.895),(4,.872),(11,.767),(21,b['horizon']),(22,self.passage(250,{})['horizon'])])[0]
        return cfg

    def camera(self,j):
        track=[(0,.5,.5,1.,0.),(4,.481,.488,.932,.0),(11,.385,.43,.598,.003),
               (16,.351,.411,.447,.006)]+[(f-228,*glide(f,pull)[:4]) for f in (21,22)]
        return arcCam(*glide(j,track),False)

    def source(self,j):
        if self.take=='settle':return j
        # H3 animated this take mostly on twos. Expose each distinct pose once.
        return min(38,2*j-1)

    def bridge(self,j):
        self.lens0=cam=self.camera(j)
        self.cel=self.prop=None
        path=self.take+'.mkv'
        k=self.source(j)
        base=O if (O/'rgb'/path).is_file() else D/'v307'
        lo=self.lib.frame((base/'rgb'/path).resolve(),k)
        hd=base/'clean'/path
        hi=self.lib.frame(hd.resolve(),k) if hd.exists() else None
        act=matte(self.s,read_take(self.s,lo,.77 if hi is not None else 0.,hi),**cam)
        cfg=self.sky(j)
        bg=self.ocean.cloud(cfg,act,True)
        wide=self.shade(228+j,act,bg,cfg)
        u=S(0,19,j)
        lit=self.s.draw(script('carry.frag'),'carried',dict(wide=wide,sky=bg,actor=act),dict(u=u),'f2')
        self.s.draw('finish.frag','printR2',dict(source=lit),dict(exposure=.994+.006*u,
            amount=.095+.086*u,vignette=.178+.084*u,fringe=.00024+.00082*u,clock=228+j,bleach=0.))
        return self.s.pixels('printR2')

    def flow(self,start,stop):
        for n,fr in enumerate(src(D/'v304/actor.mkv')):
            if n+10>=start:yield n+10,self.entry(n,fr.to_ndarray(format='rgba'))
        for j in range(1,21):yield j+130,self.bridge(j)
        for f in range(249,stop+99):yield f-98,self.frameAt(f)

class JoinedRiver(River):
    """v308. River.camera remains available for exact v307 comparisons."""
    # j=0 is F130 in the edit and frame 228 on the wide shot's clock.
    track=[(0,.5,.5,1.,0.),(4,.481,.488,.932,0.),(11,.385,.43,.598,.003),
           (16,.351,.411,.447,.006)]+[(j,*glide(228+j,pull)[:4]) for j in (21,22)]

    def camera(self,j):
        return arcCam(*glide(j,self.track),False)

    @classmethod
    def verify(cls):
        assert np.all(np.diff([p[0] for p in cls.track])>0)
        poses=np.array([glide(j,cls.track) for j in range(23)])
        assert np.allclose(poses[-2:],[glide(f,pull)[:4] for f in (249,250)])
        assert (np.diff(poses[:,2])<0).all()
        # Include the first two wide frames. No sideways jump or scale rebound.
        step=np.diff(poses[14:],axis=0)
        assert (np.abs(step)<[.009,.006,.035,.004]).all(),step

def proof_flow(width=960):
    g=River(width)
    try:
        with writer(O/(g.take+'-view.mp4'),g.s.size) as put:
            pairs=[]
            for i,a in g.flow(106,172):
                if 127<=i<=154:pairs.append((i,a))
                put(a)
            board(R/(g.take+'-pass.jpg'),pairs,352,4)
    finally:g.close()

if __name__=='__main__':
    if len(sys.argv)>1:River.take=sys.argv[1]
    proof_flow()
