"""Frame 173–182 detail pass. Split the horn tips from the moving light and protect the silhouette
of the top strand. Shapes are in the 1024-point registration gate before the travelling camera."""
from stock import *

def contour(*knots):
    out=[]
    for k in knots:
        if len(k)==2:out.append(k)
        else:
            a,b,c,d=map(np.asarray,(out[-1],k[:2],k[2:4],k[4:]))
            for t in np.linspace(0,1,34)[1:]:
                out.append(tuple((1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d))
    return out

# The top of each shape faces the old crystal and must be free of old metal.
def trim(k):
    if k==2:
        return contour((0,0),(690,0),(683.2,112.4),(677,114.5),(681.8,119.7),(687.,126.6),
            (675.2,131.2),(670.8,134.5),(660.8,128.9),
            (636.,116.,628.4,107.3,642.5,84.47),
            (634.2,80.5,598.5,109.1,609.4,136.6),(561.,130.72),(553.25,134.68),
            (538.,144.),(536.5,142.),(537.7,120.9,509.4,97.5,482.7,103.48),
            (504.8,108.55,510.,130.62,499.4,141.7),(357.,170.),(290.,162.),
            (275.,151.),(246.,150.),(218.,153.),(137.,186.),(0,183.))
    if k==4:
        return contour((0,0),(660.,0.),(659.,91.),(654.7,105.5),(649.7,110.2),(655.,113.1),(671.,120.),
          (659.,154.),(629.,161.2),(623.4,149.1,618.8,137.9,626.45,126.1),
          (606.4,130.5,599.3,151.7,602.8,161.2),(542.,164.),
          (538.6,164.3),(535.,152.,516.,140.,489.5,143.6),
          (509.3,148.7,514.5,155.,514.7,170.4),(376.,196.),(284.,166.7),(250.,165.4),
          (190.,176.),(121.,205.),(0.,207.))
    if k==6:
        return contour((0,0),(638.,0),(645.,85.),(633.,101.3),(624.2,107.4),
            (643.6,110.12),(642.,119.7),(567.,176.),(335.,183.),(284.,190.5),
            (267.,191.),(225.,193.),(151.,215.),(0,247.))
    if k in (8,9):
        return contour((0,0),(629.,0),(643.,124.),(643.,138.2),(633.8,147.6),
            (625.,150.3),(640.2,154.6),(645.,169.),(579.,179.),(409.,184.),
            (330.,184.),(268.5,184.77),(254.,184.59,243.,184.3,233.3,186.1),
            (221.,188.),(205.,193.),(154.,205.),(0.,215.))
    raise KeyError(k)

def matte_path(knots,res=4):
    a=np.zeros((576*res,1024*res,1),np.uint8)
    cv.fillPoly(a,[np.int32(np.round(np.array(knots)*res-.5))],255,lineType=cv.LINE_AA)
    return a

class Concord(Ember):
    detail=1
    def rig(self,name,n,cam):
        if self.detail==0 or name!='solstice':return super().rig(name,n,cam)
        if n not in (2,4,6,8,9,14,16):return super().rig(name,n,cam)
        self.cel=(name,n,cam)
        self.lens0=cam
        if n in (14,16):
            a=Anchor.rig(self,name,n,cam)
            g,q,d,r,w=SWORD[n]
            b=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,
                           furniture=(1.561,1.59,1.) if n==14 else (1.842,1.664,1.))
            return self.s.draw(shader('swivel.frag'),'pommel',dict(cel=a,blade=b),
                   dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],n=n),'f2')
        if n in BEFORE:g,q,d,r,w,__=BEFORE[n]
        elif n in SWING:
            h,x,y,k,gr,L,d,r,w,_=SWING[n]
            g=(660,148)
            delta=(np.array((x,y-k*(x-.5)))-tr(cam,g))*GATE
            ang=math.atan2(delta[1],delta[0])-cam['roll']
            q=np.array(g)+np.array([math.cos(ang),math.sin(ang)])*L
        else:g,q,d,r,w=SWORD[n]
        self.prop=tr(cam,g),tr(cam,q)
        a=Stage.rig(self,name,n,cam)
        b=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,mode=1)
        mask=matte_path(trim(n))
        return self.s.draw(shader('sleeve.frag'),'lapel',
                  dict(cel=a,blade=b,holdout=self.s.update('cutout',mask)),
                  dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=(0.,-112.),n=400+n),'f2')

def study(folder,edition=Concord,w=1920):
    folder=new(SCRATCH/folder)
    r=edition(size(w),.88)
    try:
        for f in (173,174,175,176,177,181,182):
            a=r.plain(f)
            still(folder/f'plain{f}.png',a)
            b=r.frameAt(f)
            still(folder/f'c{f}.png',b)
    finally:r.close()

if __name__=='__main__':study(sys.argv[1])
