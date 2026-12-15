"""The hand that brushes the skirt in breath. Positions on the 1920 source cel.
F234-245. The near strand travels in front. The wind catches the cuff and then
the long fingers lose contact with the hem. Independent of the sword-side pass.
"""
from cinema import cv,np
from functools import lru_cache

# Corner on the knuckle side of the wrist / curl / sweep / cloth height curve.
# On twos, registered to the forearm rather than the outline of the fingers.
CUES={
    10: (704.,502.,8., 3.4, (560.,552.,550.,555.)),
    12: (717.,495.,5., 1.7, (544.,534.,538.,548.)),
    14: (729.,491.,.8,-2.6, (510.,509.,523.,558.)),
    16: (736.,491.,2.,-1.4, (516.,521.,544.,570.)),
    18: (747.,490.,.3,-.6, (522.,534.,554.,581.)),
    20: (747.7,489.9,0.,0., (526.,541.,561.,588.))
}
K=7
ORIGIN=np.array([607.,467.])
SIZE=(187,104)

def sweep(p,q,r):
    u=np.linspace(0.,1.,12)[:,None]
    return (1.-u)**2*p+2*(1.-u)*u*q+u*u*r

def silhouette(t,version):
    x,y,curl,sway,hem=CUES[t]
    # A second direction lifts the index from the fabric a beat before the thumb.
    lift={10:0.,12:2.,14:6.,16:4.1,18:1.5,20:0.}[t] if version==134 else 0.
    def mark(a,b):
        if version>=137:
            # The thumb clears the skirt before the other phalanges.
            # Keep the brush entering/exiting the white area on the same tangent.
            thumb=np.clip((a+47.)/5.,0.,1.)*np.clip((b-20.)/13.,0.,1.)
            tip=np.clip((b-10.)/24.,0.,1.)
            a+=tip*{10:0.,12:9.4,14:2.65,16:3.12,18:1.3,20:0.}[t]
            a+=thumb*{10:0.,12:2.6,14:4.8,16:2.8,18:.18,20:0.}[t]
            b-=tip*{10:0.,12:1.5,14:1.52,16:1.07,18:0.,20:0.}[t]
            b-=thumb*1.7
        bend=np.clip((-a-9.)/53.,0.,1.)
        return np.array([x+a+bend*sway,y+b+(curl-lift)*bend**2])
    # One relaxed hand, back visible. The forefinger leads on the way out.
    wrist=mark(-.5,.4)
    edge=mark(8.,11.85)
    cap=mark(-45.,15.)
    joint=mark(-59.,22.25)
    pts=[*sweep(wrist,mark(-14.,8.),cap),*sweep(cap,mark(-54.,18.),joint)]
    joints=[joint,mark(-62.3,30.4),mark(-60.6,33.47),mark(-57.3,33.44),mark(-47.,30.1)]
    tips=[mark(-78.3,38.4),mark(-74.,46.1),mark(-68.,50.6),mark(-61.9,48.2)]
    if version==134:
        tips[0]+=np.array([1.8,-3.2])
        tips[1]+=np.array([-.1,-.22])
        tips[2]+=np.array([1.2,1.4])
        tips[3]+=np.array([3.6,-.4])
    for j,p in enumerate(tips):
        mid=(p+joints[j])*.5
        v=np.array([-.69,-.76]) if j<2 else np.array([-.85,-.55])
        bulb=[.94,1.19,1.36,1.5][j]
        pts+=list(sweep(joints[j],mid-([.0,-.9],[.5,.9],[1.,.76],[1.85,1.25])[j],p+v*bulb))
        pts+=list(sweep(p+v*bulb,p+np.array([-.93,1.68]),p-v*bulb))
        pts+=list(sweep(p-v*bulb,(p+joints[j+1])*.5+[1.24,1.33],joints[j+1]))
    pts+=list(sweep(joints[-1],mark(-42.,28.),mark(-29.,29.)))
    thumb=mark(-42.6,48.8)
    pts+=list(sweep(mark(-29.,29.),mark(-36.6,37.5),thumb))
    pts+=list(sweep(thumb,thumb+np.array([.8,1.78]),thumb+np.array([3.22,-.42])))
    pts+=list(sweep(thumb+[3.22,-.42],mark(-31.,39.6),mark(-16.9,34.12)))
    pts+=list(sweep(mark(-16.9,34.12),mark(-11.,32.5),mark(-5.5,23.8)))
    pts+=list(sweep(mark(-5.5,23.8),mark(2.,15.),edge))
    pts+=list(sweep(edge,mark(4.,5.),wrist))
    if version>=135:
        # Two softer brush studies. The index and middle finger move together.
        def brush(points):
            return [z for k in range(0,len(points)-2,2)
                    for z in sweep(*(mark(*l) for l in points[k:k+3]))]
        # Local tips fold slightly up when the skirt presses into the palm.
        up={10:0.,12:2.5,14:6.9,16:3.5,18:1.,20:0.}[t]
        pts=brush([(-.1,.01),(-12.,9.),(-42.,14.4),(-52.,17.4),(-60.,23.),
                   (-68.,30.-up*.53),(-76.,36.-up*.5),
                   (-79.,39.-up*.5),(-74.,38.-up*.5),
                   (-69.,37.-up*.48),(-63.,33.-up*.39),
                   (-70.,41.-up*.62),(-73.,46.-up),
                   (-75.,50.7-up),(-70.,48.-up),
                   (-65.,45.5-up),(-60.,39.4-up*.51),
                   (-62.,43.9-up*.52),(-63.3,47.-up),
                   (-64.,51.-up),(-60.,49.-up),
                   (-55.,45.5-up),(-52.9,40.2-up*.64),
                   (-48.,31.6-up*.46),(-42.,30.-up*.37),
                   (-39.,29.-up*.36),(-32.,29.-up*.35),
                   (-30.,29.-up*.35),(-32.,32.3-up*.39),
                   (-39.,40.3-up*.36),(-42.,45.-up*.27),
                   (-44.,50.-up*.27),(-39.,48.-up*.27),
                   (-34.3,42.-up*.25),(-23.,37.-up*.21),
                   (-11.5,33.),(-7.5,26.),
                   (-3.,18.),(8.5,12.5),(5.,5.),(-.1,.01)])
    return np.array(pts),mark

