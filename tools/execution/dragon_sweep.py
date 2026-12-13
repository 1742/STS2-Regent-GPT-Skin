"""Motion variants for dragon-flight.py. 24 fps, F0–95 or F0–194 for Flyby."""
from math import sin, cos, radians as rad, pi
from functools import lru_cache
from mathutils import Vector as V, Quaternion as Q

Z = V((0,0,1))
X = V((1,0,0))
Y = V((0,1,0))

class Sweep:
    # Chest xyz, pitch, bank, heading, tracking offset. The body turns about
    # world Z. Keep a fixed camera horizon even when the character banks.
    path=[
        (0,-5,14,.28,-38,5,22,0,0,.32),
        (10,-6.4,15.6,2.7,-29,3,29,0,0,.3),
        (22,-6.6,16.6,6.5,-18,-3,14,.35,0,.06),
        (32,-5.6,16.8,8.6,-12,-5,7,.97,0,.74),
        (42,-3.4,16.4,9.1,-8,-4,-2,1.15,0,.97),
        (49,-1.6,15.1,8.4,6,-3,7,1.21,0,.48),
        (54,-.6,13.4,6.85,22,3,25,1.14,0,-.13),
        (58,.35,12.38,4.65,24,8,5,.67,0,-.57),
        (62,1.42,12.19,2.36,14,9,-54,.1,0,-.64),
        (67,2.32,12.09,1.38,4,4,-152,0,0,-.42),
        (72,3.07,11.35,1.03,2,-2,-256,0,0,-.3),
        (77,3.97,11.25,1.16,-3,-6,-351,0,0,-.26),
        (83,4.71,10.9,1.57,-7,-9,-417,0,0,-.23),
        (89,4.52,11.7,2.56,-11,-5,-439,0,0,-.11),
        (95,3.21,12.3,3.17,-14,-2,-441,0,0,-.28)]
    lens=[(0,28),(18,34),(32,32),(45,30),(57,26),(69,22),(77,22),(95,22)]
    marks=[(0,'Rise'),(14,'Downbeat'),(26,'Bend'),(38,'Hold'),(49,'Dive'),
           (59,'Level'),(66,'Turn'),(74,'Sweep'),(82,'Follow through'),(95,'Lift')]
    neck=[(0,.39,-.32,40),(18,1.05,.16,36),(31,1.05,-.39,32),
          (44,.77,-.38,28),(54,.08,-.33,7),(62,.38,-.64,9),(74,.45,-.61,17),
          (82,.47,-.35,16),(95,.96,.14,21)]
    beat=[(0,54,.44),(5,66,.48),(14,-24,.1),(22,20,.02),(29,45,.09),
          (38,31,.06),(46,14,.05),(55,26,.68),(62,34,.77),(71,24,.68),
          (78,30,.54),(84,7,.18),(89,-20,.08),(95,34,.14)]

    def __init__(self,curve,smooth,snow,ice,ink):
        self.curve,self.smooth=curve,smooth
        self.snow,self.ice,self.ink=snow,ice,ink

    @lru_cache(maxsize=4096)
    def transform(self,t):
        x,y,z,p,r,h,dx,dy,dz=self.curve(self.path,t)
        q=Q(Z,rad(h)) @ Q(X,rad(p)) @ Q(Y,rad(r))
        return V((x,y,z)),q,V((dx,dy,dz))

    def tail(self,m,t):
        # Follow the yaw with a delay increasing from pelvis to tip.
        pts=[V((0,1.49,.06))]
        _,now,_=self.transform(t)
        for i in range(1,29):
            u=i/28
            delay=self.transform(t-u*4.6)[1]
            swing=.32*sin(5*u-t*.084)+.21*sin(t*.12-3*u)
            pitch=-.61*sin(4.5*u)+.26*sin(t*.13-u*7)
            pitch*=1-.73*self.smooth((self.phase(t)-44)/15)
            v=V((sin(swing)*cos(pitch),cos(swing)*cos(pitch),sin(pitch)))
            pts.append(pts[-1]+(now.inverted() @ delay @ v)*.263)
        m.sweep(pts,[.39*(1-j/29)**1.21+.015 for j in range(29)],self.snow,.92,9)
        for i in range(3,28,2):
            a=pts[i]
            w=.34*(1-i/30)
            m.sweep([a+Z*w*.6,a+Z*w+.08*Y,pts[i+1]+Z*1.56*w],[w*.29,w*.33,.003],self.ice,1.45,5)
        d=(pts[-1]-pts[-2]).normalized()
        for s in [-1,1]:
            m.face([pts[-5],pts[-1]+s*.17*d.cross(Z),pts[-1]+d*.65,pts[-1]],self.ice[1])

    # Unit directions, not absolute joint coordinates. Every pose has the
    # same segment lengths, including the transition into the level turn.
    arm=[
        (0,.75,.13,-.81, .23,-.66,-.69),
        (12,.96,.15,-.6, .32,-.86,-.45),
        (21,.82,-.06,-.77, .52,-.98,-.29),
        (28,1.16,-.05,-.77, .26,-.99,.91),
        (35,1.17,-.15,-.72, -.26,-.88,1.13),
        (44,1.13,-.21,-.66, -.24,-.94,1.18),
        (51,.84,.08,-.58, .52,-.54,.86),
        (56,1,.08,-.35, .85,-.59,.49),
        (61,1,.06,-.28, .98,-.36,-.02),
        (73,1,.01,-.26, .97,-.38,-.09),
        (79,.97,-.1,-.39, .82,-.68,-.24),
        (86,.75,.24,-.7, .18,-.96,-.44),
        (95,.88,.28,-.82, .25,-.93,-.25)]
    def phase(self,t):
        return t

    def joints(self,t,s,rear):
        phase=self.phase(t)
        k=self.smooth((phase-43)/17)*(1-self.smooth((phase-78)/15))
        d=.115*sin(t*.18+s)
        if rear:
            start=V((s*.45,1.23,.01))
            u=V((s*.52,-.61+.85*k+d,-.84+.32*k))
            v=V((s*.32,1.21+.1*k,-.48+.42*k+d))
            w=V((-s*.19,-.13+1.09*k,-.78+.69*k))
            lengths=(1.21,1.37,.78)
        elif s<0:
            start=V((-.58,-.56,.16))
            u=V((-1.03+.62*k,.66+.25*k,-.79+.44*k+d))
            v=V((-.17,-.91+1.24*k,-.85+.55*k))
            w=V((-.06,-.28+.46*k,-.67))
            lengths=(1.67,1.78,.43)
        else:
            start=V((.58,-.56,.16))
            row=self.curve(self.arm,t)
            u,v=V(row[:3]),V(row[3:])
            w=v+V((.21,-.12,.04))
            lengths=(1.67,1.78,.43)
        elbow=start+u.normalized()*lengths[0]
        wrist=elbow+v.normalized()*lengths[1]
        return start,elbow,wrist,wrist+w.normalized()*lengths[2]

    inclination=[(0,26,-10),(26,33,-15),(37,51,-2),(48,54,-3),
                 (53,51,-4),(58,16,-8),(61,0,-10),(83,0,-17),(95,0,-17)]

    @lru_cache(maxsize=8192)
    def flare(self,t):
        p,q,_=self.transform(t)
        claw=p+q@self.joints(t,1,False)[-1]
        yaw=self.curve(self.path,t)[5]
        elev,az=self.curve(self.inclination,t)
        d=Q(Z,rad(yaw+az))@V((cos(rad(elev)),0,sin(rad(elev))))
        return claw,d

    articulated_paw=False

    def leg(self,m,t,s,rear):
        a,b,c,p=self.joints(t,s,rear)
        m.sweep([a,a.lerp(b,.32),a.lerp(b,.72),b],[.39,.396 if rear else .35,.25,.225],self.snow,1.12,10,(0,1,0))
        m.sweep([b,b.lerp(c,.28),b.lerp(c,.78),c,p],[.248,.27,.155,.14,.205],self.ice,1.03,10)
        m.sweep([b,b+V((s*.15,.23,.11)),b+V((s*.24,.71,.18))],[.18,.13,.005],self.ice,1,6,(0,1,0))
        if s>0 and not rear:
            q=self.transform(t)[1]
            axis=q.inverted()@self.flare(t)[1]
            phase=self.phase(t)
            grip=self.smooth((phase-20)/10)*(1-self.smooth((phase-82)/9))
            if self.articulated_paw:
                return self.paw_mesh(m,p,axis,grip,t,c)
            for i in range(4):
                off=(i-1.5)*.145
                u=V((off,-.16,-.13))
                base=p+u.lerp(axis*off+.24*Y,grip)
                knuckle=p+V((off*1.65,-.37,-.22)).lerp(axis*off+.19*X-.17*Y,grip)
                tip=p+V((off*1.91,-.49,-.39)).lerp(axis*off+.04*X-.29*Y,grip)
                m.sweep([p,base,knuckle,tip],[.115,.099,.085,.055],self.snow,1,6)
                m.sweep([tip,tip+V((-.09,-.04,-.05)),tip+V((-.17,.02,-.09))],[.073,.05,.002],self.ink,1,6)
        else:
            for i in range(3 if rear else 4):
                r=i-(1 if rear else 1.5)
                v=(p-c).normalized()
                j=p+v*.25+X*(r*.175)
                end=j+v*.155+X*(r*.077)-Z*.076
                m.sweep([p+X*(r*.065),j,end],[.113,.084,.053],self.ice,1,6)
                m.sweep([end,end+V((r*.013,-.09,-.13)),end+V((r*.025,-.212,-.15))],[.07,.044,.002],self.ink,1,6)

    def length(self,t):
        return self.curve([(0,.72),(41,.74),(55,.94),(59,1),(64,.82),(68,.87),(72,1),(94,.87)],t)[0]

    trail_height=.5
    max_back=float("inf")
    trail_start=float("-inf")

    def light(self,m,t):
        phase=self.phase(t)
        amount=self.smooth((phase-27)/8)*(1-self.smooth((phase-80)/9))
        p,d=self.flare(t)
        side=d.cross(Y).normalized()
        for size,color in [(.124,'ff9b36'),(.091,'ffdd70'),(.063,'fffef2')]:
            # Tapered filament with cores offset toward the camera.
            v=-p.normalized()*(.24-size*1.93)
            m.sweep([p+v+d*max(-self.max_back,a*self.length(t))*amount for a in [-1.58,-.88,-.25,.32,4.36,6.75,7.53]],
               [max(.0001,size*amount*b) for b in [.01,.72,.78,1.1,.83,.4,.005]],color,1,9,(0,1,0))
        for i in [-1,1]:
            pts=[]
            for j in range(25):
                a=j/24
                pts.append(p+d*max(-self.max_back,(a*8.8-1.3)*self.length(t))*amount+side*(i*.19+.065*sin(j*3+t*.72))*sin(pi*a)*amount)
            m.sweep(pts,[max(.0001,amount*.024*sin(pi*j/24)) for j in range(25)],'ffbf62',1,5,(0,1,0))
        m.star(p+d*(.43*amount)-.31*p.normalized(),d*amount*.21,side*amount*.26,'ffec9a')
        # Spark flecks sit close to the luminous line.
        for i in range(43):
            age=(i*1.85+t)%9
            r=amount*(1-age/9)*(.013+.035*sin(7*i)**2)
            a=p+d*max(-self.max_back,((i*1.62)%7.28-1.25)*self.length(t))*amount+side*(age*.066*sin(i*7))
            m.star(a,r*d,1.47*r*side,'fffbd8')
        # World-space afterimages follow the light rather than the camera.
        strength=self.smooth((phase-54)/10)*(1-self.smooth((phase-80)/10))
        strength*=self.smooth((t-self.trail_start)/2)
        for i in range(9):
            u=[.09,.22,.36,.39,.53,.65,.76,.88,.98][i]
            age=3.4+u*3.7
            for j in range(24):
                def sample(k,s):
                    f=k/24
                    a,v=self.flare(max(min(t,self.trail_start),t-f*age))
                    w=(.046 if i%3==1 else .019)*strength*(1-f)**1.4
                    return a+v*(u*6.62*self.length(t-f*age)+s*w*1.35)+Z*(s*w*self.trail_height)
                m.face([sample(j,-1),sample(j,1),sample(j+1,1),sample(j+1,-1)],
                       ['fff6b3','ffcf6d','ff9f48','de6261'][j//6])

class CrossSweep(Sweep):
    """v003. The dragon faces -Y, so the animated left forelimb starts at +X.
    Cross its paw to the opposite shoulder through the dive. Positive world yaw turns -Y toward +X.
    """
    # The crane clears the dragon as it rises, then drops with it.
    def camera_position(self,t):
        z=self.curve([(0,0),(14,.3),(22,4.5),(32,22.6),(39,28.9),(43,29.1),
                      (49,24.4),(55,13.3),(60,5.55),(66,.8),(71,0)],t)[0]
        return V((0,0,z))

    path=[
        (0,4.1,14,.28,-38,-5,-31,0,0,.32),
        (10,5.8,15.6,2.7,-29,-3,-37,0,0,.3),
        (22,6.7,17.6,7.6,-20,3,-46,-.45,0,.16),
        (32,6.6,18.4,11.5,-18,-5,-55,-2.28,0,-.86),
        (42,5.7,18.2,13.2,-14,-3,-59,-3.15,0,-1.37),
        (47,4.41,17.65,13.04,6,-8,-57,-2.15,0,-1.44),
        (51,2.29,16.45,11.96,38,9,-51,-.46,0,-1.11),
        (55,-.49,14.63,9.18,56,8,-39,1.55,0,-.44),
        (58,-2.06,13.03,5.95,53,5,-28,2.21,0,-.24),
        (60,-2.58,11.98,3.83,40,0,-17,2.25,0,-.3),
        (62,-2.64,11.14,2.37,21,-7,9,1.71,0,-.42),
        (65,-1.72,10.9,1.61,8,-8,64,.53,0,-.58),
        (70,.51,11.42,1.29,3,-4,173,.12,0,-.5),
        (75,2.53,11.76,1.17,1,2,277,0,0,-.33),
        (80,4.24,11.95,1.33,-3,5,373,0,0,-.27),
        (85,5.1,12.11,1.86,-7,7,429,0,0,-.18),
        (90,6.5,12.66,2.82,-12,5,454,0,0,-.2),
        (95,8.5,13.44,4.05,-14,2,470,0,0,-.16)]
    lens=[(0,28),(18,31),(34,37),(45,38),(55,29),(60,28),(66,24),(76,22),(95,31)]
    marks=[(0,'Rise'),(14,'Downbeat'),(26,'Draw in'),(38,'Opposite shoulder'),
           (47,'Tip'),(55,'Dive'),(60,'Near'),(62,'Turn left'),(65,'Level'),(74,'Sweep'),(82,'Follow through'),(95,'Lift')]
    neck=[(0,.39,-.32,40),(18,1.05,-.16,36),(31,1.65,-.66,1),
          (44,1.59,-.62,6),(53,.34,-.27,6),(58,.12,.08,2),(63,.36,.61,8),
          (74,.5,.68,12),(83,.52,.48,17),(95,1,.12,22)]
    arm=[*Sweep.arm[:3],
         (26,.46,-.65,-.72, -.14,-1,.25),
         (31,.08,-.88,-.88, -1.12,-.21,.98),
         (36,.035,-.9,-1.03, -1.19,.22,1.06),
         (45,.01,-.93,-1.08, -1.21,.21,1.07),
         (60,.01,-.93,-1.08, -1.21,.21,1.07),
         (62,.37,-.97,-.76, -.65,-.88,.87),
         (64,.87,-.56,-.45, .46,-.96,.28),
         (66,1,-.04,-.22, .98,-.32,-.07),
         (78,1,.01,-.26, .97,-.38,-.09),
         (83,.97,-.1,-.39, .82,-.68,-.24),
         (89,.75,.24,-.7, .18,-.96,-.44),
         (95,.88,.28,-.82, .25,-.93,-.25)]
    inclination=[(0,26,-10),(26,33,-15),(37,75,-124),(43,75,-116),(49,72,-106),
                 (55,64,-98),(60,73,-95),(61,74,-54),(62,52,-38),(65,0,-25),
                 (69,0,-10),(83,0,-17),(95,0,-17)]

    def length(self,t):
        # The reversed turn brings the arc closest to camera on the return.
        return self.curve([(0,.72),(41,.67),(55,.82),(60,.84),(68,1),(74,.79),(77,.81),(82,1),(94,.87)],t)[0]

class HookDive(CrossSweep):
    """v004. Traverse left at altitude, round the bend and accelerate into depth."""
    path=CrossSweep.path[:4]+[
        (38,6.05,18.31,13.24,-15,-4,-64,-3.34,0,-1.27),
        (42,4.55,18.21,13.72,-4,-3,-81,-2.68,0,-1.74),
        (46,1.22,18.08,13.65,5,7,-85,.46,0,-1.96),
        (49,-1.92,17.72,13.08,18,21,-69,3.28,0,-1.96),
        (51,-3.54,17.08,12.16,36,31,-45,4.68,0,-1.69),
        (53,-4.44,16.03,10.95,54,30,-20,4.62,0,-.85),
        (55,-4.57,15.05,9.35,68,21,2,3.87,0,-.18),
        (57,-4.29,14.17,7.01,63,12,13,2.50,0,-.18),
        (60,-3.04,11.98,3.83,37,0,17,1.12,0,-.12),
        (62,-2.52,11.14,2.37,21,-7,28,.84,0,-.42),
        (65,-1.72,10.9,1.61,8,-8,68,.53,0,-.58),
        *CrossSweep.path[12:]]
    lens=[(0,28),(18,31),(34,37),(44,37),(51,30),(54,28.5),(57,30.5),(60,32),(66,24),(76,22),(95,31)]
    marks=CrossSweep.marks[:4]+[(46,'Fly left'),(51,'Bank'),(55,'Dive'),*CrossSweep.marks[6:]]
    neck=CrossSweep.neck[:3]+[
        (40,1.61,-.62,6),(46,1.25,-.26,10),(50,.86,.47,9),
        (54,.61,.32,-4),(57,.83,.04,-21),(60,.57,.18,-20),*CrossSweep.neck[6:]]
    def camera_position(self,t):
        # Drop below the nose during the bend, ahead of the dragon.
        z=self.curve([(0,0),(14,.3),(22,4.5),(32,22.6),(39,28.9),(43,29.1),
                      (48,24.5),(52,14.7),(55,7.35),(58,3.23),(62,1.06),(71,0)],t)[0]
        return V((0,0,z))

class LowPass(HookDive):
    """v005. One fixed low wide shot. The whole arc and the push-in are in the flight path."""
    trail_height=1.15

    def mount(self, camera):
        camera.location=(0,0,0)
        camera.rotation_quaternion=Q(X,rad(107))
        camera.data.lens=19.5
        camera.name='Fixed low | 19.5 mm'

    # No tracking offsets. The dragon comes downstage and pivots in front of the lens.
    path=[(*pose,0,0,0) for pose in [
        (0,1.75,15.4,1.83,-38,-5,-31),
        (10,4.85,16.69,3.45,-29,-3,-37),
        (22,7.78,19.34,8.6,-20,3,-46),
        (32,8.06,21.18,12.04,-18,-5,-55),
        (38,6.67,21.53,13.04,-15,-4,-64),
        (42,4.17,21.27,13.5,-4,-3,-81),
        (46,-.87,20.83,13.38,5,7,-85),
        (49,-5.41,20.22,13.05,18,21,-69),
        (51,-7.43,19.5,12.39,36,31,-45),
        (53,-8.29,18.21,11.3,54,30,-20),
        (55,-7.73,16.44,9.76,68,21,11),
        (57,-5.8,13.54,7.52,56,12,24),
        (60,-2.35,9.32,4.18,34,0,24),
        (62,-1.07,8.32,2.94,19,-7,33),
        (65,-.37,8.17,2.28,8,-8,71),
        (70,.18,8.45,2.14,3,-4,173),
        (75,.62,8.74,2.05,1,2,277),
        (80,1.14,8.96,2.09,-3,5,373),
        (85,2.11,9.72,2.47,-7,7,429),
        (90,4.11,10.68,3.72,-12,5,454),
        (95,7.38,11.87,5.21,-14,2,470)]]
    marks=HookDive.marks[:7]+[(60,'Approach'),(62,'Turn left at lens'),*HookDive.marks[9:]]

class Flyby(CrossSweep):
    """v006. 24 fps. A low observer pans and tilts independently of the dragon."""
    marks=[(0,'Lift'),(24,'Downbeat'),(54,'Cross'),(64,'Ignition'),(84,'Hold'),
           (104,'Bank'),(117,'Dive'),(123,'Near'),(125,'Release'),(127,'Sweep'),
           (132,'Pass'),(137,'Turn'),(141,'Low arc'),(156,'Recede'),(182,'Fade')]
    path=[(*p,0,0,0) for p in [
        (0,-3.24,10.6,2.32,-16,3,62),(12,-2.84,10.4,2.54,-38,1,53),
        (24,-1.88,10.6,5.67,-50,-8,36),(36,-1.04,11,10.22,-49,-8,14),
        (48,.8,11.85,14.71,-37,-8,-7),(60,2.72,13.47,17.49,-24,4,-23),
        (72,4.65,15.8,18.42,-17,7,-37),(84,5.94,18.2,18.13,-9,12,-54),
        (96,5.7,19.1,17.6,-3,20,-68),(106,3.98,18.36,16.85,4,28,-78),
        (113,.8,16.7,15.22,18,36,-67),(117,-1.69,14.64,13.49,36,35,-48),
        (120,-2.95,12.09,11.38,56,27,-17),(123,-2.95,9.33,8.72,59,17,8),
        (125,-2.04,7.26,7.02,42,8,12),(127,-1,6.18,5.92,25,2,16),
        (130,1.03,5.92,5.13,18,-6,24),(132,2.78,5.32,4.41,11,-9,55),
        (135,5.15,4.44,3.54,5,-10,164),(138,6.04,3.41,2.69,2,-6,264),
        (141,8.86,3.96,2.45,1,-3,363),(145,10.45,4.3,2.05,0,2,451),
        (150,12.9,5.04,1.86,0,5,553),(156,16.67,6.23,1.83,1,5,655),
        (162,20.9,7.86,1.91,1,2,720),(168,24.86,9.9,2.12,-3,0,746),
        (177,28.21,12.45,2.17,0,0,754),(194,30.23,14.09,1.37,5,0,768)]]
    # Pan (right positive), tilt, constant focal length. No position tracking.
    framing=[(0,1,12),(12,-1,14),(24,-3,24),(38,0,42),(52,5,51),
             (64,9,48),(76,11,44),(88,10,39),(98,9,34),(108,6,31),
             (117,-3,33),(122,-10,32),(126,-10,28),(129,-6,28),
             (132,9,25),(136,31,20),(140,53,13),(144,66,8),
             (151,70,5),(165,69,3),(177,67,-2),(194,65,-5)]
    def aim(self,camera,t):
        pan,tilt=self.curve(self.framing,t)
        camera.name='Low pivot | 25 mm'
        camera.data.lens=25
        camera.rotation_quaternion=Q(Z,-rad(pan))@Q(X,rad(90+tilt))
        camera.keyframe_insert('rotation_quaternion',frame=t)

    beat=[(0,45,.26),(12,74,.31),(24,-24,.09),(38,47,.21),(51,8,.18),
          (63,57,.26),(74,-8,.11),(87,42,.1),(96,9,.1),(105,48,.09),
          (114,14,.07),(122,40,.67),(128,51,.85),(137,36,.78),
          (146,34,.75),(162,43,.7),(179,24,.28),(194,49,.43)]
    neck=[(0,.55,.32,12),(18,1.07,.01,22),(42,1.13,-.49,30),
          (65,1.28,.08,22),(93,1.14,.06,23),(111,.72,-.25,12),
          (118,.5,.46,1),(123,.58,.12,-9),(129,.5,.66,-5),
          (143,.47,.65,8),(165,.42,.47,11),(194,.81,.04,14)]
    arm=[(0,.7,-.08,-.8, .16,-.73,-.85),(29,.95,.11,-.73, .42,-.75,-.51),
         (47,.64,-.42,-.67, .05,-1,.11),(55,.32,-.82,-.8, -.76,-.52,.66),
         (63,-.69,-.87,-1.12, -1.26,-.41,.66),(103,-.69,-.87,-1.12, -1.26,-.41,.66),(118,-.55,-.85,-1.28, -1.26,-.33,.49),(123,-.48,-.86,-1.35, -1.26,-.32,.39),
         (125,-.65,-.85,-1.35, -1.15,-.39,.4),(127,-.24,-.76,-1.34, -1.14,-.45,.18),
         (130,-.13,-.84,-1.38, -1,-.46,-.08),(132,.16,-.86,-1.03, -.76,-.66,-.31),(135,.96,-.56,-.37, 1,-.56,-.08),(178,.96,-.38,-.32, 1,-.44,-.03),
         (187,.84,-.49,-.62, .42,-.87,-.39),(194,.75,.09,-.87, .22,-.76,-.49)]
    trail_height=1.4
    max_back=2.52

    def phase(self,t):
        return self.curve([(0,0),(48,20),(60,27),(65,35),(95,43),(121,54),
                           (127,64),(165,78),(178,80),(184,89),(194,95)],t)[0]
    def length(self,t):
        return self.curve([(0,1.35),(65,1.59),(87,1.21),(112,1.18),
                           (123,.88),(129,1.2),(137,1.15),(154,1.83),(166,2.36),(194,2.92)],t)[0]

    @lru_cache(maxsize=8192)
    def flare(self,t):
        pos,q,_=self.transform(t)
        paw=self.joints(t,1,False)[-1]
        # The raised line lies in a plane in front of the wing roots.
        angle=rad(self.curve([(0,37),(63,60),(80,59),(97,60),(107,59),
                              (118,55),(123,61),(125,74),(127,0)],t)[0])
        held=q@V((cos(angle),0,sin(angle)))
        yaw=self.curve(self.path,t)[5]
        elev,az=self.curve([(0,8,-35),(124,6,-18),(127,-13,-9),(130,-15,-10),
                            (132,-15,-42),(135,-7,-43),(138,-2,-27),(144,1,-27),(178,0,-33),(194,-5,-29)],t)
        sweep=Q(Z,rad(yaw+az))@V((cos(rad(elev)),0,sin(rad(elev))))
        return pos+q@paw,held.lerp(sweep,self.smooth((t-124.55)/2.01)).normalized()

    def light(self,m,t):
        super().light(m,t)
        p,d=self.flare(t)
        phase=self.phase(t)
        strength=self.smooth((phase-27)/8)*(1-self.smooth((phase-80)/9))
        reach=self.length(t)*strength
        back=3.8-2.35*self.smooth((t-124)/3)
        if t>130: back=min(back,self.max_back/self.length(t))
        side=d.cross(p).normalized()
        for i in [-2,-1,0,1,2]:
            pts=[]
            for j in range(49):
                f=j/48
                noise=sin(i*97+j*33.1+t*.96)+.53*sin(j*59.8-t*.84+i)
                offset=(.104*i+.073*noise)*sin(pi*f)*strength
                pts.append(p+d*((7.33+back)*f-back)*reach+side*offset)
            m.sweep(pts,[max(.001,(.095 if i==0 else .048 if abs(i)==1 else .024)*strength*sin(pi*j/48)**.54) for j in range(49)],
                    'fffde5' if i==0 else 'ffe398' if abs(i)==1 else 'ffa539',1,5,(0,1,0))

        # Persist the bright part of the sweep through the near-camera pass.
        # End the streaks in world space, including when the paw leaves frame.
        power=self.smooth((t-125)/7)*(1-self.smooth((t-157)/14))
        for i,r in enumerate((.04,.18,.29,.41,.51,.65,.78,.85,.94,.99)):
            duration=7.4+5.7*r
            pts=[]
            for j in range(41):
                u=j/40
                k=max(124.7,self.trail_start,t-u*duration)
                a,v=self.flare(k)
                offset=.061*sin(j*1.1+4*i+t*.29)+.043*sin(j*3.7+2*i-t*.38)
                pts.append(a+v*(r*7.4*self.length(k))+Z*offset)
            w=(.155 if i%3==0 else .063)*power
            for j in range(40):
                a,b=pts[j:j+2]
                def edge(n):
                    p=pts[n]
                    tangent=pts[min(40,n+1)]-pts[max(0,n-1)]
                    return p.cross(tangent).normalized()*(w*(1-n/40)**1.1)
                l,h=edge(j),edge(j+1)
                m.face([a-l,a+l,b+h,b-h],['fffde1','ffe49c','ffb849','e77a42'][j//10])

class WristFlyby(Flyby):
    """v007. The elbow clears the chest before the light turns across the frame."""
    articulated_paw=True
    arm=[r for r in Flyby.arm if r[0]<=118]+[
        (121,-.63,-.86,-1.26, -1.19,-.41,.38),
        (123,-.89,-.9,-1.15, -.97,-.66,.21),
        (124,-1,-.68,-1.24, -.78,-.89,.17),
        (125,-1.15,-.43,-1.23, -.29,-1,.01),
        (126,-1.17,-.19,-1.19, .16,-1,.12),
        (127,-1.12,-.14,-1.2, .31,-1,.06),
        (129,-.94,-.18,-1.22, .33,-1,-.01),
        (131,-.66,-.42,-1.31, .43,-1,-.19),
        (133,.31,-.81,-.92, .91,-.78,-.24),
        *[r for r in Flyby.arm if r[0]>=135]]

    @lru_cache(maxsize=8192)
    def flare(self,t):
        p,d=super().flare(t)
        if 123<t<128:
            # Turn the palm as the elbow drops, keeping the same end forward.
            q=self.transform(t)[1]
            a,b=self.curve([(123,61,0),(124,56,-12),(125,39,-29),
                            (126,17,-23),(127,-6,-14),(128,-10,-12)],t)
            target=q @ V((cos(rad(a))*cos(rad(b)),cos(rad(a))*sin(rad(b)),sin(rad(a))))
            d=d.lerp(target,self.smooth(min(t-123,128-t))).normalized()
        return p,d

    def paw_mesh(self,m,p,axis,grip,t,wrist):
        # The four finger roots retain their order along the luminous shaft.
        # Rotate the complete curl, including the tips, in the same local frame.
        up=axis.cross(Y).normalized()
        back=up.cross(axis).normalized()
        for i in range(4):
            off=(i-1.5)*.15
            center=axis*off
            def finger(open_pose,u,v):
                return p+V(open_pose).lerp(center+up*u+back*v,grip)
            base=finger((off,-.16,-.13),.105,.23)
            knuckle=finger((off*1.65,-.37,-.22),.265,.03)
            tip=finger((off*1.91,-.49,-.39),.204,-.22)
            end=finger((off*1.91-.09,-.53,-.44),.055,-.29)
            hook=finger((off*1.91-.17,-.47,-.48),-.084,-.21)
            m.sweep([p,base,knuckle,tip],[.115,.101,.09,.069],self.snow,1,7)
            m.sweep([tip,end,hook],[.075,.05,.002],self.ink,1,7)

class DorsalFlyby(WristFlyby):
    """v008. Keep the left paw's dorsal scales on the outside of the curled fingers."""
    # Twist is relative to the chest, never billboarded to the camera.
    roll=[(0,8),(56,22),(74,31),(108,30),(117,18),(122,12),(124,17),
          (126,35),(130,49),(136,61),(167,62),(181,40),(194,8)]

    def paw_back(self,axis,t):
        # Project the dragon's ventral/front quarter onto the plane of the curl.
        # The forearm and light become parallel late in the turn, so use the
        # chest axis for the reference frame to avoid a sign change there.
        tangent=axis.cross(Y).normalized()
        normal=axis.cross(tangent).normalized()
        tilt=rad(self.curve(self.roll,t)[0])
        return normal*cos(tilt)-tangent*sin(tilt)

    def paw_mesh(self,m,p,axis,grip,t,wrist):
        dorsal=self.paw_back(axis,t)
        forward=dorsal.cross(axis)
        def point(x,u,v):
            return p+axis*x+forward*u+dorsal*v
        def pose(open_offset,x,u,v):
            return (p+V(open_offset)).lerp(point(x,u,v),grip)

        # A tapered bridge from the wrist to the metacarpals. The two central
        # facets give the hand a continuous back even when seen in profile.
        heel=pose((0,0,0),0,-.19,.18)
        ridge=pose((0,-.09,-.04),0,.025,.253)
        m.sweep([wrist,wrist.lerp(heel,.55),heel,ridge],
                [.157,.183,.24,.292],self.snow,[1,.88,.63,.41],10,axis)
        for i in range(4):
            off=(i-1.5)*.158
            arc=abs(i-1.5)
            base=pose((off,-.16,-.13),off*.88,-.146,.239-.025*arc)
            knuckle=pose((off*1.65,-.37,-.22),off,.107,.269-.023*arc)
            joint=pose((off*1.81,-.45,-.33),off,.26-.021*arc,.135)
            tip=pose((off*1.91,-.49,-.39),off,.28-.018*arc,-.074)
            end=pose((off*1.91-.09,-.53,-.44),off,.171,-.23)
            hook=pose((off*1.91-.17,-.47,-.48),off,-.023,-.24)
            m.sweep([heel,base,knuckle,joint,tip],[.105,.095,.101,.083,.063],self.ice,1,7,axis)
            m.sweep([tip,end,hook],[.069,.045,.003],self.ink,1,7,axis)
        # Opposed digit on the thumb side. Its tip curls behind the palm.
        thumb=[pose((.11,-.03,-.04),.17,-.16,.12),
               pose((.31,-.09,-.18),.342,-.155,.041),
               pose((.39,-.2,-.26),.373,-.078,-.133)]
        m.sweep(thumb,[.103,.112,.071],self.snow,1,8,forward)
        m.sweep([thumb[-1],pose((.38,-.28,-.36),.316,.075,-.239),
                 pose((.31,-.3,-.4),.226,.107,-.211)],[.076,.045,.003],self.ink,1,7,forward)


class PalmDownFlyby(DorsalFlyby):
    """v009. Keep the dive, then roll the palm toward the ground during the turn."""
    # Spread the twist across the elbow drop. A single smoothstep compresses
    # most of the wrist motion into the same two frames as the shoulder turn.
    roll=[r for r in DorsalFlyby.roll if r[0]<=122]+[
        (123,14),(124,-3),(125,-28),(126,-53),(127,-76),(128,-99),(129,-108)]

    def paw_back(self,axis,t):
        if t<=128:
            return super().paw_back(axis,t)
        # Project world up into the plane of the hand, independent of body bank.
        up=self.transform(t)[1].inverted()@Z
        raised=(up-axis*up.dot(axis)).normalized()
        if t>=129:
            return raised
        return super().paw_back(axis,t).slerp(raised,self.smooth(t-128))


class TrailingFlyby(PalmDownFlyby):
    """v010. Turn under the wing in the dive, then open into the near pass."""
    arm=[r for r in WristFlyby.arm if r[0]<103]+[
        (103,-.69,-.87,-1.12,-1.26,-.41,.66),
        (109,-.94,-.79,-1.03,-1.24,-.44,.47),
        (114,-1.24,-.82,-.88,-1.26,-.37,.06),
        (119,-1.55,-.64,-.77,-1.21,-.17,-.26),
        (122,-1.38,-.79,-1.1,-1.17,-.28,-.37),
        (124,-1.17,-.70,-1.2,-.92,-.65,-.52),
        (125,-1.15,-.43,-1.23,-.222,-1,-.45),
        (126,-1.17,-.19,-1.19,.36,-1,-.14),
        *[r for r in WristFlyby.arm if r[0]>=127]]
    beat=[r for r in Flyby.beat if r[0]<105]+[
        (105,39,.15),(110,46,.52),(114,63,.85),(117,65,.91),
        (122,41,.68),*[r for r in Flyby.beat if r[0]>=128]]
    arc=[(106,.52,0,.85),(110,.4,.12,.9),(113,.18,.37,.91),
         (115,-.07,.61,.79),(117,-.08,.87,.44),(119,-.07,.99,.085),
         (121,-.06,.99,-.05),(123,-.045,.98,-.032),(124,.37,.93,-.025),(125,.80,.60,.050),(126,.993,.10,-.062),(127,.96,-.24,-.10)]
    @lru_cache(maxsize=8192)
    def flare(self,t):
        p,d=super().flare(t)
        if 106<t<127:
            q=self.transform(t)[1]
            d=q@V(self.curve(self.arc,t)).normalized()
        return p,d

    def paw_back(self,axis,t):
        if t<=106:
            return super().paw_back(axis,t)
        up=self.transform(t)[1].inverted()@Z
        raised=(up-axis*up.dot(axis)).normalized()
        if t>=116:
            return raised
        return super().paw_back(axis,t).slerp(raised,self.smooth((t-106)/10))

    def trim_trails(self,m,t,body):
        """End each ribbon before the first contact with the animated silhouette."""
        from mathutils.bvhtree import BVHTree
        pos,q,_=self.transform(t)
        inv=q.inverted()
        # Sweep.light emits 9 short strips, Flyby.light adds 5 filaments and
        # 10 long strips. Each trail panel has four unshared vertices.
        long_start=len(m.v)-10*40*4
        short_start=long_start-5*49*5-9*24*4
        strips=[(short_start+i*96,24) for i in range(9)]
        strips.extend((long_start+i*160,40) for i in range(10))
        faces=[tuple(range(j,j+4)) for start,n in strips for j in range(start,start+n*4,4)]
        trails=BVHTree.FromPolygons([inv@(v-pos) for v in m.v],faces)
        model=BVHTree.FromPolygons(body.v,body.f)
        hits={faces[i][0] for i,_ in trails.overlap(model)}
        for start,n in strips:
            stop=next((j for j in range(n) if start+4*j in hits),None)
            if stop is None:
                continue
            # Taper the last few panels. Collapse unused quads to a point so
            # the baked shape keys have the same vertex count at every frame.
            stop=max(0,stop-1)
            for j in range(max(0,stop-4),stop):
                k=start+j*4
                for a,b,w in [(k,k+1,stop-j),(k+2,k+3,stop-j-1)]:
                    mid=(m.v[a]+m.v[b])*.5
                    for idx in (a,b):
                        m.v[idx]=mid.lerp(m.v[idx],self.smooth(w/4))
            k=start+4*stop
            point=(m.v[k]+m.v[k+1])*.5
            m.v[k:start+4*n]=[point]*(4*(n-stop))


class LateFlyby(TrailingFlyby):
    """v011. Hold the rearward pose until the low camera fills with the dragon."""
    trail_start=125
    marks=[r for r in Flyby.marks if r[0]<123]+[(125,'Near'),(126,'Release'),(127,'Sweep'),(129,'Cut')]
    arm=[r for r in TrailingFlyby.arm if r[0]<=122]+[
        (124,-1.29,-.72,-1.12,-1.14,-.36,-.41),
        (125,-1.22,-.62,-1.18,-1.07,-.495,-.41),
        (126,-1.15,-.43,-1.23,-.222,-1,-.45),
        (127,-1.17,-.19,-1.19,.36,-1,-.14),
        *[r for r in TrailingFlyby.arm if r[0]>=129]]
    late_arc=[(123,-.045,.98,-.032),(124,-.055,.98,-.03),
              (125,-.033,.99,.06),(126,.698,.717,-.053),
              (127,.996,.084,-.073),(128,.95,-.22,-.21)]
    @lru_cache(maxsize=8192)
    def flare(self,t):
        p,d=super().flare(t)
        if 123<t<128:
            d=self.transform(t)[1]@V(self.curve(self.late_arc,t)).normalized()
        return p,d
