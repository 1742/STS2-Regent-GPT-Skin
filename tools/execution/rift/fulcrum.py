"""Hold the horizon in place. Two exposure breakdowns from a fixed palm and exact cutting trace."""
from hingebeat import *

CUEPACK['cleave']=CUEPACK['follow']
SWING={
   9:((746,145),.264,.298,.227,78.,593.,1.061,.248,1.047,(1.27,1.34,1.035)),
   11:((737,204),.412,.284,.211,74.,479.,1.079,.368,1.11,(1.381,1.403,1.026))}
SHAPE={
    9:[(0,0),(1024,0),(1024,202),(785,202),(776,161),(751,155),(731,157),
      (720,155),(666,216),(644,181),(644,167),(611,181),(0,176)],
   11:[(0,0),(1024,0),(1024,267),(768,267),(753,234),(747,225),(730,211),
      (701,205),(656,240),(641,232),(651,191),(629,183),(618,182),(608,176),(498,164),(0,117)]}

class Fulcrum(Ease):
    beat='cleave'
    spark=2
    def alternate(self,n,k,x):
        if self.beat=='cleave' and n in SWING:
            __,__,y,k=SWING[n][:4]
            return dict(offset=y,gradient=k)
        return super().alternate(n,k,x)
    def rig(self,name,n,cam):
        if self.beat!='cleave' or name!='solstice' or n not in SWING:return super().rig(name,n,cam)
        self.lens0=cam
        self.cel=(name,n,cam)
        a=Stage.rig(self,name,n,cam)
        h,x,y,k,gr,L,d,r,w,furniture=SWING[n]
        delta=(np.array((x,y-k*(x-.5)))-tr(cam,h))*GATE
        ang=math.atan2(delta[1],delta[0])-cam['roll']
        axis=np.array([math.cos(ang),math.sin(ang)])
        g=np.array(h)+axis*gr
        q=g+axis*L
        self.prop=tr(cam,g),tr(cam,q)
        self.gem.prog['celGrade'].value=2
        b=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,furniture=furniture)
        self.gem.prog['celGrade'].value=1
        mask=np.zeros((1152,2048,1),np.uint8)
        cv.fillPoly(mask,[np.asarray(SHAPE[n],np.int32)*2],255,lineType=cv.LINE_AA)
        return self.s.draw(shader('sleeve.frag'),'lapel',
                  dict(cel=a,blade=b,holdout=self.s.update('cutout',mask)),
                  dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=h,n=100+n),'f2')
    def plain(self,f):
        clock=times(self.beat)
        if f in clock:
            t=clock[f]
            a,op=self.subject(t)
        elif f<min(clock):
            a=self.original(f)[1]
            op=standard()
        else:
            a,op=self.subject(f)
            if not op:op=standard()
        if not hasattr(self,'quiet'):
            self.quiet=self.s.tex(np.array([[[104,116,171],[104,116,171]],[[135,144,190],[135,144,190]]],np.uint8))
        self.s.draw(shader('blackcut.frag'),'bare',dict(sky=self.quiet,cel=a,cutSteel=self.empty),dict(actorPass=0,**op),'f2')
        return self.s.pixels('bare')
def dryrun():
    c=Fulcrum(size(1664),.83,3,'horizon')
    try:
        seq=[]
        for f in range(176,181):
            a=c.plain(f)
            seq.append((str(f),a[252:612,858:1498]))
        board(SCRATCH/'fulcrum.jpg',seq,388,3)
        for k,v in c.marks.items():print(k,np.round(v,5))
    finally:c.close()
if __name__=='__main__':dryrun()
