"""Variants of the over-the-shoulder performance. All passages have identical screen time."""
from cinema import lin,smooth as S
from math import exp

AUBADE=list(range(19))+[20,22,24,26,28,30,31,42,43,44,45,46,48,50,52,54,55]
CADENCE={4:('aubade',AUBADE),5:('aubade',AUBADE)}
CADENCE.update({k:CADENCE[5] for k in (6,7)})
CADENCE[8]=('dormant',list(range(33))+[34,36,38])
TURN=[0,2,3,5,6,8,9,11,12,14,15,17,18,20,21,23,24,26,
      27,29,30,32,33,35,36,38,39,41,42,44,45,47,48,50,52,55]
CADENCE[9]=('horizonturn',TURN)
SOLACE=(563,416)
IRIS=(790,219)
HALO={
  'horizonturn':[(12,132,716),(15,259,605),(18,331,534),(20,331,534),
                 (21,412,495),(23,412,495),(24,480,461),(26,480,461),
                 (27,520,440),(29,520,440),(30,563,425),(33,563,421),
                 (36,563,419),(39,563,417),(42,563,416)],
  'dormant':[(5,139,663),(6,276,581),(8,418,543),(9,448,454),(11,448,454),
             (12,502,438),(14,502,438),(15,531,427),(17,531,427),(18,563,416)],
  'aubade':[(11,193,618),(12,213,586),(14,293,557),(16,371,507),(18,413,470),(20,467,459),
            (22,507,441),(24,535,427),(26,563,419),(28,563,416)]
}
def image(actor,i,edition):
    if i>=0:return 'halcyon',i%72
    name,exposures=CADENCE[edition]
    return name,exposures[i]

def follow(name,n,xy,eye,blink):
    def point(rows):
        return tuple(lin(n,[(row[0],row[k]) for row in rows]) for k in (1,2))
    if name=='halcyon':
        return SOLACE,IRIS,1.-S(15.,18.,n)*S(29.,25.,n)
    elif name=='aubade':
        return point(HALO[name]),IRIS,S(27.,31.,n)
    elif name=='dormant':
        return point(HALO[name]),IRIS,S(17.,21.,n)
    elif name=='horizonturn':
        return point(HALO[name]),point([(36,784,232),(39,788,224),(42,790,219)]),S(34.,42.,n)
    return xy,eye,blink

# Top, lower edge, shading line and tangent of the tapered lock passing
# behind (506.5,434.5) in a 1024 x 576 view. The bevel already has a matte.
HAIR=[
    (6,-91,-37,-57,.34),(8,-64,-23,-41,.34),(10,-51,-1,-24,.341),
    (12,-37,29,-13,.31),(14,-26,35,4,.29),(16,-17,42,14,.23),
    (18,-11,49,21,.17),(20,-4,55,23,.119),(22,1,57,28,-.057),
    (24,5,61,33,-.102),(26,7,57,27,-.316),(28,4,50,19,-.457),
    (30,-17,43,17,-.538),(32,-46,27,3,-.65),(34,-55,11,-17,-.672),
    (36,-86,-5,-24,-.694),(38,-98,-15,-36,-.62),(40,-120,-28,-55,-.59),
    (42,-123,-39,-68,-.54)]
def retouch(name,n,edition):
    if edition<5:return {}
    if name=='halcyon' and 6<=n<=42:
        return dict(keyhole=(506.5,434.5),strand=tuple(lin(n,[(row[0],row[k]) for row in HAIR]) for k in range(1,5)))
    if name=='aubade' and 18<=n<24:
        x,y=[(360,506),(409,480),(449,460)][(n-18)//2]
        passage=[(-56,-18,-29,.251),(-26,16,-3,.243),(-43,-8,-19,-.254)][(n-18)//2]
        return dict(keyhole=(x+.5,y+.5),strand=passage)
    return {}
