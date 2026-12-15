"""A small paper swallow, folded from the four rays in the sword's window.
Right handed bones. Local X points at the beak, Y points upward and the two
wings flap toward Y from +Z and -Z. A crease midway down each wing trails
its root by .74 radians. Render a linear premultiplied moving RGBA plate.
"""
from cinema import Studio,WORK,SRC,gl,np,cv,smooth as S,lin,still,writer,board,HERE
from math import sin,cos,pi,tau
from pathlib import Path
import argparse

V=np.array
def unit(v):
    return v/max(np.linalg.norm(v),1e-7)
def basis(course,yaw,roll):
    f=V((-cos(course)*cos(yaw),-sin(course)*cos(yaw),sin(yaw)))
    up=V((sin(course),-cos(course),0.))
    right=np.cross(f,up)
    return np.array([f,cos(roll)*up-sin(roll)*right,cos(roll)*right+sin(roll)*up])

PAPER=['#fff6df','#ecdeff','#fac888','#985e78','#fffcf6','#bfabd3','#45406f','#f4b34e','#b7825c','#dcd0eb','#582d53','#8761ad']
def colors(scheme):
    palette=PAPER[:]
    if scheme==2:
        palette=['#fffbd5','#ece0ff','#ffc558','#844274','#fffdf3','#c98cb9','#393365','#ffce36','#ae6b43','#eab5d5','#3b2447','#a477ba']
    if scheme==3:
        palette=['#f8e7c7','#676797','#e6a557','#844274','#fffae3','#725680','#302654','#ffd46c','#b66329','#483b6a','#211230','#a477ba']
    if scheme>=4:
        palette=['#8972aa','#585389','#e7ae5f','#342656','#ffeabc','#514a7d','#23163e','#edbf68','#723e4e','#392e61','#1b113d','#9574bc']
    return [np.frombuffer(bytes.fromhex(v[1:]),np.uint8).astype(float)/255 for v in palette]