@lru_cache(None)
def cel(t,version):
    pts,m=silhouette(t,version)
    width,height=SIZE
    shape=np.zeros((height*K,width*K),'uint8')
    def local(a):return np.rint((np.asarray(a)-ORIGIN)*K-.5).astype('int32')
    def paint(dye,points,tone):
        cv.fillPoly(dye,[local(points)],tone)
    paint(shape,pts,255)
    img=np.empty((height*K,width*K,4),'uint8')
    img[:]=(252,224,216,255)
    # A slender, three-valued turn. It becomes visible only at contact.
    paint(img,[m(-86,36),m(-47.,27.6),m(-28,25.8),m(-15,20),m(2.6,7.8),m(11.,10.1),
        m(10.,61),m(-85.,59)],(245,191,186,255))
    paint(img,[m(-18,11),m(-5.4,2.),m(0.,-5.),m(11.,11),m(-3,20)],(239,180,185,255))
    cv.polylines(img,[local(pts)],True,(145,82,112,255),int(K*(1.24 if version==134 else .94)))
    cv.polylines(img,[local(pts[1:24])],False,(255,239,216,255),int(K*1.14))
    if version>=135:
        img[:]=(255,232,217,255) if version==135 else (255,236,222,255)
        paint(img,[m(-86.,37.),m(-53.,28.6),m(-37.,26.4),m(-4.,17.),
                   m(8.,9.),m(18.,68),m(-85,66.)],
            (247,207,200,255) if version==135 else (247,214,207,255))
        paint(img,[m(-10.,5.),m(1.,-4.),m(11.,10.6),m(3.,16.3)],(244,206,201,255))
        ink=(182,116,140,255) if version==135 else (209,153,161,255)
        if version>=137:
            ink=(195,133,149,255) if version==137 else (212,156,160,255)
            img[:]=(255,229,213,255)
            paint(img,[m(-82.,32),m(-42.,26.),m(-4.,18.5),m(6.,13.6),m(21,62),m(-87.,64)],
                (251,207,189,255))
        cv.polylines(img,[local(pts)],True,ink,int(K*(1.41 if version==135 else 1.03)))
        cv.polylines(img,[local(pts[3:39])],False,(255,243,228,255),int(K*1.52))
        cv.polylines(img,[local(sweep(m(-67.,44.),m(-62.,39.4),m(-59.,34.)))],False,ink,int(K*.6))
    img[shape==0]=0
    return cv.resize(img,(width*3,height*3),interpolation=cv.INTER_AREA)

def hand(studio,actor,cam,n,rev):
    t=n//2*2
    x,y,curl,sway,hem=CUES[t]
    power={10:.62,12:1.,14:1.,16:1.,18:.94,20:.45}[t]
    if rev>=135:power={10:0.,12:.93,14:1.,16:.94,18:.45,20:0.}[t]
    if rev>=137:power={10:0.,12:.83,14:1.,16:.87,18:.28,20:0.}[t]
    if power==0.:return actor
    return studio.draw('flutter.frag','trailing',
        dict(negative=actor,cover=studio.update('free_wrist',cel(t,rev))),
        dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],wrist=(x,y),
             tick=t,rev=rev,size=SIZE,origin=ORIGIN,cloth=hem,gain=power),'f2')
