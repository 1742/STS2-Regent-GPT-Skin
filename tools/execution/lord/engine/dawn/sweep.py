"""Two exposures of a near-lens pass. Negative frames lead into the split."""
from cinema import lin, smooth as S
from climax import lens, tone, exposure, tracking, stroke
from plateset import matte, coverage
from light import light
from math import exp, tan, sin
from night import optic,phys

def cuts(trial):
    steps=stroke()
    for i,n in enumerate([2,8,10,12,14,20,22,24,26,28,32]):
        steps[i-12]=('parallax',n)
    if trial>=2:
        for i,n in enumerate([0,2,6,8,10,12,14,22,24,28,32]):
            steps[i-12]=('parallax',n)
    if trial>=3:
        for i,n in enumerate([0,4,8,10,12,16,20,22,24,30,34]):
            steps[i-12]=('reprise',n)
    if trial>=19:
        name='tangent' if trial==19 else 'sail'
        for i,n in enumerate(SWINGS[name]):
            steps[i-12]=(name,n)
        if trial>=24:
            steps[-11]=('sail',2)
    if trial>=38:
        for f,n in enumerate((2,4,6,14),8):steps[f]=('eastwind',n)
        if trial==38:
            for f,n in enumerate((1,3,5,7,9,10,11,12,13,15,17,19,21),12):steps[f]=('lee',n)
        else:
            for f,n in enumerate((11,13,15,17,19,21,23,25,27,30,32,35,38),12):steps[f]=('apogee',n)
            if trial>=40:
                for f,n in enumerate((25,27,29,31,33,35,38),18):steps[f]=('apogee',n)
    return steps

def camera(f,name,n,trial):
    cam=lens(f,name,n)
    if f<=1:
        # Travel through the crescent traced by the guard, then catch her wrist and release.
        offset=1. if trial==1 else .0
        a=f+offset
        theta=lin(a,[(-12,-.036),(-9,-.073),(-7,-.12),(-5,.026),(-3,.064),(-1,.04),(1,.01)])
        zoom=lin(a,[(-12,1.066),(-10,1.14),(-8,1.285),(-6,1.39),(-4,1.328),(-2,1.226),(0,1.094),(1,1.055)])
        x=lin(a,[(-12,.49),(-9,.531),(-7,.563),(-5,.496),(-3,.442),(-1,.455),(1,.476)])
        y=lin(a,[(-12,.512),(-9,.531),(-7,.551),(-5,.578),(-4,.578),(-1,.532),(1,.508)])
        if trial>=3:
            a=f
            theta=lin(a,[(-12,-.034),(-9,-.055),(-7,-.092),(-5,.005),(-3,.048),(1,.01)])
            zoom=lin(a,[(-12,1.068),(-10,1.11),(-8,1.196),(-6,1.221),(-4,1.193),(-2,1.16),(1,1.055)])
            x=lin(a,[(-12,.49),(-10,.507),(-7,.54),(-5,.525),(-3,.489),(-1,.461),(1,.476)])
            y=lin(a,[(-12,.512),(-10,.507),(-7,.489),(-5,.503),(-3,.52),(-1,.511),(1,.508)])
        if trial>=21:
            # Follow her gaze left as the guard crosses the axis. Release the
            # camera as soon as the steel has gone past, before she turns away.
            x=lin(a,[(-12,.49),(-10,.507),(-9,.503),(-8,.48),(-7,.452),
                     (-6,.503),(-5,.546),(-4,.533),(-3,.514),(-2,.471),(-1,.461),(1,.476)])
            y=lin(a,[(-12,.512),(-10,.507),(-8,.503),(-7,.51),(-5,.503),(-3,.51),(-1,.511),(1,.508)])
        cam=dict(scale=zoom,center=(x,y),roll=theta)
        cam['scale']=max(cam['scale'],coverage(cam))
    if trial>=38 and 8<=f<18:
        # Ride the first part of the recoil with her temple. Settle the camera
        # against the crystal before the very fast second pull-back.
        cx=lin(f,[(8,.477),(9,.466),(10,.471),(11,.478),(12,.477),(13,.468),(14,.46),(15,.455),(18,.424)])
        mag=lin(f,[(8,1.036),(9,1.051),(10,1.044),(11,1.038),(12,1.03),(13,1.017),(15,.982),(16,.941),(17,.86)])
        cy=lin(f,[(8,.518),(9,.517),(10,.514),(11,.509),(12,.519),(13,.531),(15,.554),(17,.585)])
        cam=dict(center=(cx,cy),roll=cam['roll'],scale=mag)
    if trial>=42 and f>=53:
        u=S(55.,72.,f)*S(102.,86.,f)
        cam['scale']*=1.+.124*u
        cam['center']=(cam['center'][0]-.016*u,cam['center'][1]-.016*u)
    return cam

