"""Two thin sheets thrown up by the shock, seen just above the lake.
Coordinates and velocity match shaders/runup.glsl. Y=0 is the lake.
Each of the two rolling folds and its reflected image have a depth buffer.
"""
from cinema import np,gl,HERE

class Crown:
    def __init__(self,s):
        self.ctx=ctx=s.gl
        self.prog=ctx.program(vertex_shader=(HERE/'shaders/tidal.vert').read_text('utf-8'),
                              fragment_shader=(HERE/'shaders/tidal.frag').read_text('utf-8'))
        # One closed surface per draw instance. Nonlinear sampling favours
        # the breaking edge where the tangents can turn through 170 degrees.
        rows,cols=64,1024
        u,v=np.meshgrid(np.linspace(0.,1.,cols+1),1.-(1.-np.linspace(0.,1.,rows+1))**1.27)
        ids=np.arange(u.size,dtype='u4').reshape(u.shape)[:-1,:-1]
        index=ids[:,:,None]+np.array((0,1,cols+1,1,cols+2,cols+1),dtype='u4')
        self.coords=ctx.buffer(np.stack([u,v],-1).astype('f4'))
        self.index=ctx.buffer(index.copy())
        self.va=ctx.vertex_array(self.prog,[(self.coords,'2f','grid')],self.index)
        self.dim=(2560,1280)
        self.image=ctx.texture(self.dim,4,dtype='f2')
        self.image.repeat_x=self.image.repeat_y=False
        self.depth=ctx.depth_renderbuffer(self.dim)
        self.rt=ctx.framebuffer([self.image],self.depth)
    def render(self,age,cut):
        self.rt.use()
        self.rt.clear(0.,0.,0.,0.,depth=1.)
        self.prog['clock'].value=age
        self.prog['cut'].value=cut
        self.ctx.enable(gl.DEPTH_TEST)
        self.va.render(gl.TRIANGLES,instances=4)
        self.ctx.disable(gl.DEPTH_TEST)
        self.image.build_mipmaps()
        self.image.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR)
        return self.image
    def close(self):
        for obj in (self.va,self.index,self.coords,self.rt,self.depth,self.image,self.prog):obj.release()
