"""Register the first reflected flash on the crystal. Project the hanging boots into the lake."""
from math import atan2,sin,cos,tau,exp
from cinema import smooth as S,lin
from climax import tracking
from night import optic,phys

# The printed edge joins the tip of the third crystal. The first light runs back along the blade.
TIPS=[(13,908,19,652,126),(14,895,20,654,126),(15,889,18,654,127),
    (16,883,18,656,123),(17,879,18,649,122),(18,875,18,650,121),(19,875,18,650,120),
    (20,875,17,651,119),(21,873,18,650,119),(22,872,18,651,118),(23,871,18,647,118),
    (24,871,18,647,119),(25,799,72,654,141),(26,798,72,652,140),(27,805,82,652,154),
    (28,805,82,652,156),(29,811,92,654,164),
    (53,809,94,655,164),(54,831,128,657,192),(55,831,128,657,193),(56,853,176,666,218),
    (57,851,176,669,218),(58,863,235,664,239),(59,863,235,665,242),(60,859,307,660,262),
    (61,857,307,660,267),(62,841,368,648,286),(63,837,366,640,282),(64,823,414,621,292),
    (65,825,414,619,291),(66,793,464,613,306),(70,795,464,614,306),(79,793,461,612,301),
    (88,795,460,620,304),(103,795,458,620,299)]

SECOND={
    'lee':[(903,17,714,109),(889,16,707,104),(882,16,705,101),(877,16,702,99),(877,17,702,99),
           (874,18,701,99),(874,18,701,99),(873,16,701,98),(872,18,701,98),(871,18,701,98),
           (871,17,701,98),(871,17,701,98)],
    'apogee':[(937,16,723,115),(899,20,716,106),(891,18,710,102),(883,18,708,100),(878,20,706,99),
              (877,18,705,99),(876,18,705,98),(875,18,704,98),(873,18,703,98),(872,18,702,98),
              (871,18,701,98),(871,18,701,98)]
}

def pin(f,camera,trial=0):
    if f>=53 and trial>=116:
        from hold import knots,edge
        n=f-48
        _,_,p,x=knots(n,trial+5)
        return tracking(camera,edge(n,trial+5)),tracking(camera,p+(23.64+1.18*S(4.,18.,n))*x[0])
    if 18<=f<=24 and trial>=40:
        x,y,gx,gy=[(876,18,705,98),(875,18,704,98),(874,18,704,98),(872,18,702,98),
                   (871,18,701,98),(871,18,701,98),(871,18,701,98)][f-18]
    elif 13<=f<=24 and trial>=38:
        x,y,gx,gy=SECOND['lee' if trial==38 else 'apogee'][f-13]
    else:x,y,gx,gy=(lin(f,[(row[0],row[i]) for row in TIPS]) for i in range(1,5))
    return tracking(camera,(x,y)),tracking(camera,(gx,gy))

def register(f,t,cam,attrs,take):
    if f<14 or f>=30:return
    scene=optic(t,.865)
    scene.update(attrs)
    tip,_=pin(f,cam,take)
    turn=scene['turn']
    slope=scene['slope']
    u,v=(tip[0]-.5)*16./9.,tip[1]-.5
    x=(u*cos(turn)+v*sin(turn))/scene['zoom']+(scene['shift'][0]-scene['fracture'][0]+.5)*16./9.
    y=(v*cos(turn)-u*sin(turn))/scene['zoom']+scene['shift'][1]-scene['fracture'][1]+.5
    rx,dy=x*cos(slope)-y*sin(slope),x*sin(slope)+y*cos(slope)
    flex=S(8.,69.,t)
    for _ in range(3):
        center=phys(t)['opening']*(.105-.073*rx)+flex*(.053-.048*rx+.008*cos(2.*rx+.3))
        delta=(dy-center)/cos(slope)
        rx=x*cos(slope)-(y-delta)*sin(slope)
    # Absorb the initial overshoot rather than binding every irregularity to the sky.
    damp=S(12.,21.,f)
    offset=lin(f,[(12,-.034),(15,-.029),(17,.0012),(19,.0284),(21,.035),(23,.035),(25,.029),(29,.017)])
    adjust=.76*damp*delta+(1.-.76*damp)*offset
    fx,fy=scene['fracture']
    attrs.update(fracture=(fx,fy+adjust),beacon=rx)

def ray(s,paint,figure,cam,f,trial):
    point,guard=pin(f,cam,trial)
    return s.draw('ray.frag','shaft',dict(paint=paint,figure=figure),
                  dict(point=point,guard=guard,f=float(f),version=float(trial)),'f2')

def firstlight(s,frame,actor,cam,f,sun,trial):
    point,guard=pin(f,cam,trial)
    return s.draw('firstlight.frag','dawn',dict(paint=frame,figure=actor),
                  dict(guard=guard,point=point,center=cam['center'],source=sun,f=f,
                       size=cam['scale'],strength=1. if trial<=42 else .694,revision=float(trial)),'f2')

def reflection(s,background,actor,cam,f,opts):
    height=opts['horizon']
    foot=tracking(cam,(462,562) if f<25 else (476,509))
    surface=max(foot[1]+.016,height+.076+.012*S(17,29,f))
    return s.draw('adrift.frag','adrift',dict(sky=background,actor=actor),
                  dict(f=float(f),foot=foot,water=surface),'f2')

def footlight(cam,f,opts):
    foot=tracking(cam,(516,514))
    shore=opts['horizon']+.051+.092*(1.-S(53.,72.,f))
    return max(foot[1]+.02,shore)