class Wings:
    def __init__(self,studio,size=768):
        self.s=studio
        self.size=size
        ctx=studio.gl
        self.prog=ctx.program(vertex_shader=(HERE/'shaders/paper.vert').read_text('utf-8'),
                              fragment_shader=(HERE/'shaders/fold.frag').read_text('utf-8'))
        self.vbo=ctx.buffer(reserve=128*3*4*9,dynamic=True)
        self.va=ctx.vertex_array(self.prog,[(self.vbo,'3f 3f 3f','position','tint','bc')])
        self.image=ctx.texture((size,size),4,dtype='f1')
        self.image.repeat_x=self.image.repeat_y=False
        self.depth=ctx.depth_renderbuffer((size,size))
        self.rt=ctx.framebuffer([self.image],self.depth)
    def mesh(self,phase,fold,b,version):
        data=[]
        palette=colors(version)
        add=1. if version==1 else 1.178
        active=S(.0,.93,fold)
        key=unit(V((-.27,-.93,-.19)))
        def tri(a,h,k,n):
            vectors=[V(p)@b for p in (a,h,k)]
            normal=unit(np.cross(vectors[1]-vectors[0],vectors[2]-vectors[0]))
            if normal[2]>.0:normal=-normal
            sun=np.dot(key,normal)
            incident=S(-.67,.77,sun)
            ink=palette[n]
            paint=ink*V((.786,.712,.83))*(1.-incident)+incident*(ink*V((1.025,1.,.978))+.03)
            for i,p in enumerate(vectors):
                data.append(np.concatenate([p,paint,np.eye(3)[i]]))
        head=.09+.015*sin(phase+.04)
        crown=V([.415,.128+head,0])
        brow=V([.549,.087+head,0])
        chin=V([.46,-.029+head,0])
        bill=V([.714,.041+head,0])
        breast=V([.231,-.187,0])
        spine=V([.198,.196,0])
        small=V([-.359,.086,0.])
        keel=V([-.172,-.124,0.])
        a=.186+.962*sin(phase)
        outer=.19+1.138*sin(phase-.74)
        tail=.095*sin(phase-1.32)-.03
        for sign in [-1.,1.]:
            side=sign
            jaw=V([.417,.012+head,side*.114])
            lip=V([.537,.034+head,side*.065])
            collar=V([.304,.101,side*.123])
            elbow=V([.041,.032,side*.191])
            rump=V([-.312,.012,side*.076])
            tri(crown,jaw,brow,0 if version<3 else 4)
            tri(brow,jaw,lip,1)
            tri(lip,brow,bill,7)
            tri(lip,chin,bill,8)
            tri(chin,lip,jaw,2)
            tri(chin,jaw,breast,0)
            tri(crown,collar,jaw,2)
            tri(crown,spine,collar,4)
            tri(collar,breast,jaw,1)
            tri(spine,elbow,collar,0)
            tri(breast,collar,elbow,4)
            tri(breast,elbow,keel,9)
            tri(elbow,rump,keel,5)
            tri(elbow,small,rump,1)
            tri(elbow,spine,small,0)
            tri(rump,keel,small,5)
            if version>=2:
                eye=.32*crown+.55*jaw+.13*brow
                eye[2]+=.006*side
                u=unit(brow-crown)*.022
                v=unit(crown-jaw)*.027
                tri(eye+v,eye+u,eye-u,10)
                tri(eye-v,eye+u,eye-u,10)
            f=active
            ax=a*f+(1.-f)*(1.41+sign*.011)
            wx=outer*f+(1.-f)*(1.29+sign*.008)
            tuck=.7*(1.-f)
            def feather(x,y,length):
                u=min(length,.56)
                v=max(0.,length-.56)
                elevation=u*sin(ax)+v*sin(wx)
                span=(u*cos(ax)+v*cos(wx))*(.39+.61*f)
                return V([x-tuck*(length-.28),.083+elevation+y,side*(.083+span)])
            # Narrow, rigid leading fold and trailing plumage. The primary
            # tips sweep back on the upstroke, before the root flexes.
            front=feather(.273,.047,.552)
            fold1=feather(.184,.017,.57)
            rear=feather(-.215,-.023,.51)
            mid=feather(-.094,-.087,.638)
            fleck=feather(-.547,-.051,.742)
            notch=feather(-.427,-.042,.783)
            angle=feather(-.168,-.033,1.047)
            tip=feather(-.537-.186*sin(phase-.68),.044,1.298*add)
            tri(collar,spine,front,2)
            tri(front,fold1,collar,7)
            tri(front,fold1,tip,0)
            tri(elbow,collar,fold1,4 if version<3 else 9)
            tri(elbow,fold1,mid,1)
            tri(mid,rear,elbow,5)
            tri(mid,fold1,angle,0)
            tri(tip,angle,fold1,2)
            tri(tip,notch,angle,4 if version<3 else 6)
            tri(mid,notch,angle,9)
            tri(mid,notch,rear,0)
            if version>=3:
                # An ivory four-point emboss on the broad folded wing,
                # bordered by a narrow strip of the blue exterior.
                p=.37*mid+.345*fold1+.285*angle
                u=unit(mid-fold1)*.092
                v=unit(angle-.5*(mid+fold1))*.164
                z=unit(np.cross(u,v))*.006
                for dz in [-z,z]:
                    m=p+dz
                    for iu in (1.,-1.):
                        for iv in (1.,-1.):
                            tip0=m+iu*u
                            tip1=m+iv*v
                            elbow0=m+.21*(iu*u+iv*v)
                            tri(m,elbow0,tip0,4)
                            tri(m,elbow0,tip1,7)
            tri(rear,notch,fleck,7 if version>1 else 5)
            tri(rear,rump,elbow,9)
            fork=(.178 if version==1 else .352)*f+.066
            ridge=V([-.703,.033-.077*side+tail*.65,side*.09])
            tail0=V([-.697,.062-.044*side+tail*.43,side*.028])
            vane=V([-1.235*add,.046-.099*side+tail,side*fork])
            edge=V([-.599,.005+tail*.378,side*.158])
            tri(small,rump,ridge,2)
            tri(tail0,ridge,small,1)
            tri(edge,rump,ridge,5)
            tri(edge,ridge,vane,7)
            tri(ridge,vane,tail0,4 if version<3 else 6)
            tri(keel,rump,edge,9)
        return np.asarray(data,dtype=np.float32)
    def render(self,phase,fold,course,yaw,bank,version=1):
        ctx=self.s.gl
        points=self.mesh(phase,fold,basis(course,yaw,bank),version)
        if points.nbytes>self.vbo.size:self.vbo.orphan(points.nbytes)
        self.vbo.write(points)
        self.rt.use()
        self.rt.clear(0,0,0,0,depth=1.)
        ctx.enable(gl.DEPTH_TEST)
        self.va.render(gl.TRIANGLES,vertices=len(points))
        ctx.disable(gl.DEPTH_TEST)
        self.image.build_mipmaps()
        self.image.filter=(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR)
        return self.image
    def close(self):
        for o in [self.va,self.vbo,self.prog,self.rt,self.depth,self.image]:o.release()

def sample(f):
    t=f/48.
    return dict(phase=tau*(f/10.-.112),fold=S(-1.,12.,f),
         course=.047+.164*cos(t*tau*1.3),yaw=-.782+1.979*t,bank=-.247+.762*sin(t*tau*1.1))

def proof(a):
    s=Studio(864,486)
    o=Path(a.dest)
    o.mkdir(parents=True,exist_ok=False)
    wings=Wings(s,1024)
    samples=[]
    sequence=[(i,sample(i)) for i in range(48)]
    labels=[3,8,10,13,16,18,22,25,29,33,41,46]
    for version in [1,2]:
        with writer(o/f'bird-{version}.mp4',s.size,crf=13) as put:
            for i,fields in sequence:
                tx=wings.render(**fields,version=version)
                s.draw('paper.frag','project',dict(folded=tx,layer='v001/art/aurora.png'),
                    dict(mark=(.5,.53+.023*sin(fields['phase']-.3)),height=.32,
                         age=1.,kind=float(version),clock=float(i),paper=1.,onset=0.))
                frame=s.pixels('project')
                if i in labels:samples.append((str(version)+' / '+str(i),frame))
                put(frame)
    wings.close()
    board(o/'test.jpg',samples,339,4)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest')
    proof(parser.parse_args())
