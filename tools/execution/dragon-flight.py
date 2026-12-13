"""Astra / four-wing flight previs. Run with Blender 5.3 in background mode.
Local axes: -Y nose, +Z back, X span. Distances are in chest widths.
"""
import sys, random, argparse
from functools import lru_cache
from pathlib import Path
from math import sin, cos, pi, radians as rad, tau
import bpy
from mathutils import Vector as V, Matrix, Quaternion

args = argparse.ArgumentParser()
args.add_argument('--out', type=Path, required=True)
args.add_argument('--frames')
args.add_argument('--width', type=int, default=1280)
args.add_argument('--save', action='store_true')
args.add_argument('--sweep', action='store_true', help='v002: long limbs and a level turn')
args.add_argument('--cross', action='store_true', help='v003: opposite shoulder and steep dive')
args.add_argument('--hook', action='store_true', help='v004: fly screen left, then dive toward camera')
args.add_argument('--low', action='store_true', help='v005: fixed low camera, fly into the foreground')
args.add_argument('--flyby', action='store_true', help='v006: low pivot, timed flyby and close turn')
args.add_argument('--wrist', action='store_true', help='v007: continuous forelimb and claw rotation')
args.add_argument('--dorsal', action='store_true', help='v008: outward-facing back of the left paw')
args.add_argument('--palmdown', action='store_true', help='v009: turn palm down on the sweep')
args.add_argument('--trailing', action='store_true', help='v010: rearward light and wrist roll during the dive')
args.add_argument('--cut', action='store_true', help='v011: late release, end on the sweep')
args.add_argument('--plain', action='store_true', help='Omit the golden flight ribbons for H3 guides')
opt = args.parse_args(sys.argv[sys.argv.index('--')+1:])
opt.trailing = opt.trailing or opt.cut
opt.palmdown = opt.palmdown or opt.trailing
opt.dorsal = opt.dorsal or opt.palmdown
opt.wrist = opt.wrist or opt.dorsal
opt.flyby = opt.flyby or opt.wrist
opt.hook = opt.hook or opt.low or opt.flyby
end_frame = 129 if opt.cut else 194 if opt.flyby else 95
if opt.frames is None: opt.frames=f'0:{end_frame}'
opt.cross = opt.cross or opt.hook
opt.sweep = opt.sweep or opt.cross
out = opt.out.resolve()
out.mkdir(exist_ok=True, parents=True)
if opt.save and (out/'flight.blend').exists():
    raise FileExistsError(out/'flight.blend')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.render_aa = 'FXAA'
