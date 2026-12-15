"""Hero sweep. Restore the missing tip and carry a single crystal through the arc."""
from perform import *
from perform import tests

# Relative to the raw 1024 gate. Guard, tip, depth ratio, roll, line weight.
SWORD={
     6:((664,97),(-32,220),1.02,.13,1.03),
     8:((662,145),(-4,194),1.03,.22,1.0),
    10:((665,179),(158,19),1.08,.29,1.04),
    12:((668,203),(262,-59),1.088,.43,1.132),
    14:((667,217),(398,-54),1.095,.37,1.23),
    16:((662,235),(482,-28),1.1,.22,1.26),
    18:((649,249),(561,15),1.119,.12,1.31),
    22:((728,254),(716,-29),1.11,-.05,1.28),
    24:((775,265),(834,7),1.12,-.134,1.355),
    26:((817,297),(991,43),1.151,-.218,1.34),
}
class Leading(Stage):
    method=1
    def rig(self,name,n,cam):
        act=super().rig(name,n,cam)
        if name=='solstice' and n in SWORD:
            if self.method==1 and n not in (12,14,16,22):return act
            g,p,d,r,w=SWORD[n]
            blade=self.gem.render(out(cam,g),out(cam,p),depth=d,roll=r,width=w,mode=1)
            act=self.s.draw(shader('dress.frag'),'swordDress',dict(cel=act,prop=blade),
                    dict(drawing=n,mag=cam['scale'],center=cam['center'],roll=cam['roll'],pivot=g,point=p,method=self.method),'f2')
        return act
    def horizon(self,f):
        if not hasattr(self,'styleGem'):
            self.styleGem=Gem(self.s,cel=True)
        original=self.gem
        self.gem=self.styleGem
        self.method=2
        try:return self.skim(f)
        finally:self.gem=original
    def intact(self,f):
        self.method=1
        return self.skim(f)
    def edge(self,f):
        self.method=2
        return self.skim(f)

if __name__=='__main__':
    import kinetics
    kinetics.Scout=Leading
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('routes',nargs='+')
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--start',type=int,default=158)
    p.add_argument('--stop',type=int,default=206)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--bare',type=int,default=0)
    p.add_argument('--step',type=int,default=2)
    tests(p.parse_args())
