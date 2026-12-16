"""Retakes for the hand and gaze. Shared manifest and reel read the same exposures."""
from prologue import SHORE,BECKON,CONTACT
from cinema import smooth as S,lin
from climax import tracking

FIRST=[0,1,2,3,3,4,5,6,7,7,8,9,10,10,11]
OBSERVE=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]
UNFURL=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,18,19,22,23,24,25,26,27,28,30,32,34,38]
INVITE=BECKON
FOLD=[0,1,2,3,4,5,7,8,9,10,12,13,14,15,16,17,18,19,20,21,26,34]
PLENARY=[0,4,6,8,10,12,13,14,15,16,17,18,19,20,21,22,24,26,28,30,32,34,36,38,40,41,42,46,53]
LIBERATE=[0,2,4,5,6,7,8,9,10,11,12,13,15,16,17,19,21,22,24,26,32,34,36,38,40,42,44,48,55]

def glance(rev):
    if rev>=21:return 'pause',[0,1,2,3,4,5,6,7,9,12,14,15,16,18,21]
    if rev>=18:return 'pause',[0,1,2,3,4,5,6,7,8,9,10,12,14,16,20]
    if rev>=14:return 'observe',OBSERVE
    return 'sighting',FIRST

def order(rev):
    bill=[('alight',SHORE),('beckon',BECKON),('grasp',CONTACT)]
    if rev==14:bill[1]=('unfurl',UNFURL)
    if rev==15:bill[1]=('invite',INVITE)
    if rev>=16:
        bill[1]=('unfurl',UNFURL)
        bill[2]=('fold',FOLD)
    if rev>=53:bill[1]=('plenary',PLENARY)
    if rev>=54:bill[1]=('liberate',LIBERATE)
    assert [len(values) for name,values in bill]==[35,29,22]
    cuts=[(name,n) for name,values in bill for n in values]
    if rev>=56:
        cuts[35:52]=[('plenary',n) for n in PLENARY[:16]+[23]]
    return cuts

# Screen right and screen left pupils, in the unconformed 1024x576 camera.
UNFURL_EYES=[
 (0,485,233,408,266),(2,489,231,412,262),(4,492,226,415,258),
 (6,500,217,421,249),(8,512,213,436,241),(10,531,205,453,230),
 (12,541,202,461,229),(14,551,200,471,224),(16,551,200,473,224),
 (18,563,201,485,224),(20,572,201,498,224),(22,595,200,532,221),
 (24,613,198,552,221),(26,625,196,565,219),(28,632,194,576,217),
 (30,636,194,586,217),(34,636,194,586,217)]

def pick(n,table):
    return tuple(lin(n,[(p[0],p[i]) for p in table]) for i in range(1,len(table[0])))

def knot(f,cam,trial=1):
    # The ball rises like a droplet played backwards. The wrist turns
    # and a single flick gives it back to gravity, just above the hilt.
    x,y=tracking(cam,(200,209))
    path=[(0.,.18,1.21),(4.,.215,.716),(7.,.21,.437),(10.,.211,.229),
          (12.,.195,.194),(14.,.187,.214),(15.,.183,.259),(16.,x,y),
          (17.,x-.015,y+.013),(18.,.136,.336),(19.,.091,.31),
          (20.,.059,.342),(21.,.046,.391),(22.,.046,.466),
          (23.,.057,.516),(25.,.079,.653),(28.,.094,.823),(29.,.097,.858)]
    if trial>=3:
        path=[(0.,.16,1.),(3.,.152,.724),(5.,.149,.55),(7.,.17,.401),(10.,.196,.239),
            (12.,.188,.199),(14.,.185,.218),(15.,.182,.255),(16.,x-.004,y-.025),
            (17.,x-.008,y-.019)]+path[9:]
    return pick(f,path)

def beckon(s,lit,actor,f,n,cam,trial=1):
    ex,ey,lx,ly=pick(n,UNFURL_EYES)
    unit=cam['scale']*(1.-.413*S(4.,26.,n))
    amount=S(2.,8.,f)
    return s.draw('undertow.frag','droplet',dict(underlay=lit,hand=actor,dawn='v001/art/aurora.png'),
        dict(local=f,eye=tracking(cam,(ex,ey)),farEye=tracking(cam,(lx,ly)),sizeEye=(.0249*unit,.0213*unit),
        pupilRoll=.26,seed=knot(f,cam,trial),trail=knot(f-1.39,cam,trial),bead=amount if trial!=2 else 0.,
        flicker=.31*S(1.,7.,f)+.65*S(13.,16.,f)*S(23.,17.,f)+.132*S(24.,28.,f),
        water=S(3.,8.,f)*S(16.,13.,f),paint=.956,depth=.97*S(13.,16.,f)*S(20.,17.,f),
        twist=float(trial>=3)),'f2')