sh = scene.display.shading
sh.light = 'FLAT'
sh.color_type = 'MATERIAL'
sh.show_specular_highlight = False
sh.show_object_outline = False
sh.show_shadows = False
sh.show_cavity = False
scene.view_settings.view_transform = 'Standard'
scene.render.resolution_x = opt.width
scene.render.resolution_y = opt.width*9//16
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.compression = 12
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, end_frame
scene.render.use_file_extension = True
scene.render.filepath = '//frames/'
def coll(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
cast, rig, sky, fx = map(coll, ['01  White dragon', '02  Flight + lens', '03  Astral sky', '04  Corona'])
def obj(name, data, col, parent=None):
    o = bpy.data.objects.new(name, data)
    col.objects.link(o)
    o.parent = parent
    return o
root = obj('FLIGHT | move + bank',None,rig)
root.rotation_mode = 'QUATERNION'
camera = obj('Tracking | 34 mm',bpy.data.cameras.new('Astra'),rig)
scene.camera = camera
camera.rotation_mode = 'QUATERNION'
camera.data.clip_end = 320
camera.data.lens = 34
camera.data.sensor_fit = 'HORIZONTAL'
def linear(x):
    x = x / 255
    return x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4
mats = {}
def mat(c):
    if c not in mats:
        m = bpy.data.materials.new(c)
        m.diffuse_color = (*[linear(n) for n in bytes.fromhex(c)],1)
        mats[c] = m
    return mats[c]

snow = ['fffcff','f5edff','ddccf1','baa4d8','9380bd']
ice = ['fffdf6','fff5fc','e9dbfb','c9b7e7','a58ac8']
ink = ['6b538b','4b356e','352451','28193f','211438']
gold = ['fffbd7','ffebad','ffcb71','f59850','b4584f']
def mix(a,b,t): return a+(b-a)*t
def clamp(v): return min(1,max(0,v))
def smooth(v):
    v = clamp(v)
    return v*v*(3-2*v)
def bez(a,b,c,t): return mix(mix(a,b,t),mix(b,c,t),t)
def curve(keys,t):
    # Cubic Hermite interpolation with clamped extrema, including nonuniform keys.
    if t<=keys[0][0]: return keys[0][1:]
    if t>=keys[-1][0]: return keys[-1][1:]
    j = next(i for i,r in enumerate(keys) if r[0]>=t)
    a,b=keys[j-1:j+1]
    l,r=keys[max(0,j-2)],keys[min(j+1,len(keys)-1)]
    h=b[0]-a[0]
    u=(t-a[0])/h
    def tangent(x,y,z,i):
        if (z[i]-y[i])*(y[i]-x[i])<=0: return 0
        return (z[i]-x[i])/(z[0]-x[0])*h
    return [mix(a[i],b[i],smooth(u))+u*(1-u)*((1-u)*tangent(l,a,b,i)-u*tangent(a,b,r,i)) for i in range(1,len(a))]

class Mesh:
    def __init__(self):
        self.v, self.f, self.colors = [],[],[]
    def face(self,pts,c):
        n=len(self.v)
        self.v.extend(pts)
        self.f.append(tuple(range(n,n+len(pts))))
        self.colors.append(c)
    def sweep(self,points,widths,pal=snow,depth=1,n=9,ref=(1,0,0)):
        pts=list(map(V,points))
        last=None
        for i,p in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
            u=V(ref)
            u=(u-d*d.dot(u)).normalized()
            w=d.cross(u)
            radius=widths[i]
            height=radius*(depth[i] if isinstance(depth,list) else depth)
            ring=[p+u*(cos(a*tau/n)*radius)+w*(sin(a*tau/n)*height) for a in range(n)]
            start=len(self.v)
            self.v.extend(ring)
            if last is not None:
                for k in range(n):
                    q=(k+1)%n
                    normal=((ring[k]+ring[q])*.5-p).normalized()
                    shade=min(4,int((1-normal.dot(V((-.37,-.24,.88))))*2.48))
                    self.f.append((last+k,last+q,start+q,start+k))
                    self.colors.append(pal[shade] if type(pal)==list else pal)
            else:
                self.f.append(tuple(range(start,start+n)))
                self.colors.append(pal[1] if type(pal)==list else pal)
            last=start
        self.f.append(tuple(reversed(range(last,last+n))))
        self.colors.append(pal[2] if type(pal)==list else pal)
    def make(self,name,group,parent=None):
        data=bpy.data.meshes.new(name)
        data.from_pydata(self.v,[],self.f)
        slots={}
        for c in self.colors:
            if c not in slots:
                slots[c]=len(slots)
                data.materials.append(mat(c))
        data.polygons.foreach_set('material_index',[slots[c] for c in self.colors])
        data.update()
        return obj(name,data,group,parent)
    def star(self,p,u,v,c):
        for i in (-1,1):
            for j in (-1,1):
                self.face([p,p+u*i,p+u*(.22*i)+v*(.22*j),p+v*j],c)

def torso(m,t,fold):
    # Chest, waist, pelvis. The keel and the shoulder plates overlap the wing roots.
    m.sweep([(0,-1,.25),(0,-.77,.1),(0,-.37,.04),(0,.16,0),(0,.82,.01),(0,1.28,.02),(0,1.8,.05),(0,2.05,.13)],
            [.36,.65,.8,.73,.49,.61,.48,.27],snow,[1.1,1.17,1.24,1.12,1,1,.92,1],12)
    for i in range(4):
        z=.24-i*.158
        x=.58-.065*i
        y=-1.01+i*.060
        for s in [-1,1]:
            m.face([(0,y-.08,z-.24),(s*x,y+.21,z+.1),(s*x*.74,y+.34,z-.19),(0,y+.04,z-.45)],ice[1+i%2])
    # The neck uncurls before the dive. The muzzle continues to lead when banking.
    lift,yaw,nod=curve([(0,.21,-.27,48),(16,1.05,.21,30),(31,1.04,.55,38),
        (45,.41,.42,26),(56,.07,-.19,5),(68,-.16,-.25,-4),(82,.28,.3,6),(95,.94,.37,12)],t)
    if opt.sweep:
        lift,yaw,nod=curve(motion.neck,t)
    p=V((yaw,-2.54+.32*lift,lift))
    neck=[V((0,-.58,.18)),V((0,-1.03,.38)),V((yaw*.27,-1.42,.42+lift*.6)),p+V((-yaw*.38,.53,.23)),p]
    m.sweep(neck,[.54,.51,.405,.325,.345],ice,1.14,11)
    for i in range(1,5):
        a=neck[i]
        m.sweep([a+V((0,0,.22)),a+V((0,.12,.46)),a+V((0,.5,.74))],[.16,.12,.003],snow,1.45,5)
    rot=Matrix.Rotation(rad(nod),3,'X') @ Matrix.Rotation(yaw*.74,3,'Z')
    def h(x,y,z): return p+rot@V((x,y,z))
    m.sweep([h(0,.19,.03),h(0,-.21,0),h(0,-.48,-.03),h(0,-.77,-.12),h(0,-1.2,-.19),h(0,-1.29,-.17)],
        [.27,.47,.41,.26,.19,.12],ice,[1.1,.92,.84,.91,.74,.66],10)
    m.sweep([h(0,-.21,-.19),h(0,-.56,-.29),h(0,-1.19,-.29),h(0,-1.28,-.23)],
        [.29,.34,.168,.08],snow,.5,8)
    for s in [-1,1]:
        def b(x,y,z): return h(x*s,y,z)
        for j in range(3):
            a=.29+.115*j
            m.sweep([b(a,-.24,.16-.18*j),b(a+.09,.26,.32-.22*j),b(a+.19,.75,.49-.29*j),b(a+.22,1.53-j*.19,1.29-.6*j)],
                [.21,.156,.087,.003],ice,1.36,7)
        m.sweep([b(.29,-.64,.112),b(.45,-.33,.2),b(.57,.23,.38)],[.06,.126,.002],snow,1.2,6)
        m.face([b(.29,-.75,-.01),b(.45,-.38,.14),b(.44,-.41,-.042)],'432356')
        m.face([b(.32,-.7,0),b(.435,-.448,.088),b(.42,-.466,-.01)],'e179ff')
        m.face([b(.346,-.626,.028),b(.403,-.51,.053),b(.395,-.53,-.017)],'fff8eb')
        m.face([b(.192,-1.21,-.227),b(.293,-.68,-.216),b(.399,-.43,-.152),b(.32,-.6,-.25)],'5a4476')
        m.face([b(.17,-1.2,-.16),b(.2,-1.08,-.11),b(.2,-1.09,-.16)],'5c4983')

def tail(m,t,fold):
    if opt.sweep:
        return motion.tail(m,t)
    pts=[V((0,1.49,.06))]
    for j in range(1,27):
        u=j/26
        a=.91*sin(4.5*u-.083*t)-.32*cos(.101*t-3*u)
        a*=.32+u*.84
        z=(-.87+fold*.95)*sin(4.8*u)+.43*sin(.124*t-6*u)
        pts.append(pts[-1]+V((sin(a)*cos(z),cos(a)*cos(z),sin(z)))*.274)
    m.sweep(pts,[.39*(1-j/27)**1.21+.015 for j in range(27)],snow,.92,9)
    for j in range(3,26,2):
        a=pts[j]
        w=.34*(1-j/28)
        m.sweep([a+V((0,0,w*.6)),a+V((0,.08,w)),pts[j+1]+V((0,0,w*1.56))],[w*.29,w*.33,.003],ice,1.45,5)
    x=pts[-1]
    for s in [-1,1]:
        m.face([pts[-5],x+V((s*.17,-.07,.06)),x+V((0,.62,0)),x],ice[1])

def tuck(f):
    return curve([(0,.45),(18,.1),(30,0),(46,.2),(57,1),(66,.96),(74,.37),(95,.54)],f)[0]

def joints(t,s,rear,f):
    def a(x,y,z):return V((s*x,y,z))
    d=.11*sin(t*.18+s)
    if rear:
        shoulder=a(.44,1.23,.01)
        elbow=a(.93,1.1+f*.66,-.73+d)
        joint=a(.97,1.98+f*.85,-1.28+.62*f)
        paw=a(.94,2.14+1.18*f,-1.72+.99*f)
    else:
        shoulder=a(.54,-.55,.15)
        elbow=a(1.24+.35*(1-f),-.49+.95*f,-.48+d+.32*f)
        joint=a(1.39+.54*(1-f),-1.66+2.37*f,-1.25+.31*f+d+s*.31*(1-f))
        paw=joint+a(.075,-.16+.45*f,-.23+.12*f)
    return shoulder,elbow,joint,paw

def leg(m,t,s,rear,f):
    if opt.sweep:
        return motion.leg(m,t,s,rear)
    def a(x,y,z):return V((s*x,y,z))
    shoulder,elbow,joint,paw=joints(t,s,rear,f)
    m.sweep([shoulder,mix(shoulder,elbow,.42),elbow],[.365,.405 if rear else .32,.235],snow,1.14,9,(0,1,0))
    m.sweep([elbow,mix(elbow,joint,.22),joint,paw],[.24,.265,.145,.185],ice,1,8)
    m.sweep([elbow,elbow+a(.11,.26,.11),elbow+a(.21,.67,.24)],[.165,.13,.004],ice,1,6)
    for j in range(4 if not rear else 3):
        r=j-1 if rear else j-1.5
        q=paw+a(r*.125,(-.10+.21*f),-.16)
        v=q+a(r*.085,(-.17+.4*f),-.15+.04*abs(r))
        m.sweep([paw+a(.049*r,0,0),q,v],[.086,.078,.054],ice,1,6)
        m.sweep([v,v+a(r*.023,-.065,-.125),v+a(.02*r,-.177,-.172)],[.066,.043,.002],ink,1,6)

# The smaller pair originates behind the ribs. Humerus, wrist and fan have
# separate delays; each cell is a curved patch between two wing fingers.
def wing(m,t,s,rear,fold):
    beat = [(0,58,.51),(5,67,.47),(13,-29,.07),(21,18,.03),
        (29,35,0),(38,25,.01),(47,7,.15),(55,-16,.68),(62,19,.53),
        (70,25,.09),(77,-12,.02),(86,4,.17),(95,38,.06)]
    if opt.sweep:
        beat=motion.beat
    t=t-(3.4 if rear else 0)+s*.46
    elev,k=curve(beat,t)
    delayed=curve(beat,t-3.5)[0]
    elev+=(6 if not rear else -19)+s*5*sin(t*.16)
    spread=.76 if rear else 1
    anchor=V((s*.4,1.04 if rear else -.21,.26 if rear else .48))
    def local(pt,lag=0):
        x,y,z=pt
        u=rad(elev+lag*.44*(delayed-elev))
        sweep=rad((17 if rear else 0)+k*46)
        # The outer wing folds back first, not by scaling the entire span.
        dx=x*cos(sweep)-y*sin(sweep)
        dy=x*sin(sweep)+y*cos(sweep)
        dx=mix(dx,.31*x,.5*k)
        return anchor+V((s*(dx*cos(u)-z*sin(u)),dy,dx*sin(u)+z*cos(u)))*spread
    def pos(x,y,z,lag=0):return local((x,y,z),lag)
    elbow=pos(1.68,.52,.06)
    wrist=pos(3.41,-.75,.52,.25)
    m.sweep([anchor,elbow,wrist],[.31,.225,.164],snow,1,8,(0,1,0))
    m.sweep([wrist,pos(3.72,-.98,.86),pos(4.12,-1.26,1.23)],[.195,.107,.002],ice,1,7,(0,1,0))
    # All coordinates in wing space. Finger roots converge toward the wrist.
    ends=[(7.93,1.34,-2.03),(6.22,2.32,-1.98),(4.96,2.79,-1.86),
          (3.62,3.02,-1.69),(2.37,2.76,-1.39),(.99,2.19,-.93),(.04,1.86,-.83)]
    ctrls=[(6.93,-.91,.95),(5.99,.32,.32),(5.17,.67,.02),(4.16,1.05,-.09),
           (3.08,1.29,-.23),(2.05,1.3,-.21),(.71,.8,-.14)]
    def rib(j,u):
        back=[wrist,wrist,wrist,wrist,wrist,elbow,anchor][j]
        return bez(back,local(ctrls[j],.59),local(ends[j],1),u)
    def panel(j,u,v):
        p=mix(rib(j,u),rib(j+1,u),v)
        return p+V((0,-.38*u**3,.11*u+.41*u**4))*sin(pi*v)*spread
    purples=['bda5e4','a288cd','8266ad','644b93','4c327c','392459','2a1947']
    for j in range(6):
        for u in range(9):
            for v in range(5):
                a,b=u/9,v/5
                c=purples[min(6,j+1+(u>=4)+(u>=7)-(v==0))]
                m.face([panel(j,a,b),panel(j,a+1/9,b),panel(j,a+1/9,b+.2),panel(j,a,b+.2)],c)
        ps=[rib(j,i/9) for i in range(10)]
        m.sweep(ps,[(.141 if not j else .043)*(1-i/10)*spread for i in range(10)],
                ice if not j else 'd0b9ec',1,6,(0,1,0))
        # Four-point inlays on either surface, in membrane coordinates.
        for i in range(5):
            u=.46+.085*i
            v=.41+.18*sin(i*1.3+j)
            p=panel(j,u,v)
            da=(panel(j,u+.03,v)-p).normalized()
            db=(panel(j,u,v+.04)-p).normalized()
            n=da.cross(db).normalized()
            size=(.114 if i==(j*2+1)%5 else .029)*spread
            for side in [-1,1]:
                m.star(p+n*.024*side,da*size*1.4,db*size,'fffbea')
    for j in range(3):
        a=.19+j*.166
        p=rib(0,a)
        m.sweep([p,p+V((.12*s,-.06,.12)),p+V((.46*s,-.11,.31))],[.103,.083,.002],ice,1,6,(0,1,0))

# Camera stays on the inside of the curve as the dragon passes it.
# frame, chest xyz, nose pitch, bank, heading, camera aim compensation xyz
path=[
(0,-5,13,-1,-34,4,18,0,0,1.1),
(9,-6.6,14,2,-28,1,24,0,0,.62),
(19,-7.1,16.6,5.1,-14,-6,23,0,0,.17),
(30,-6.1,17.6,6.84,-7,-7,36,0,0,.12),
(39,-4.5,17.3,7.48,0,-14,24,0,0,.12),
(48,-2,15,7.15,17,-5,-4,0,0,-.08),
(55,-.4,12.5,6.28,32,39,-8,0,0,0),
(62,1.3,8.5,4.48,33,129,5,0,0,0),
(68,2.68,4.91,2.75,22,232,15,.3,-1,-.34),
(72,4.1,1.4,2,17,312,24,.1,-.52,-.24),
(77,5.66,-3.8,.86,4,361,19,0,.15,.17),
(86,7.6,-13.2,1.9,-11,385,4,0,1,.24),
(95,7.55,-21.5,5,-19,370,-9,0,1,.5)]
def transform(t):
    if opt.sweep:
        return motion.transform(t)
    x,y,z,p,r,h,dx,dy,dz=curve(path,t)
    pos=V((x,y,z))
    q=Quaternion((0,0,1),rad(h)) @ Quaternion((1,0,0),rad(p)) @ Quaternion((0,1,0),rad(r))
    return pos,q,V((dx,dy,dz))

def animate():
    actors={}
    step=1 if opt.flyby else 2
    for f in range(0,end_frame+step,step):
        fold=tuck(f)
        def put(name,fn,*args):
            m=Mesh()
            fn(m,f,*args)
            if f==0:
                o=m.make(name,cast,root)
                o.shape_key_add(name='Basis')
                o.data.shape_keys.use_relative=False
                actors[name]=o
            o=actors[name]
            keys=o.data.shape_keys
            if f:
                k=o.shape_key_add(name=f'Pose {f:02d}',from_mix=False)
                k.interpolation='KEY_LINEAR'
                assert len(k.data)==len(m.v)
                k.data.foreach_set('co',[c for v in m.v for c in v])
            keys.eval_time=f*10/step
            keys.keyframe_insert('eval_time',frame=f)
        put('01 | Head + chest',torso,fold)
        put('02 | Tail',tail,fold)
        # Seen from the dragon with the snout along -Y, anatomical left is +X.
        sides = [(-1,'R'),(1,'L')] if opt.cross else [(-1,'L'),(1,'R')]
        for s,side in sides:
            for rear,label in [(False,'fore'),(True,'hind')]:
                put('03 | '+label+' leg.'+side,leg,s,rear,fold)
                put('04 | '+label+' wing.'+side,wing,s,rear,fold)
    if opt.low:
        motion.mount(camera)
    last=None
    for f in range(end_frame+1):
        p,q,aim=transform(f)
        root.location=p
        root.rotation_quaternion=q
        root.keyframe_insert('location',frame=f)
        root.keyframe_insert('rotation_quaternion',frame=f)
        if opt.low:
            continue
        if opt.flyby:
            motion.aim(camera,f)
            continue
        c=(p+aim).to_track_quat('-Z','Y') @ Quaternion((0,0,1),rad(curve([(0,5),(28,0),(54,-6),(73,9),(95,1)],f)[0]))
        if opt.cross:
            camera.location=motion.camera_position(f)
            camera.keyframe_insert('location',frame=f)
            c=(p+aim-camera.location).to_track_quat('-Z','Y')
        elif opt.sweep:
            c=(p+aim).to_track_quat('-Z','Y')
        if last and c.dot(last)<0:c.negate()
        last=c.copy()
        camera.rotation_quaternion=c
        camera.keyframe_insert('rotation_quaternion',frame=f)
        camera.data.lens=curve([(0,31),(23,35),(42,37),(56,28),(69,22),(76,23),(95,36)],f)[0]
        if opt.sweep:
            camera.data.lens=curve(motion.lens,f)[0]
        camera.data.keyframe_insert('lens',frame=f)
    marks = motion.marks if opt.sweep else [(0,'Lift'),(13,'Downbeat'),(29,'Crown'),(43,'Tip forward'),(55,'Fold'),(62,'Bank'),(71,'Pass'),(83,'Exit')]
    for f,name in marks:
        scene.timeline_markers.new(name,frame=f)

def ring(m,p,r,w,c,z=0,n=144,start=0,end=tau):
    for j in range(n):
        a,b=mix(start,end,j/n),mix(start,end,(j+1)/n)
        def v(angle,rad): return p+V((cos(angle)*rad,sin(angle)*rad,z))
        m.face([v(a,r),v(a,r-w),v(b,r-w),v(b,r)],c)

def scene_art():
    rng=random.Random(47)
    # Spherical cyclorama, fixed in world space: the camera really rotates past it.
    m=Mesh()
    def horizon(a,h,r=145):
        if opt.flyby and r>=99:
            r/=max(1,(1+h*h)**.5/1.45)
        return V((sin(a)*r,cos(a)*r,h*r))
    keys=[(-2,'0c0920'),(-.15,'22193a'),(0,'89628b'),(.21,'3b2c68'),(.53,'211848'),(.87,'130f37'),(1.7,'100b25'),(3,'161031')]
    if opt.flyby: keys.append((12,'17102e'))
    for (low,c0),(high,c1) in zip(keys,keys[1:]):
        for i in range(18):
            a,b=mix(low,high,i/18),mix(low,high,(i+1)/18)
            c=bytes(round(mix(x,y,i/18)) for x,y in zip(bytes.fromhex(c0),bytes.fromhex(c1))).hex()
            for j in range(48):
                u,v=tau*j/48,tau*(j+1)/48
                m.face([horizon(u,a),horizon(v,a),horizon(v,b),horizon(u,b)],c)
    m.make('Twilight',sky)
    m=Mesh()
    for i in range(1410):
        a=rng.uniform(-pi,pi)
        p=horizon(a,rng.uniform(-.15,1.27),99)
        sz=.036+.38*rng.random()**5
        m.star(p,V((cos(a),-sin(a),0))*sz,V((0,0,1))*sz*1.5,rng.choice(['fff5c5','d7c8ff','8c7cb3']))
    m.make('Stars',sky)
    # The solar disc is matte artwork on a plane perpendicular to its bearing.
    def solar_disc():
        m=Mesh()
        centre=V((0,0,0))
        for r,w,c,z in [(24,24,'352350',0),(21,21,'633966',.1),(19,19,'d7825a',.2),
                     (18.4,18.4,'fff7c9',.3),(17.45,17.45,'ffca76',.4),
                     (16.86,16.86,'211535',.5),(20.05,.15,'fdbf7f',.6),(22,.075,'f7b885',.6),
                     (25,.075,'80649a',.6),(29,.072,'755795',.6)]:
            ring(m,centre,r,w,c,z)
        for i in range(144):
            a=i*tau/144
            u=V((cos(a),sin(a),0))
            v=V((-sin(a),cos(a),0))
            p=18.32*u+V((0,0,.75))
            m.face([p-.13*v,p+.13*v,p+u*(.35+2*rng.random()+(i%12==0)*2)],'fff1a6')
            if i%12==0:m.star(u*25+V((0,0,.68)),u*.93,v*.55,'ffdf91')
        o=m.make('Sun | totality',sky)
        o.location=(-14,63,39) if opt.sweep else (-19,63,26)
        if opt.cross:
            o.location=(17,63,35) if opt.low else (26,63,33)
        if opt.flyby:
            o.location=(54,68,81)
        o.rotation_euler=(-o.location).to_track_quat('Z','Y').to_euler()
    solar_disc()
    m=Mesh()
    for k in range(3):
        for i in range(130):
            a=tau*i/130
            h=rng.uniform(.021,.122)-k*.054
            r=78-15*k
            m.face([horizon(a-.08,-.64,r),horizon(a-.075,h*.15,r),horizon(a-.045,h*.78,r),horizon(a,h,r),horizon(a+.02,h*.55,r),horizon(a+.05,h*.42,r),horizon(a+.1,-.64,r)],
                   ['644b7b','453560','2a214b'][k])
    m.make('Mountain layers',sky)
    m=Mesh()
    for j in range(172):
        a=rng.uniform(-pi,pi)
        r=rng.uniform(10,42)
        p=horizon(a,rng.uniform(-.54,.076),r)
        size=(.08+rng.random()**5*1.8)*r*.062
        top=[]
        for i in range(6):
            theta=i*pi/3
            top.append(p+V((cos(theta),sin(theta),rng.uniform(-.14,.14)))*size*rng.uniform(.75,1.2))
        m.face(top,'8873a5')
        for i in range(6):
            m.face([top[i-1],top[i],p+V((-.16,.18,-1.79))*size],['342951','211c38','1d1532','2d2047','44356c','473869'][i])
    m.make('Lifted basalt',sky)
    if opt.flyby:
        # Low horizon and dark foreground give the pivot a fixed point of reference.
        m=Mesh()
        for j in range(72):
            def pt(k,r):
                a=tau*k/72
                return V((sin(a)*r,cos(a)*r,-2.6))
            m.face([pt(j,0),pt(j,57),pt(j+1,57)],'221c37')
        for i in range(590):
            a=rng.uniform(-.95,2.45)
            r=rng.uniform(3,43)
            c=V((sin(a)*r,cos(a)*r,-2.57+rng.uniform(0,.025)))
            u=V((cos(a),-sin(a),0))*rng.uniform(.12,1.76)
            v=V((sin(a),cos(a),0))*rng.uniform(.04,.38)
            m.face([c-u,c+v,c+u,c-v],rng.choice(['352849','2d2341','4e3856','171629']))
        m.make('Dusk | fractured plain',sky)
    if opt.cross:
        # Broken terraces below the flight corridor give the overhead shot
        # parallax. Keep them dim so the far wing and the arm stay readable.
        m=Mesh()
        centre=V((-5,33,-8))
        depth=V((0,0,2))
        for i in range(4):
            r=6+i*5.4
            n=15+7*i
            for j in range(n):
                if rng.random()<.19: continue
                a=(j+i*.45)*tau/n
                b=a+tau/n*rng.uniform(.71,.99)
                z=rng.uniform(-1.4,.6)
                width=rng.uniform(2.9,4.8)
                ring(m,centre,r,width,rng.choice(['433862','392e57','382e55','302749']),z,5,a,b)
                for offset in [.22,.4,width-.23]:
                    ring(m,centre,r-offset,.048,'71628a',z+.02,5,a,b)
                for k in range(5):
                    u,v=mix(a,b,k/5),mix(a,b,(k+1)/5)
                    for radius in [r,r-width]:
                        p,q=[centre+V((radius*cos(t),radius*sin(t),z)) for t in (u,v)]
                        m.face([p,q,q-depth,p-depth],'201935')
        m.make('Broken terraces',sky)

scene_art()

# Star ribbons are swept in world coordinates. Keep them out of the H3 plates.
@lru_cache(maxsize=8192)
def light_curve(frame):
    pos,q,_=transform(frame)
    p=joints(frame,1,False,tuck(frame))[-1]+V((.04,-.29,-.39))
    return pos+q@p, q

def corona(m,f):
    p,q=light_curve(f)
    t=smooth((f-27)/14)
    fade=1-smooth((f-74)/15)
    amt=t*fade
    # The long arc grows tangent to the paw, then rolls around the local axis.
    def arc(time,u):
        x,r=light_curve(time)
        a=1.16*u*smooth((time-28)/17)
        return x+r@V((5.75*sin(a),-.38*sin(a*2),3.1*(1-cos(a))+2.25*sin(a)))
    # front star, with four distinct points
    for sz,c,d in [(.74,'f7a037',0),(.56,'fffce5',.018)]:
        loc=p-p.normalized()*d
        m.star(loc,q@V((amt*sz,0,0)),q@V((0,0,amt*sz*1.57)),c)
    for i in range(3):
        ps=[]
        for j in range(49):
            u=j/24-1
            a=arc(f,u)
            ps.append(a+q@V((.04*i,-.06*i,.23*i*(1+.44*sin(6*u+f*.13)))))
        m.sweep(ps,[max(.00001,(1-abs(j/24-1)**2)**.5*amt*[.109,.014,.009][i]) for j in range(49)],
            'fff1a9' if i==0 else 'ffbe51',1,7,(0,1,0))
    # Short luminous flares travel along the arc.
    for j in range(5):
        u=((f*.041+j*.2)%1)*2-1
        h=sin((u+1)*pi/2)*amt
        a=arc(f,u)
        m.star(a-a.normalized()*.15,q@V((h*.22,0,0)),q@V((0,0,h*.29)),'fffcde')
    # Retain only the last part of the trajectory. Use strips with different
    # lifetimes instead of duplicating a frozen copy of the wing.
    for i in range(11):
        u=[.99,.86,.81,.51,.4,.22,-.28,-.44,-.68,-.79,-.96][i]
        width=(.018 if i%3 else .068)*smooth((f-45)/10)*fade
        length=9+4*cos(i*3)
        for j in range(18):
            def v(k,s):
                a=k/18
                time=max(0,f-length*a)
                return arc(time,u+s*width*(1-a)**1.4)
            m.face([v(j,-1),v(j,1),v(j+1,1),v(j+1,-1)],['fffcd8','ffd58b','f8ae5b','e27348'][min(3,int(j/5))])
    # Star fragments scatter along the actual flight path.
    for j in range(98):
        u=sin(312.7*j)
        age=((f+j*17.62)%17)
        time=max(0,f-age)
        a=arc(time,u)
        drift=V((sin(j),cos(19*j),sin(24*j)))
        a+=drift*.068*age
        sz=amt*(1-age/17)*(.029+.089*(.5+.5*sin(j*7))**2)
        m.star(a,drift*sz,V((0,0,sz*2.2)),['ffcc76','fff8e2','feeab7'][j%3])

def add_trails():
    start,stop=(60,184) if opt.flyby else (27,89)
    for frame in range(start,min(stop+2,end_frame+1)):
        m=Mesh()
        corona(m,frame)
        if opt.trailing and 120<=frame<=183:
            body=Mesh()
            fold=tuck(frame)
            torso(body,frame,fold)
            tail(body,frame,fold)
            for side in (-1,1):
                for rear in (False,True):
                    wing(body,frame,side,rear,fold)
                    if side<0 or rear:
                        leg(body,frame,side,rear,fold)
            motion.trim_trails(m,frame,body)
        if frame==start:
            o=m.make('Orbit | claw to corona',fx)
            o.shape_key_add(name='Basis')
            o.data.shape_keys.use_relative=False
            keys=o.data.shape_keys
        else:
            k=o.shape_key_add(name=f'Trail {frame:02d}',from_mix=False)
            k.interpolation='KEY_LINEAR'
            k.data.foreach_set('co',[v for pt in m.v for v in pt])
        keys.eval_time=(frame-start)*10
        keys.keyframe_insert('eval_time',frame=frame)
    for f in sorted({0,start,start+1,stop-1,stop,end_frame}):
        if f>end_frame: continue
        o.hide_render=o.hide_viewport=(f<=start or f>=stop)
        o.keyframe_insert('hide_render',frame=f)
        o.keyframe_insert('hide_viewport',frame=f)

if opt.sweep:
    import runpy
    variant='LowPass' if opt.low else 'HookDive' if opt.hook else 'CrossSweep' if opt.cross else 'Sweep'
    if opt.flyby: variant='WristFlyby' if opt.wrist else 'Flyby'
    if opt.dorsal: variant='DorsalFlyby'
    if opt.palmdown: variant='PalmDownFlyby'
    if opt.trailing: variant='TrailingFlyby'
    if opt.cut: variant='LateFlyby'
    Sweep=runpy.run_path(str(Path(__file__).with_name('dragon_sweep.py')))[variant]
    motion=Sweep(curve,smooth,snow,ice,ink)
    corona=motion.light
if not opt.plain: add_trails()

animate()
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            area=a.spaces.active
            area.clip_end=500
            area.overlay.show_overlays=False
            area.region_3d.view_perspective='CAMERA'
            area.shading.type='SOLID'
            area.shading.light='FLAT'
            area.shading.color_type='MATERIAL'
            area.shading.show_specular_highlight=False
            area.shading.show_object_outline=False
# Leave a clean camera view in the saved project.
scene.frame_set(90 if opt.flyby else 38 if opt.sweep else 32)
for name, body in [
    ('Read me', 'Astra  /  Four wings     24 fps   F0-95\nSpace: play.  Numpad 0: camera.  Orbit the viewport to inspect.\n01: ten shape-key meshes. 02: flight transform and tracking camera.\n03: sky. 04: animated world-space star arc (hide for clean guides).\nAnimation is baked. Change the path or articulation in tools/execution/dragon-flight.py.\n')]:
    if opt.sweep:
        body=body.replace('star arc','stellar sweep').replace('dragon-flight.py','dragon_sweep.py')
    if opt.low:
        body=body.replace('tracking camera','fixed low camera')
    if opt.flyby:
        body=body.replace('F0-95',f'F0-{end_frame}').replace('tracking camera','low pivot camera')
    if opt.cut:
        body+='F125 hold, F126-129 release. Screen wipe and impact are composited after render.\n'
    bpy.data.texts.new(name).write(body)
if opt.save:
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'flight.blend'),compress=True)
if opt.frames:
    if ':' in opt.frames:
        a,b=map(int,opt.frames.split(':'))
        frames=range(a,b+1)
    else:
        frames=map(int,opt.frames.split(','))
    for f in frames:
        scene.frame_set(f)
        scene.render.filepath=str(out/f'{f:03}.png')
        bpy.ops.render.render(write_still=True)
