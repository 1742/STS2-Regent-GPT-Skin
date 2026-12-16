"""The original Shattered Star, built as hard-edged cel geometry in sprite coordinates.
x=165 is the gold junction, x=997 the end of the crystal. Left-handed, y down.
The world depths of both stations can vary independently. A projected 2D line
does not set either the roll or the facets' foreshortening.
"""
from atelier import *

def unit(a):
    return a/max(np.linalg.norm(a),1e-12)

@functools.lru_cache(maxsize=None)
def ink(h):
    return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])

class Model:
    def __init__(self,cel=False):
        self.cel=cel
        self.data=[]
        self.slot=0
        self.crystal()
        self.guard()
        self.grip()
    def face(self,p,q,r,col,side=-1,gain=1):
        a,b,c=map(lambda v:np.array(v,dtype=float),(p,q,r))
        n=np.cross(b-a,c-a)
        if np.dot(n,n)<1.e-12:return
        n=unit(n)
        if n[2]*side<0:n=-n
        for point in (a,b,c):
            self.data.append([point[0]-165.,point[1],point[2],*n,*(ink(col)*gain),self.slot])
    def quad(self,p,q,r,s,col,col2=None,side=-1):
        self.face(p,q,r,col,side)
        self.face(p,r,s,col2 or col,side)
    def crystal(self):
        # Main edges. Adjacent cuts are oblique planes ending on each longitudinal ridge.
        self.slot=1
        for side in (-1,1):
            for slope in (-1,1):
                ch=slope*side
                top=ch==1
                gapprofile=[
                    (159,8,0),(178,12,0),(196,18,0),(208,25,2),
                    (219,36,4),(224,33,6),(227,31,21),(231,29,5),
                    (241,25,3.3),(263,21,0),(276,20.5,0)]
                if self.cel:
                    gapprofile=[(159,8,0),(178,12,0),(195,18,0),(206,24,3.3),
                        (216,33,5.1),(221,36,7.6),(227,31,21.5),(232,29,7.7),(242,25,4.3),
                        (256,21.5,2.),(264,21,0.),(276,20.5,0.)]
                for i,((x,y,z),(a,b,c)) in enumerate(zip(gapprofile,gapprofile[1:])):
                    # A punched four-pointed hole through the full thickness.
                    def edge(u,r):return (u,r*slope,0)
                    def middle(u,r):return (u,r*slope,side*(7.1-.235*r))
                    self.quad(edge(x,y),edge(a,b),middle(a,c),middle(x,z),
                              'fbf3ff' if top else 'ba98f2','e9d9ff' if top else '9269dc',side)
                    if c or z:self.quad(middle(x,z),middle(a,c), (a,c*slope,0),(x,z*slope,0),
                                        '8662bf' if slope<0 else 'f9f5ff','ccb5fb',side)
                bodies=[
                    [(276,20.5,0),(322,20,0),(379,19,0),(431,18,0),(487,16.5,1)],
                    [(501,16.5,1),(571,15.2,0),(640,14.5,0),(714,13.4,1)],
                    [(727,13.1,1),(777,12,0),(861,11,0),(922,9.2,0),(968,4.8,0),(997,0,0)]]
                for idx,p in enumerate(bodies):
                    def rail(k,r):
                        x,y,d=p[k]
                        return (x-d*y*slope*r,slope*y*r,side*(1-r)*min(6.9,y*.4))
                    for k in range(len(p)-1):
                        t=(idx+k)%2
                        a,b,c,d=rail(k,0),rail(k+1,0),rail(k+1,1),rail(k,1)
                        m=np.array(rail(k,.54))*.46+np.array(rail(k+1,.54))*.54
                        m[2]+=side*(1.07 if t else -.72)
                        if top:
                            h=['d8bdfa','e8dbff','fffaff','efe8ff'] if t else ['e6d0ff','e0cbff','f7f0ff','f1ebff']
                        else:
                            h=['9465da','b390f6','e7d8fc','c6a3f5'] if t else ['996be0','9a71ee','d5bcfc','b48cf8']
                        for l,(v,w) in enumerate([(a,b),(b,c),(c,d),(d,a)]):self.face(v,w,m,h[l],side)
                    for k in (0,len(p)-1):
                        if p[k][2]:self.face(rail(k,0),rail(k,1),(p[k][0],0,0),'633da4' if k else 'f9eaff',side)
    def guard(self):
        self.slot=2
        for side in (-1,1):
            for xx in (-1,1):
                for yy in (-1,1):
                    q=xx*yy*side>0
                    top=(165,0,side*17.7)
                    x=(165+xx*(61 if xx<0 else 32),0,side*3)
                    y=(165,yy*77,side*3)
                    mid=(165+xx*12,yy*10.6,side*9.)
                    col='ffe89c' if q else 'd2873c'
                    for tip,r in ((x,.758 if xx>0 else .826),(y,.812)):
                        t=tip==y
                        dark=t!=q
                        inside=tuple((1.-r)*np.array(top)+r*np.array(tip))
                        valley=tuple(.30*np.array(top)+.70*np.array(mid))
                        self.quad(tip,mid,valley,inside,'ffeca4' if dark else 'df9d45',
                                  'ffe19b' if dark else 'ffc266',side)
                        self.face(top,valley,inside,'31204e' if dark else '7146b2',side)
                        self.quad(tip,mid,(mid[0],mid[1],0),(tip[0],tip[1],0),'965032','edab57',side)
                    self.face(top,(165+xx*11.5,yy*10.3,side*10),
                              (165+xx*11.1,yy*11.4,side*10),'ffdf76',side)
                    if xx<0:
                        self.face((97,0,8*side),(137,yy*24,6*side),(127,0,12*side),col,side)
                        self.face((106,0,9.5*side),(129,yy*16,8*side),(121,0,13*side),'4e2e84',side)
    def grip(self):
        self.slot=3
        def prism(x,y,rad,rr,h,ph=0):
            n=len(h)
            for i,c in enumerate(h):
                t=math.tau*i/n+ph
                s=t+math.tau/n
                p,q,r,u=[(a,l*math.cos(b),l*math.sin(b)) for a,l,b in [(x,rad,t),(y,rr,t),(y,rr,s),(x,rad,s)]]
                self.quad(p,q,r,u,c,side=math.sin((s+t)*.5))
        violet=['412354','532e82','8652ae','65379f','432264','291a3f','603897','572e75']
        gold=['ffe5a6','ffc663','ffc961','ffe6a3','ffcb63','a06335','ec9949','ffcb63']
        prism(38,152,7,7,violet)
        for i in range(7):
            x=i*10+47
            prism(x,x+2.,7.45,7.45,[violet[(i+6)%8] for i in range(8)])
        prism(34,40,6.,9.7,gold)
        prism(40,47,9.7,9.7,gold)
        for x in (3.,36.):
            colors=['c69eff','eedaff','b798ea','bd9bfd','eadcff','e5c7ff','9069d7','8151bf']
            prism(x,18,0.,20.6,colors if x>20 else colors[::-1])