# Plenary has a small negative space cupped below the fingertips, then the
# index finger breaks clear and releases the water. Positions are in the
# original performance plate, with the two toe and grip shots as bookends.
PLENARY_EYES=[
    (0,485,232,407,265),(4,485,232,407,264),(6,485,230,407,260),
    (8,485,227,407,257),(10,485,222,407,251),(12,492,216,414,246),
    (14,507,211,427,239),(16,517,206,438,234),(18,525,203,447,230),
    (20,536,201,458,226),(22,549,197,470,222),(24,555,198,477,222),
    (26,562,198,486,222),(28,571,198,499,222),(30,586,199,518,222),
    (32,601,198,540,219),(34,615,196,557,218),(36,624,195,570,217),
    (38,630,195,578,215),(40,634,194,583,214),(42,636,194,585,215)]
TRACE=[
    (0,176,591),(4,166,441),(6,157,329),(8,196,241),(10,268,173),
    (11,312,178),(12,325,202),(13,291,248),(14,251,255),
    (15,214,244),(16,202,243),(17,197,241),(18,181,222),(19,129,173),
    (20,109,151),(21,86,168),(22,81,205),(23,81,268),
    (24,78,307),(25,78,323),(26,92,361),(27,103,399),(28,116,459)]
LIB_EYES=[
    (0,485,232,407,265),(4,485,230,407,261),(6,491,226,411,259),
    (8,494,219,416,254),(10,507,216,427,245),(12,524,210,445,237),
    (15,539,204,460,229),(18,545,201,465,226),(21,549,196,471,222),
    (24,550,196,472,222),(26,553,200,475,225),(28,558,206,481,230),
    (30,568,209,492,232),(32,577,209,499,233),(34,574,207,521,233),
    (36,596,204,531,226),(38,608,200,548,220),(40,624,197,566,216),
    (42,628,197,571,216),(44,633,196,578,216),(48,637,195,584,215)]
THROW=[
    (0,186,597),(3,152,483),(5,154,359),(7,193,265),(9,267,217),
    (10,272,241),(11,270,269),(12,247,269),(13,244,265),
    (14,235,264),(15,220,256),(16,212,252),(17,212,252),
    (18,207,244),(19,189,218),(20,137,190),(21,86,196),
    (22,56,228),(23,55,266),(24,65,291),(25,76,319),
    (26,93,352),(27,107,395),(28,115,455)]

def pinch(s,layer,actor,f,n,cam,edition):
    palm=edition>=54 and (edition<56 or f>=17)
    x,y,u,v=pick(n,LIB_EYES if palm else PLENARY_EYES)
    unit=cam['scale']*(1.-.407*S(18.,38.,n))
    if edition>=96:
        from intake import draft
        look=draft('liberate' if palm else 'plenary',n,edition)
        x,y,u,v=look['handLook']
        unit=cam['scale']*(1.-.237*look['eyeCue'][2])
    path=THROW if palm else TRACE
    if edition>=56:
        path=TRACE[:5]+[(11,292,168),(12,309,188),(13,304,225),(14,257,256),(15,224,251),
            (16,212,249)]+THROW[12:]
    current=tracking(cam,pick(f,path))
    tail=tracking(cam,pick(f-1.29,path))
    depth=.956*S(12.,14.,f)*S(22.,17.,f)
    if edition>=55:
        depth=.972*S(8.,11.,f)*S(22.,17.,f)
    if edition>=56:depth=.983*S(8.,10.,f)*S(22.,17.,f)
    bead=S(2.,7.,f)
    water=S(3.,8.,f)*S(16.,13.,f)
    if edition>=87 and f<=8:
        from wishing import after
        if f<=7:current=after(f,edition)
        tail=after(f-1.29,edition)
        bead=water=1.
    return s.draw('undertow.frag','droplet',dict(underlay=layer,hand=actor,dawn='v001/art/aurora.png'),
        dict(local=f,eye=tracking(cam,(x,y)),farEye=tracking(cam,(u,v)),sizeEye=(.0249*unit,.0213*unit),
          pupilRoll=.26,seed=current,trail=tail,bead=bead,
        flicker=.334*S(1.,7.,f)+.624*S(13.,16.,f)*S(23.,17.,f)+.178*S(24.,28.,f),
          water=water,paint=.962,depth=depth,
          sewn=float(edition>=87),
        twist=1.),'f2')
