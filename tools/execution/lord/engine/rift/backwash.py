"""Build the bow wave in 3D, sighted from the same shore as the gate."""
from cataract import *
class Breaker:
    def __init__(self,s):
        self.gl=ctx=s.gl
        self.p=ctx.program(vertex_shader=Path(shader("breaker.vert")).read_text('utf8'),
                           fragment_shader=Path(shader("breaker.frag")).read_text('utf8'))
        rows,cols=74,1350
        u,v=np.meshgrid(np.linspace(0.,1.,cols+1),1.-(1.-np.linspace(0.,1.,rows+1))**1.27)
        ij=np.arange(u.size,dtype='u4').reshape(u.shape)[:-1,:-1]
        k=ij[:,:,None]+np.array((0,1,cols+1,1,cols+2,cols+1),dtype='u4')
        self.mesh=ctx.buffer(np.stack([u,v],-1).astype('f4'))
        self.indices=ctx.buffer(k.copy())
        self.va=ctx.vertex_array(self.p,[(self.mesh,'2f','st')],self.indices)
        size=(int(s.size[0]*1.5),int(s.size[1]*1.5))
        self.tex=ctx.texture(size,4,dtype='f2')
        self.tex.repeat_x=self.tex.repeat_y=False
        self.z=ctx.depth_renderbuffer(size)
        self.fb=ctx.framebuffer([self.tex],self.z)
    def paint(self,clock,horizon,form,launch):
        self.fb.use()
        self.fb.clear(0.,0.,0.,0.,depth=1.)
        if form and clock>launch-1:
            for k,v in dict(clock=clock,horizon=horizon,form=form,launch=launch).items():
                if k in self.p:self.p[k].value=v
            self.gl.enable(gl.DEPTH_TEST)
            self.va.render(gl.TRIANGLES,instances=6)
            self.gl.disable(gl.DEPTH_TEST)
        self.tex.build_mipmaps()
        self.tex.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR)
        return self.tex
    def close(self):
        for k in (self.va,self.mesh,self.indices,self.fb,self.z,self.tex,self.p):k.release()

class Wash(Flare):
    def __init__(self,s,**options):
        super().__init__(s,**options)
        self.breaker=Breaker(s)
    def cloud(self,cfg,actor=None,wet=True):
        water=super().cloud(cfg,actor,wet)
        f=cfg['realFrame']
        if not wet or f<264 or cfg['debug']!=0:return water
        splash=self.breaker.paint(f,cfg['horizon'],cfg['form'],cfg['launch'])
        return self.s.draw(shader('flood.frag'),'wet',dict(terrain=water,splash=splash),cfg,'f2')
class Backwash(Cataract):
    form=2
    fieldClass=Wash
    def relight(self,f):
        cfg=super().relight(f)
        cfg.update(form=self.form,launch=275.68)
        if f>=264:cfg.update(shock=0.)
        return cfg
    def close(self):
        self.ocean.breaker.close()
        super().close()
if __name__=='__main__':
    from rushes import rush
    rush(Backwash,'v186/sea',[('lip'+str(i),dict(form=i)) for i in (1,2,3)],
        262,294,[273,276,278,280,282,284,287,290,293],width=1152,small=368)
