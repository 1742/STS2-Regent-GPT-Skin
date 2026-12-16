"""Continuous crystal. Templates defining the boundary between the two drawing departments.
The actor's fingers, pommel, glove and purple horn tip stay on the character negative."""
from fulcrum import *

BAR={
   6:[(0,0),(630,0),(646,90),(629,102),(648,119),(610,160),(0,173)],
   8:[(0,0),(634,0),(649,135),(625,150),(648,159),(618,182),(0,178)],
   10:[(0,0),(654,0),(655,166),(640,172),(653,185),(617,191),(612,182),(605,177),(0,80)],
   12:[(0,0),(671,0),(661,187),(649,187),(652,204),(607,174),(600,172),(401,101),(0,40)],
   14:[(0,0),(669,0),(665,198),(650,195),(654,212),(623,211),(600,170),(599,166),(365,61),(0,5)],
   16:[(0,0),(671,0),(663,218),(649,211),(648,226),(623,214),(600,163),(455,39),(0,20)],
   18:[(482,0),(667,0),(650,241),(642,229),(637,238),(616,230),(599,145),(527,31)]}
BAR[9]=BAR[8]
BAR[11]=BAR[10]

class Anchor(Fulcrum):
    furniture='ink'
    def rig(self,name,n,cam):
        if name!='solstice' or n not in BAR or self.furniture=='model' or self.beat!='cleave':
            return super().rig(name,n,cam)
        self.lens0=cam
        self.cel=(name,n,cam)
        a=Stage.rig(self,name,n,cam)
        if n in SWING:
            h,x,y,k,gr,L,d,r,w,_=SWING[n]
            g={9:(660,148),11:(665,179)}[n]
            delta=(np.array((x,y-k*(x-.5)))-tr(cam,g))*GATE
            ang=math.atan2(delta[1],delta[0])-cam['roll']
            q=np.array(g)+np.array([math.cos(ang),math.sin(ang)])*L
        else:g,q,d,r,w=SWORD[n]
        self.prop=tr(cam,g),tr(cam,q)
        b=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,mode=1)
        mask=np.zeros((1152,2048,1),np.uint8)
        cv.fillPoly(mask,[np.asarray(BAR[n],np.int32)*2],255,lineType=cv.LINE_AA)
        return self.s.draw(shader('sleeve.frag'),'lapel',
                  dict(cel=a,blade=b,holdout=self.s.update('cutout',mask)),
                  dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=(0.,-112.),n=200+n),'f2')
def hands(width=1920):
    r=Anchor(size(width),.876,3,'horizon')
    try:
        a=[]
        for f in range(175,184):
            frame=r.plain(f)
            n=round(r.marks.get(times(r.beat)[f],(0,0,0,0,.305))[4]*width*.5625)
            xs=round(.44*width)
            a.append((str(f),frame[n-203:n+229,xs:xs+768]))
        board(SCRATCH/'anchor.jpg',a,455,3)
    finally:r.close()
def duel(name,width=1280):
    root=new(name)
    r=Anchor(size(width),.85,3,'horizon')
    try:
        with ExitStack() as batch:
            ink=batch.enter_context(writer(root/'ink.mp4',r.s.size))
            model=batch.enter_context(writer(root/'model.mp4',r.s.size))
            plain=batch.enter_context(writer(root/'plain.mp4',r.s.size))
            for f in range(155,206):
                r.furniture='ink'
                plain(r.plain(f))
                b=r.frameAt(f)
                ink(b)
                if 175<=f<=183:
                    r.furniture='model'
                    b=r.frameAt(f)
                model(b)
    finally:r.close()
if __name__=='__main__':hands()