def matrix(guard,tip,depth=1.,roll=0.,focal=904,width=1.):
    # Coordinates in the undistorted 1024x576 animation gate.
    def project(p,z):return np.r_[(np.array(p)-[512.,288.])*z/focal,z]
    a=project(guard,1.)
    b=project(tip,depth)
    axis=(b-a)/832.
    ortho=unit(np.cross([0.,0.,1.],axis))
    normal=unit(np.cross(axis,ortho))
    lat=(math.cos(roll)*ortho+math.sin(roll)*normal)
    k=np.linalg.norm(axis)*width
    return a,np.stack((axis,k*lat,k*unit(np.cross(axis,lat))),axis=1)

VS="""#version 330
in vec3 pos;
in vec3 normal;
in vec3 pigment;
in float slot;
uniform vec3 start;
uniform mat3 basis;
uniform float focal;
uniform vec3 furniture;
out vec3 tint,coord,face;
flat out int item;
void main(){
    vec3 vertex=pos;
    if (slot>2.5){
        vertex.x-=max(.0,-vertex.x-22.)*(furniture.x-1.);
        vertex.yz*=mix(furniture.y,1.,smoothstep(96.,143.,-pos.x)*.87);
    }else if (slot>1.5){vertex.y*=furniture.z;}
    vec3 p=start+basis*vertex;
    coord=pos;
    tint=pigment;
    item=int(slot+.5);
    face=normalize(basis*normal);
    gl_Position=vec4(p.xy*focal/vec2(512.,288.),p.z-.10,p.z);
}"""
FS="""#version 330
in vec3 tint,coord,face;
flat in int item;
uniform int passMode;
uniform float sweep;
uniform float gleam;
uniform float sampleMin;
uniform float mood;
uniform int celGrade;
out vec4 col;
void main(){
    if(coord.x<sampleMin || (passMode==1 && item!=1) || (passMode==2 && item==3))discard;
    vec3 c=tint;
    vec3 n=normalize(face);
    float l=dot(n,normalize(vec3(-.23,-.78,-.485)));
    float x=coord.x;
    float band=x+coord.y*1.7;
    float flash=exp(-abs(band-sweep)*.054);
    float glow=exp(-abs(band-sweep)*.0088);
    c*=.965+.091*l;
    if(item==1){
        float r=abs(dot(n,normalize(vec3(.56,-.18,-1.))));
        float facet=smoothstep(.74,.91,r);
        c+=mood*(vec3(.12,.17,.26)*facet-vec3(.06,.08,.056));
        if(celGrade>0){
            float line=smoothstep(-1.02,1.02,coord.y);
            float ramp=smoothstep(-92.,857.,x);
            vec3 light=vec3(1.,.943,1.);
            vec3 medium=vec3(.863,.749,1.);
            vec3 violet=vec3(.763,.592,.963);
            float turn=smoothstep(.47,.78,abs(n.y));
            vec3 clear=mix(mix(medium,violet,ramp),light,line);
            float k=fract(.0024*x-.0091*coord.y);
            clear+=.047*smoothstep(.63,.65,k)*(1.-smoothstep(.643,.951,k));
            c=mix(clear,c,.213+.117*turn);
        }
    }
    if(celGrade==2 && item==2){
        if(tint.r> .755)c=mix(c,vec3(1.,.772,.409),.673);
        else c=mix(c,mix(vec3(.341,.164,.604),vec3(.643,.39,.804),step(.054,coord.x*coord.y)),.41);
    }
    if(celGrade==2 && item==3)c=mix(c,vec3(.433,.277,.598),.234);
    c=mix(c,vec3(1.,.971,.924),clamp(gleam*(.34*glow+.87*flash),0.,1.));
    col=vec4(c,1.);
}"""