def changed(f,name,n,cam,trial):
    age,attrs=exposure(f,name,n,cam,.865,9)
    attrs.update(day=1.,sail=.967-.175*S(75.,101.,f),swell=1. if trial>=2 else 0.)
    if f<30:
        stroke=lin(f,[(-12,0),(-1,.07),(0,.068),(1,.003),(2,-.039),(4,-.071),(8,-.062),
                      (12,-.047),(17,.012),(21,.042),(26,.054),(30,.059)])
        local=optic(age,.865)
        fx,fy=attrs['fracture']
        attrs.update(fracture=(fx,fy+stroke/local['zoom']))
        attrs.update(flare=.48*S(-1.,.62,f)*S(3.,1.,f),speed=1.)
        if f<=0:attrs.update(turn=-.161*(1.-S(-9.,0.,f))-.086*exp(-((f+6)/2.2)**2)+.022)
    else:
        attrs.update(speed=0.)
    if trial>=2:
        if name!='answer':
            dr=S(-13.,-4.,f)
            attrs.update(emphasis=.49+.25*S(-1.,19.,f)+.33*dr*S(11.,-4.,f))
        # The far pole has room to breathe in the wide. Preserve a clear left margin.
        if f>=53:
            attrs.update(emphasis=.76+.12*S(55.,96.,f))
    if trial>=5:
        power=S(-12.,13.,f)
        if name=='answer':power=.18
        attrs.update(tempest=.124 if name=='answer' else 1.,emphasis=attrs.get('emphasis',.64)*(1.-.231*power))
        if trial>=6 and name!='answer':attrs.update(tempest=2.)
        if trial>=7 and name!='answer':
            from herald import register
            attrs.update(tempest=5. if trial>=33 else 4. if trial>=31 else 3.)
            if trial==34:attrs.update(tempest=6.)
            if trial>=35:attrs.update(tempest=7.)
            register(f,age,cam,attrs,trial)
            if trial>=52:attrs['depthPass']=float(min(6,trial-51))
    return age,attrs

# XY in the native exposure. First pair is the guard, second the opening.
GATE = {2:(179,406,127,459),8:(192,424,145,468),10:(202,438,129,491),
        12:(241,416,236,510),14:(435,355,480,490),20:(437,355,498,490),
        22:(475,348,544,437),24:(515,385,633,446),26:(551,386,662,446),
        28:(578,383,686,438),32:(680,367,775,372)}
REFINED={0:(179,406,127,459),4:(199,455,149,491),8:(272,435,225,491),
         10:(343,415,347,503),12:(373,394,394,499),16:(435,355,480,490),
         20:(448,363,544,463),22:(462,372,623,455),24:(491,372,619,438),
         30:(566,390,679,422),34:(676,368,774,376)}
SWINGS={
    'sail':{
        0:(194,450,132,480),3:(207,461,168,503),7:(249,460,232,509),
        9:(322,433,299,507),11:(405,400,397,490),16:(511,357,514,462),
        20:(487,366,568,465),23:(462,378,637,445),25:(510,388,641,430),
        30:(571,399,673,425),34:(662,370,761,375)
    },
    'tangent':{
        0:(194,450,132,480),3:(210,457,161,505),5:(246,460,229,508),
        9:(302,435,288,512),12:(359,405,352,505),16:(435,355,480,490),
        20:(455,369,606,458),22:(463,376,625,448),26:(529,398,644,428),
        30:(569,399,674,425),34:(660,370,758,377)
    }
}

def nearer(f,name,n,cam):
    settings=tone(f,name,n,cam)
    if name=='reprise' or name in SWINGS:
        a,b,c,d=(199,455,155,491) if name=='sail' and n==2 else SWINGS.get(name,REFINED)[n]
        settings.update(guard=tracking(cam,(a,b)),point=tracking(cam,(c,d)),key=tracking(cam,(c,d)),
                        kick=.29*exp(-((f+6.)/2.2)**2),blade=.052*S(-11.,-7.,f),
                        direct=.091,focus=tracking(cam,(479,157)))
    if name=='parallax':
        a,b,c,d=GATE[2 if n<8 else n]
        settings.update(guard=tracking(cam,(a,b)),point=tracking(cam,(c,d)),key=tracking(cam,(c,d)),
                        kick=.32*exp(-((f+6.)/2.2)**2),blade=.114*S(-11.,-7.,f),
                        direct=.067,focus=tracking(cam,(488,158)))
    return settings

def streak(s,scene,f,settings,trial):
    return s.draw('streak.frag','streak',dict(paint=scene),
            dict(f=float(f),knuckle=settings['guard'],chip=settings['point'],move=float(trial)),'f2')
