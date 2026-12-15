"""Presentation rig. The sword does not scale. Clip each vertex to the far plane
of the moving window. Actor and point are separate until the fingers close.
"""
import puppet as p
from puppet import *

def pose(take,t):
    mat=p.pose(take,t)
    m=take['meet']
    if t<m:
        origin=p.pose(take,m)['Shard'][1]
        mat['Shard']=('Grip.R',origin,1.464)
    return mat

def opening(take,t,ps):
    d,r,vis=sample(take['gate'],t)
    x=ps['Shard'][1]
    # Entrance stays in one position as the pommel protrudes. The rift can
    # sweep outward while the arm draws away.
    if t<=take['meet']:
        origin=point(x,0,0,sample(take['gate'],take['meet'])[0])
    else:
        origin=point(x,0,0,d)
    q=x.to_3x3()
    return origin,q,r,vis

def stream(m,take,t,ps):
    p.flowing(m,take,t,ps)
    z,scale,vis=sample(take['gate'],t)
    space_,rot,_,_=opening(take,t,ps)
    offset=max(0.,(sample(take['gate'],take['meet'])[0]-z)) if t<take['meet'] else 0.
    # Three nested eye-shaped cuts have identical topology on every frame.
    w,h,ang=take.get('iris',(.439,.178,-23))
    o=rot@spin(ang,X)
    for d,sh,col in [(1.04,0,'rim'),(1.012,.003,'edge'),(1.012,-.003,'edge'),(1,.006,'null'),(1,-.006,'null')]:
        vs=[]
        for i in range(48):
            u=2*pi*i/48
            v=cos(u)
            vs.append(m.vert(space_+o@V((w*v*scale*d,h*sin(u)**3*scale*d,sh*scale))))
        m.face(vs,col)
    mo=p.parts('Shard')
    base=len(m.v)
    for v in mo.v:
        if v.z>z:
            amount=max(0.,1.-(v.z-z)*28.)
            v=V((v.x*amount,v.y*amount,z))
        m.vert(ps['Shard'][1]@V((v.x*vis,v.y*vis,v.z+offset)))
    for f,col in zip(mo.f,mo.m):
        m.face([i+base for i in f],col)
    # Loose hand has a different attitude from the final closed hand.
    v=ps['Grip.R'][1].translation
    r=ps['Grip.R'][1].to_3x3()
    blend=min(1,max(0,1-(take['meet']-t)/6))**2
    before=ps['Lower.R'][1].to_3x3()
    m.ball(v,(.041,.028+.016*blend,.048),'skin',r,n=10)
    def finger(a,b):return v+(before@V(a)).lerp(r@V(b),blend)
    for j in range(4):
        d=(j-1.5)*.021
        m.tube([finger((d,-.002,.027),(.01,-.022,d)),finger((d*1.21,-.008,.072),(.041,-.027,d)),
                finger((d*1.61,.004,.127-abs(d)),(.036,.021,d))],[.013,.011,.009],'skin',7)
    m.tube([finger((-.021,.014,.013),(-.013,-.018,.028)),finger((-.049,.016,.038),(-.021,-.048,.036)),
            finger((-.074,.01,.056),(.018,-.049,.019))],[.019,.015,.012],'skin',7)
    return m
