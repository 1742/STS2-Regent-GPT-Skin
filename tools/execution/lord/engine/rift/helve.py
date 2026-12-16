"""Hand passes. Preserve the turn behind the near horn. Continue the quartz counterweight."""
from anchor import *
BEFORE={
   2:((709,108),(-45,158),1.016,.21,.884,[
        [(0,106),(420,86),(497,110),(501,119),(502,136),(431,147),(255,150),(229,149),(177,159),(0,173)],
        [(522,111),(610,94),(610,129),(549,139),(534,136)],
        [(641,82),(675,58),(689,91),(678,113),(685,127),(663,134),(650,121),(639,117),(645,98)]]),
   4:((685,108),(-53,188),1.026,.195,.943,[
        [(0,132),(594,83),(647,72),(662,102),(650,110),(663,121),(625,137),(603,135),
          (482,145),(247,167),(238,167),(0,203)]])}

class Helve(Anchor):
    weight=True
    def rig(self,name,n,cam):
        if name=='solstice' and n in BEFORE and self.weight:
            self.cel=(name,n,cam)
            self.lens0=cam
            g,q,d,r,w,lines=BEFORE[n]
            self.prop=tr(cam,g),tr(cam,q)
            act=Stage.rig(self,name,n,cam)
            blade=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,mode=1)
            mask=np.zeros((1152,2048,1),np.uint8)
            for line in lines:cv.fillPoly(mask,[np.array(line,np.int32)*2],255,lineType=cv.LINE_AA)
            return self.s.draw(shader('sleeve.frag'),'lapel',
                    dict(cel=act,blade=blade,holdout=self.s.update('cutout',mask)),
                    dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=(0.,-112.),n=300+n),'f2')
        a=super().rig(name,n,cam)
        if name!='solstice' or n not in (14,16) or not self.weight:return a
        g,q,d,r,w=SWORD[n]
        b=self.gem.render(out(cam,g),out(cam,q),depth=d,roll=r,width=w,
                       furniture=(1.561,1.59,1.) if n==14 else (1.842,1.664,1.))
        return self.s.draw(shader('tail.frag'),'pommel',dict(cel=a,blade=b),
               dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],n=n),'f2')

def stills(label='helve',width=1920):
    r=Helve(size(width),.88,3,'horizon')
    try:
        pairs=[]
        for f in (173,174,181,182):
            for w in [False,True]:
                r.weight=w
                a=r.plain(f)
                if f==173:q=a[199:793,388:1444]
                elif f==174:q=a[143:701,455:1447]
                elif f>=181:q=a[366:672,1071:1615]
                pairs.append((str(f),q))
        board(SCRATCH/(label+'.jpg'),pairs,423,2)
    finally:r.close()
if __name__=='__main__':stills()