class Gem:
    def __init__(self,s,multisample=4,cel=False):
        self.s=s
        ctx=s.gl
        self.prog=ctx.program(vertex_shader=VS,fragment_shader=FS)
        self.prog['celGrade'].value=int(cel)
        self.vbo=ctx.buffer(np.array(Model(cel).data,dtype='f4'))
        self.vao=ctx.vertex_array(self.prog,[(self.vbo,'3f 3f 3f 1f','pos','normal','pigment','slot')])
        self.multi=ctx.framebuffer([ctx.renderbuffer(s.size,4,samples=multisample)],ctx.depth_renderbuffer(s.size,samples=multisample))
    def render(self,guard,tip,depth=1.,roll=0.,width=1.,focal=904.,gleam=0.,sweep=0.,mode=0,minimum=-1e3,mood=0.,furniture=(1.,1.,1.)):
        s=self.s
        a,M=matrix(guard,tip,depth,roll,focal,width)
        p=self.prog
        p['basis'].write(np.ascontiguousarray(M.T,dtype=np.float32))
        for k,v in dict(start=tuple(a),focal=focal,passMode=mode,sampleMin=minimum,furniture=furniture,gleam=gleam,sweep=sweep,mood=mood).items():p[k].value=v
        self.multi.use()
        self.multi.clear(0.,0.,0.,0.,depth=1.)
        s.gl.enable(gl.DEPTH_TEST)
        self.vao.render(gl.TRIANGLES)
        s.gl.disable(gl.DEPTH_TEST)
        dest=s.target('prism')
        s.gl.copy_framebuffer(dest,self.multi)
        return dest.color_attachments[0]

def test():
    s=Studio(1280,720)
    gem=Gem(s)
    pairs=[]
    for i,(a,b,k,r) in enumerate([((165,288),(997,288),1,0),((241,426),(920,145),1.44,-.61),
      ((590,222),(343,527),.47,.81),((364,200),(528,669),.315,-.14),
      ((458,60),(719,582),1.4,1.18),((883,478),(132,-4),1.55,-2.39)]):
        gem.render(a,b,k,r)
        pairs.append((i,s.pixels('prism')))
    board(SCRATCH/'prisms.jpg',pairs,664,2)

if __name__=='__main__':test()
