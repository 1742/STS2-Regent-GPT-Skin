"""The midnight orrery. Geometry also yields the live target texture for the press."""
from cinema import Studio, np, cv, SRC, WORK, lin,spline, smooth as S, board, writer, still
from night import Night
from fracture import Shards
from plateset import Rushes,matte
from pathlib import Path
import argparse,math
POINT=(.532,.669)
def lens(i,style):
    clock=i/24.
    r=S(-48.,-6.,i)
    ease=S(-38.,-3.,i)
    z=1.-S(-47.,-13.,i)
    y=.363+.122*z+.087*S(-15.,-1.,i)
    x=.532-.157*z-.06*math.sin(r*math.pi)
    rad=.156+.934*z**1.44+.269*(1.-r)
    opening=.45*S(-44.,-19.,i)+.54*S(-17.,-.75,i)
    level=.597+.914*z**1.61+.087*(1.-r)
    if i>=-1:
        level=(POINT[1]+y/2.047)/(1.+1./2.047)
    focal=3.23-.911*z
    pitch=.147-.245*z
    azimuth=.027+.727*z
    bank=-.08+.574*z-.081*math.sin(math.pi*ease)
    mask=.0
    if style>=2:
        u=S(-33.,-15.,i)
        a=S(-49.,-19.,i)
        mask=1.-S(-28.,-19.,i)
        x=x*u+(1.-u)*(.491+.011*a)
        y=y*u+(1.-u)*(.514-.039*a)
        rad=u*rad+(1.-u)*(3.714-2.561*a)
        pitch=u*pitch+(1.-u)*(-.027+.14*a)
        azimuth=azimuth*u+(1.-u)*(.072+.071*a)
        bank=bank*u+(1.-u)*(-.051+.21*a)
        focal=focal*u+(1.-u)*3.19
        opening*=1.-mask
        level=level*u+(1.-u)*1.418
        if style>=3:
            bank+=.092*mask
            rad+=.372*mask*(1.-a)
            y-=.064*mask*(1.-a)
        if style>=4:
            y+=.018*mask
            x+=.028*math.sin(math.pi*a)*mask
            rad-=.233*mask
    return dict(radius=rad,screen=(x,y),clock=clock,focal=focal,
             pitch=pitch,azimuth=azimuth,bank=bank,reflection=mask,
             mode=.0,strain=.0,signal=opening,style=float(style),baseWidth=1.),level

def capture(s,style=1,theta=0.):
    params,_=lens(0,style)
    params.update(radius=.426,clock=.0,screen=(.5,.5),focal=3.5,pitch=.081,azimuth=.117,mode=1.)
    params.update(clock=.221*theta,azimuth=.117+theta,bank=-.08+.43*theta,pitch=.081+.253*theta)
    s.draw('reliquary.frag','clock',{},params,'f2')
    rgb=s.pixels('clock',4)
    h,w=rgb.shape[:2]
    return rgb[:,(w-h)//2:(w-h)//2+h,:]

def cast(s,k,version):
    angle=0. if version==1 else lin(k,[(12,-.307),(18,.018),(30,.518),(39,.78)])
    top=capture(s,4,angle)
    if version>=3:
        top=top.copy()
        a=top[:,:,3]
        a=cv.morphologyEx(a,cv.MORPH_CLOSE,np.ones((9,9),np.uint8))
        top[:,:,3]=a
    return cv.resize(top,(512,512),interpolation=cv.INTER_AREA)

def test_ink(a):
    from printshop import Inks
    folder=Path(a.dest)
    folder.mkdir(exist_ok=False,parents=True)
    s=Studio(a.width,a.width*9//16)
    proof=Inks(s,21,0.)
    poses=[]
    for variant in range(1,4):
        still(folder/f'seal-{variant}.png',cast(s,17,variant))
        with writer(folder/f'rule-{variant}.mp4',s.size,crf=12) as put:
            for k in range(10,41):
                proof.target=s.update('imprint',cast(s,k,variant))
                frame=proof.frame(k)
                if k in [12,17,21,26,32,35]:poses.append((variant*100+k,frame))
                put(frame)
    proof.rush.close()
    poses.sort(key=lambda pair:pair[0]%100)
    board(folder/'study.jpg',poses,431,3)

class Overture:
    def __init__(self,s,sky,style=1,detail=.0):
        self.s=s
        self.style=style
        self.sky=sky
        self.takes=Rushes(s,detail)
    def mirror(self,i,lens0):
        if lens0['reflection']<=0.:
            self.takes.close()
            return {}
        n=int(min(21,i+48))
        if self.style>=3:
            n=round(lin(i,[(-48,0),(-42,2),(-41,3),(-39,5),(-34,12),(-28,21)]))
            lens0['awakening']=float(n)
        surface=matte(self.s,self.takes.seek('emerge',n),target='fresco')
        # Preserve the illustrated reflection when the gimbal recedes
        # faster than one texture pixel per raster unit.
        if self.style>=4:surface.build_mipmaps()
        return dict(fresco=surface)
    def frame(self,i):
        lens0,level=lens(i,self.style)
        r=S(-42.,-8.,i)
        bg=self.sky.paint(-184.+i,.36,opal=1.,emphasis=.426,shutter=.037+.045*r,
                 turn=.07*(1.-r),horizon=level,shift=(-.14+.18*r,.032),zoom=1.44-.337*r)
        if self.style>=4:
            import moderngl as gl
            tex=self.mirror(i,lens0)
            if 'fresco' in tex:tex['fresco'].filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR)
            plate=self.s.draw('reliquary.frag','clock',tex,lens0,'f2')
        else:
            plate=self.s.draw('reliquary.frag','clock',self.mirror(i,lens0),lens0,'f2')
        halo=self.s.draw('prelude.frag','overture',dict(background=bg,orb=plate),
                    dict(hub=lens0['screen'],f=float(i),mag=lens0['radius'],level=level,
                         blank=1.-S(-49.,-40. if self.style==1 else -44.,i),strike=S(-8.,.0,i),mirror0=lens0['reflection'],
                         roll0=lens0['bank'],strength=lens0['signal'],style=float(self.style)),'f2')
        return self.sky.finish(halo,i,amount=.207,vignette=.33,fringe=.00087)

def proof(args):
    folder=Path(args.dest)
    folder.mkdir(exist_ok=False,parents=True)
    size=(args.width,args.width*9//16)
    def film(i):
        if i<0:return actor.frame(i)
        if i<=16:
            edit.opening.forest=s.update('cage',actor.frame(i))
        return edit.frame(cue[i])
    import edit as feature
    edit=feature.Reel(size,.0,args.main)
    s=edit.s
    actor=Overture(s,edit.sky,args.style)
    edit.opening.shards=Shards(s,POINT)
    cue=feature.breakdown(args.main)
    chosen=[-45,-42,-40,-37,-35,-31,-27,-25,-22,-18,-15,-12,-9,-6,-3,0,1,4,8,11,17]
    shots=[]
    if args.stills:shots=[(i,film(i)) for i in chosen]
    else:
        with writer(folder/'show.mp4',s.size,crf=12) as put:
            for i in range(-48,35):
                frame=film(i)
                put(frame)
                if i in chosen:shots.append((i,frame))
    board(folder/'draft.jpg',shots,422,3)
    edit.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    parser.add_argument('--style',type=int,default=1)
    parser.add_argument('--main',type=int,default=52)
    parser.add_argument('--width',type=int,default=1152)
    parser.add_argument('--stills',action='store_true')
    parser.add_argument('--press',action='store_true')
    opts=parser.parse_args()
    if opts.press:test_ink(opts)
    else:proof(opts)
