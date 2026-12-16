"""A perspective glass plate. The field stores live battle coordinates, weight and a rim."""
from cinema import HERE,np,gl,smooth as S
from math import sin,cos

VERTEX = """#version 330
in vec3 place;
in vec2 original;
in vec3 bary;
in vec3 factor;
out vec2 back;
out vec3 edge;
out vec3 coating;
void main(){
    gl_Position=vec4(place.x*1.125,place.y*2.,0.,place.z);
    back=original;
    edge=bary;
    coating=factor;
}"""

PLATE = """#version 330
in vec2 back;
in vec3 edge;
in vec3 coating;
out vec4 ab;
uniform vec2 tip;
uniform float time;
uniform float strike;
void main(){
    vec2 p=(back-tip)*vec2(1.777778,1.);
    float path=length(p)*(1.+.051*cos(12.*atan(p.y,p.x)));
    float grace=1.-smoothstep(strike-.28,strike+.05,path);
    vec3 lines=edge/max(fwidth(edge),vec3(.0001));
    float dist=min(lines.x,min(lines.y,lines.z));
    float rim=grace*(exp(-dist*1.2)*.93+.08*exp(-dist*.137));
    float silver=.57*coating.z;
    float show=coating.x*step(0.,back.x)*step(0.,back.y)*step(back.x,1.)*step(back.y,1.);
    float gloss=(rim+.5*silver*grace+.062*grace*coating.y);
    ab=vec4(back,show,min(1.5,gloss));
}"""

class Shards:
    def __init__(self,s,start=(.274,.456),seed=16477):
        self.s=s
        self.hand=np.array(start)
        self.aspect=np.array((16./9.,1.))
        self.p=(self.hand-.5)*self.aspect
        self.cells=[]
        n=15
        r=np.random.default_rng(seed)
        angles=(np.arange(n)+r.uniform(-.26,.26,n))*(np.pi*2/n)+.06
        old=None
        for radius in (.158,.412,.897,1.79,3.23):
            angle=angles+r.uniform(-.106,.106,n)
            points=(radius*r.uniform(.79,1.23,n))[:,None]*np.stack([np.cos(angle),np.sin(angle)],axis=1)
            for i in range(n):
                cluster=[[points[i],points[i-1],np.zeros(2)]]
                if old is not None:
                    seq=np.array([points[i],points[i-1],old[i-1],old[i]])
                    if r.uniform()>.5:seq=np.roll(seq,1,0)
                    cluster=[seq[[0,1,2]],seq[[2,3,0]]]
                for pos in cluster:
                    tri=np.array(pos)
                    center=tri.mean(axis=0)
                    radial=np.linalg.norm(center)
                    uid=len(self.cells)
                    lag=3.65+3.44*min(1.25,radial)+r.uniform(-.96,1.25)
                    speed=r.uniform(5.15,8.73)
                    axis=r.uniform(-2.2,2.2)
                    travel=1.2*center/(.12+radial)+r.normal(0,.115,2)
                    travel[1]-=.15
                    self.cells.append((uid,tri,center,lag,speed,axis,travel,r.uniform(-.75,.88),r.uniform(-1.,1.)))
            old=points
        self.shader=s.gl.program(vertex_shader=VERTEX,fragment_shader=PLATE)
        self.vb=s.gl.buffer(reserve=33*4*len(self.cells))
        self.va=s.gl.vertex_array(self.shader,[(self.vb,'3f 2f 3f 3f','place','original','bary','factor')])
        self.rt=s.target('glassMap','f4')
    def draw(self,f):
        verts=[]
        for uid,points,center,lag,duration,axis,flight,spin,luster in self.cells:
            u=min(1.,max(0.,(f-lag)/duration))
            if u>=1.:continue
            opening=S(lag-3,lag+.2,f)
            t=u**1.75
            travel=flight*(.72*t+.056*u)
            travel[1]+=t*t*.46
            rz=spin*(.91*t+.149*u)
            angle=axis*(.92*t+.05*u)
            axis2=axis*.19+.3*spin
            rel=points-center
            rel=rel@np.array([[cos(rz),sin(rz)],[-sin(rz),cos(rz)]])
            z=rel[:,0]*sin(angle)-rel[:,1]*sin(axis2*u)
            rel[:,0]*=cos(angle)
            rel[:,1]*=cos(axis2*u)
            loc=rel+center+self.p+travel
            w=np.maximum(.16,1.-t*.64-z*.52)
            original=(points+self.p)/self.aspect+.5
            light=.5+.5*luster
            level=1.-.32*opening*S(2.,10.,f)*(.6+.4*luster)
            glow=np.exp(-((angle+.16*luster-.39)/.14)**2)*S(.0,.47,u)
            layer=np.zeros((3,11))
            layer[:,:2]=loc
            layer[:,2]=w
            layer[:,3:5]=original
            layer[:,5:8]=np.eye(3)
            layer[:,8:]=[level*S(1.,.674,u),light,glow]
            verts.append((w.mean(),layer))
        rt=self.rt
        rt.use()
        rt.clear()
        if verts:
            data=np.concatenate([a for _,a in sorted(verts,key=lambda a:-a[0])])
            self.shader['tip'].value=tuple(self.hand)
            self.shader['strike'].value=-.32+.306*f
            self.vb.write(np.asarray(data,dtype='f4').tobytes())
            self.va.render(gl.TRIANGLES,vertices=len(data))
        return rt.color_attachments[0]
    def merge(self,behind,example,f,*,live=False):
        uv=self.draw(f)
        return self.s.draw('panes.frag','door',dict(past=example,current=behind,field=uv),
            dict(t=float(f),tip=tuple(self.hand),live=float(live)),'f2')
