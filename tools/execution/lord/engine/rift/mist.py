"""Small hand of backlit droplets from the curl. Independent launch speed and depth per family."""
from afterswell import *

class Mist:
    def __init__(self,s):
        self.gl=ctx=s.gl
        self.s=s
        self.p=ctx.program(vertex_shader=Path(shader("foam.vert")).read_text('utf8'),
                          fragment_shader=Path(shader("foam.frag")).read_text('utf8'))
        self.va=ctx.vertex_array(self.p,[])
        self.fb=ctx.framebuffer([ctx.texture(s.size,4,dtype='f2')])
    def apply(self,raw,stage,t,horizon,k):
        ctx=self.gl
        self.fb.use()
        self.fb.clear(0.,0.,0.,0.)
        ctx.enable(gl.BLEND)
        try:
            ctx.blend_func=(gl.ONE,gl.ONE)
            for key,v in dict(time=t,horizon=horizon,amount=k,look=stage,size=self.s.size).items():
                if key in self.p:self.p[key].value=v
            self.va.render(gl.TRIANGLE_STRIP,4,instances=622)
        finally:ctx.disable(gl.BLEND)
        return self.s.draw(shader('foam.frag2'),'drops',dict(sky=raw,spray=self.fb.color_attachments[0]),dict(look=stage),'f2')
    def close(self):
        for obj in (self.va,self.p,self.fb.color_attachments[0],self.fb):obj.release()

class OceanMist(Roar):
    def __init__(self,s,**options):
        super().__init__(s,**options)
        self.mist=Mist(s)
    def paint(self,f,actor=None,wet=True,**options):
        raw=super().paint(f,actor,wet,**options)
        if options.get('drops',0)<=0 or options.get('debug',0)!=0 or not wet or f<277:return raw
        cfg=self.config(f,**options)
        return self.mist.apply(raw,cfg['drops'],f,cfg['horizon'],cfg['spatter'])

class Plume(LowWater):
    fieldClass=OceanMist
    drops=1
    spatter=1.
    def relight(self,f):
        cfg=super().relight(f)
        cfg.update(drops=self.drops,spatter=self.spatter)
        return cfg
    def close(self):
        self.ocean.mist.close()
        super().close()
if __name__=='__main__':
    variants=[('dry',dict(drops=0)),('rush',dict(drops=1,spatter=1.06)),('thrown',dict(drops=2,spatter=1.31))]
    rush(Plume,'v198/caps',variants,272,294,[274,281,284,287,290],width=1376,refine=.88,small=393)
