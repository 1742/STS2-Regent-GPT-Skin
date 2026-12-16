"""Take light. The shot is directed in 24 Hz layout coordinates.
Exposures start with a point, follow a vanishing line and separate into
a moving source and a reflection inside the moving prop.
"""
from daylight import *

# Center xy at the energy front, tilt (slope), half thickness. No light above
# the eyes. Lower lip rises to meet the fingers, then travels under the guard.
WINDOW=[
 (0,274,260,-.28,0),(6,249,266,-.276,0),(8,222,288,-.23,1.5),
 (10,195,315,-.164,6),(13,151,377,-.079,11),(15,132,404,-.012,19),
 (17,139,437,.058,29),(19,155,465,.117,45),(21,183,469,.172,59),
 (24,204,471,.205,73),(27,207,481,.224,87),(29,229,479,.25,113),
 (31,315,463,.255,145),(32,370,482,.245,123),(34,409,469,.231,83),
 (36,427,469,.218,65),(39,507,475,.222,49),
 (43,655,495,.231,40),(46,785,489,.183,30),
 (49,926,457,.10,18),(52,1060,451,.02,7),(55,1180,427,.014,0),
 (58,1432,418,.0,0)]
# Near/far extent, star length, radiance of the rift on skin
WINGS=[
 (0,0,0,0,0),(5,0,0,0,0),(6,4,6,14,.02),(8,7,12,28,.14),(9,22,28,61,.29),
 (11,80,92,36,.25),(13,138,203,32,.34),(15,246,316,27,.49),
 (18,309,418,15,.69),(22,399,561,9,.79),(27,507,689,6,.92),
 (29,580,817,12,1.08),(31,653,942,85,1.38),(33,475,865,45,1.14),
 (35,296,815,24,1.02),(38,194,692,14,.84),(43,150,563,10,.75),
 (48,103,388,13,.51),(51,102,216,7,.41),(54,59,116,4,.33),(57,4,8,0,.22),
 (61,0,0,0,.08),(65,0,0,0,0)]
def lumens(r):
    t=r['t']
    return dict(t=float(t),gate=sample(WINDOW,t),rays=sample(WINGS,t),camera=r['camera'])

def halation(s,r,a,variant=1,mode=0):
    bg=plate(s,r)
    params=dict(lumens(r),variant=int(variant),mode=int(mode))
    kind={1:'light.frag',2:'gilt.frag'}.get(variant,'bevel.frag')
    if variant!=1:params.update(tracking(r))
    s.draw(str(HERE/kind),'final',dict(scene=bg,cel=s.update('hand',a)),params)
    return s.pixels('final')

# Measured iris centres in the photographed negative. The blade crosses on
# 57/58. Do not project a second reflection over the occluding crystal.
EYES=[
 (10,486,126,530,112),(11,494,138,539,122),(13,496,155,549,134),
 (15,504,178,570,148),(17,517,200,591,161),(18,519,200,594,159),
 (19,530,207,610,161),(21,540,210,625,159),(23,535,215,618,166),
 (25,531,221,613,173),(26,534,223,617,175),(28,544,228,632,178),
 (29,548,229,640,180),(30,548,229,665,181),(31,552,225,669,181),
 (32,553,204,670,177),(33,544,202,659,176),(34,513,208,618,192),
 (35,506,209,608,194),(36,488,218,579,207),(37,485,219,575,208),
 (38,472,222,556,213),(40,473,222,558,212),(42,478,220,564,211),
 (44,488,216,577,208),(45,493,212,582,204),(46,497,229,595,224),
 (47,497,237,598,231),(48,497,253,609,247),(49,500,258,615,253),
 (50,504,261,624,258),(51,512,273,640,269),(52,520,276,649,275),
 (53,527,279,659,280),(54,529,287,663,293),(55,531,288,666,294),
 (56,527,286,663,293),(59,496,204,573,194),(60,495,208,569,197),(61,485,199,547,190)]
def tracking(r):
    return dict(eyes=sample(EYES,r['t']),**{k:v for k,v in facet_args(dict(r,t=max(r['t'],32))).items() if k!='camera'})
