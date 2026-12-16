"""Lord. Fifth round camera, night plate & light score. All light cues are
indexed at the 24 Hz projection clock. Layout field in this module is 1024x576.
"""
from portrait import *

def sky_camera(t):
    lens=studio.TAKES[C['take']]['lens']
    yaw,elev,bank,r,dx,dy,dz,mm=sample(lens,lin(t,C['lens']))
    zoom=(mm/35.)**.4*(2.6/r)**.184
    return [math.radians(bank*.72),zoom,.006*yaw,.006*elev]

def cut(t):
    a,b=sample([(97,.483,.32),(100,.467,.319),(104,.481,.341),
                (106,.489,.301),(109,.491,.337),(112,.49,.246),(116,.52,.201),
                (128,.553,.236)],t)
    q=lin(t,[(97,.033),(98,.117),(100,.231),(102,.402),(104,.694),(106,.852),
             (108,.957),(110,1.034),(122,1.17)])
    return (a,b,q if t>=97 else 0.)

def plate(s,r):
    t=r['t']
    return s.draw(str(HERE/'night.frag'),'night',{},dict(t=float(t),space=sky_camera(t),split=r.get('split',cut(t)),dusk=r.get('dusk',0.),
              hush=(S(9,23,t)-S(40,63,t))+.38*S(90,110,t)))
def proof(s,a,r):
    plate(s,r)
    return flatten(a,s.pixels('night'))
