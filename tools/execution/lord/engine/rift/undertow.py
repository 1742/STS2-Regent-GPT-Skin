"""Contrary motion in the column. A falling eye in the middle of the picture becomes the printed pupil."""
from backwash import *
SLIP=[(274,.0,.0),(275,-.11,-.69),(276,-.38,-2.33),(277,.07,2.79),(278,2.44,7.84),
      (279,-1.77,-6.12),(280,1.38,1.29),(281,.0,2.21),(282,-1.27,-.778),
      (283,.59,-2.3),(284,.91,.611),(285,-.6,.61),(286,-.1,-.41),(287,.0,.0)]

class Roar(Wash):
    def __init__(self,s,**options):
        super().__init__(s,**options)
        self.lib=Library()
    def paint(self,f,actor=None,wet=True,**options):
        s=self.s
        src=super().paint(f,actor,wet,**options)
        if not wet or f<266 or options.get('debug',0)!=0:return src
        cfg=self.config(f,**options)
        spray=self.empty
        k=cfg['foam']
        buildup=S(275,289,f)
        if k>0:
            first=275
            n=min(21,max(0,int(round((f-first)*1.178))))
            name='bore' if k==2 else 'whitecaps'
            spray=matte(s,self.lib.sample(s,name,n),target='surf')
        cfg.update(wet=k,projection=(.976+.417*buildup,.329+.246*buildup,.446) if k!=2 else (1.284,.627,.50))
        src.build_mipmaps()
        src.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR)
        t=s.draw(shader('price.frag'),'veil',dict(lake=src,surge=spray),cfg,'f2')
        src.filter=(gl.LINEAR,gl.LINEAR)
        return t

class Oath(Backwash):
    fieldClass=Roar
    release=4
    foam=1
    closing=1
    def relight(self,f):
        cfg=super().relight(f)
        cfg['foam']=self.foam
        return cfg
    def lensFX(self,lit,f):
        if f<266:return lit
        cam=.028*S(274,279,f)*(1.-S(279,287,f))+.011*S(277,281,f)*(1.-S(281,289,f))
        shake=tuple(t/1080. for t in glide(f,SLIP))
        return self.s.draw(shader('lash.frag'),'cinder',dict(plate=lit),
             dict(at=f,closing=self.closing,scaleUp=cam,swing=shake),'f2')
    def develop(self,f,lit):
        return super().develop(f,self.lensFX(lit,f))
    def close(self):
        self.ocean.lib.close()
        super().close()
if __name__=='__main__':
    from rushes import rush
    rush(Oath,'v188/foaming',[(label,dict(foam=k)) for label,k in [('bare',0),('torn',1),('fold',2)]],
        259,294,[271,275,278,280,283,285,288,290,293],width=1152,small=364)
