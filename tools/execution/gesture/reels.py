"""24 fps edit lists. Tuples are INCLUSIVE source ranges. Numbers are individual exposures."""
def time(seq):
    return sum(1 if type(row)==int else len(range(row[0],row[1]+1,*row[2:])) for _,rows in seq for row in rows)

def pin(quick=False):
    # First: allow the held profile and the broad counter-turn.
    # Second: blade wipe carries us straight into the back swing.
    a=[('unpinGuide',[(0,19),19,20,(21,30)])] if not quick else [('unpin',[(0,32)])]
    b=[('chicane',[(3,17),18,20,(22,37)])] if not quick else [('chicane',[(4,17),18,20,21,(28,37)])]
    c=[('liftcut',[(2,10),11,12,13,(16,33)])]
    t,u=time(a),time(a+b)
    n=time(a+b+c)
    return dict(take='pin',seq=a+b+c,
        lens=[(0,0),(18,18),(24,29),(t,33),(t+14,43),(u-6,53),(u,55),(u+8,60),(u+12,67),(n-1,87)],
        camera=[(0,1.061,-.006,-.008,1.25),(17,1.012,0,0,0),(22,1,0,0,0),(t+13,1.087,-.031,.009,-1.6),
                (u-5,1.115,-.02,.008,2),(u+6,1.036,0,0,1),(u+12,1.078,0,0,0),(u+22,1,0,0,0),(n-1,.819,-.062,.044,0)],
        cut=[(u+4,u+11),.565,.229,False,[(u+4,.064),(u+6,.24),(u+8,.4),(u+9,.63),(u+10,.9),(u+11,1)]],
        select=[0,10,19,24,t+6,t+13,t+15,t+16,u-6,u+4,u+7,u+9,u+10,u+13,u+20,n-1])
REELS={'v237/pin':pin(),'v237/quick':pin(True)}

def needle():
    # The small star passes the eyes. Cut on its horizontal pull, then let the lens
    # be overtaken once by the large star. Carry the small physical anticipation
    # from the free take into the layout-controlled drive and counterflow.
    a=[('unpinGuide',[(0,16),17,18,19,19,20,20,(21,30)])]
    b=[('chicane',[(3,18),20,(22,37)])]
    c=[('liftcut',[(2,9)]),('liftGuide',[(14,19),(20,36)])]
    t,u=time(a),time(a+b)
    n=time(a+b+c)
    return dict(take='pin',seq=a+b+c,
        lens=[(0,0),(18,18),(24,29),(t,33),(t+14,43),(u-6,53),(u,55),(u+9,61),(u+13,67),(n-1,87)],
        camera=[(0,1.065,-.006,-.008,1.5),(11,1.02,0,0,0),(21,1.16,0,.006,0),(23,1,0,0,0),(t+13,1.105,-.032,.009,-1.6),
                (u-5,1.12,-.018,.007,2.1),(u+6,1.04,0,0,1),(u+12,1.064,0,0,-1.5),(u+18,1,0,0,0),(n-1,.805,-.068,.032,0)],
        cut=[(u+4,u+13),.546,.205,False,[(u+4,.066),(u+6,.23),(u+8,.41),(u+10,.75),(u+12,.98),(u+13,1)]],
        select=[0,10,20,25,t+5,t+13,t+15,t+16,t+22,u-3,u+6,u+8,u+10,u+13,u+19,n-1])
REELS['v240/pin']=needle()

def curtsey():
    # Her raised arm travels across the face and takes over from the rising eyes.
    a=[('obeisance',[(0,31)])]
    b=[('quietRise',[(7,22),23,25,(26,31)])]
    c=[('turnout',[(2,33)])]
    t,u,v=time(a),time(a+b),time(a+b+c)
    return a+b+c, t,u,v,[
        (0,0),(16,18),(t-1,34),(t,41),(t+10,44),(u,49),(u+14,55),(v-1,63)
        ],[
        (0,1.13,-.014,0,0),(16,1.034,0,0,0),(24,1,0,0,0),(t-1,.93,-.009,.009,0),
        (t,1.036,.008,-.006,0),(t+10,1.14,.022,-.02,-1.1),(u,1.032,0,0,0),
        (u+10,1.16,-.036,.017,3.8),(u+16,1.12,-.024,.014,2.8),(v-6,1.017,0,0,0),(v-1,1.03,0,0,-.6)]
def near():
    lead,t,u,v,lens,cam=curtsey()
    seq=lead+[('courtArc',[(1,5),6,8,10,(12,32)])]
    n=time(seq)
    return dict(take='bow',seq=seq,
        lens=lens+[(v+4,67),(v+8,72),(n-1,93)],
        camera=cam+[(v+3,1.06,0,0,-2),(v+8,1.027,0,0,.8),(v+17,1,0,0,0),(n-1,.89,.035,.02,0)],
        cut=[(v+4,v+9),.83,.14,True],
        select=[0,16,t-1,t,t+10,u-1,u+8,u+13,u+18,u+24,v-2,v+4,v+6,v+8,v+14,n-1])
REELS['v240/bow']=near()

def arc_in():
    a=[('freefall',[0,0,(0,32)])]
    b=[('cartwheel',[(1,17),19,21,(22,33)])]
    lead=a+b
    t,u=time(a),time(lead)
    lens=[(0,0),(13,12),(t-6,20),(t,24),(t+9,29),(t+16,33),(t+22,38),(u,49)]
    cam=[(0,.83,.013,-.006,-10),(2,1,0,0,0),(8,1.021,0,0,0),(t-2,1.17,.015,-.072,0),
         (t+5,1.026,0,-.003,0),(t+10,1,0,0,0),(t+16,1.077,0,-.028,0),
         (t+21,1.132,-.013,-.021,0),(u-5,1.062,0,.008,0),(u-1,1.048,0,0,1)]
    return lead,t,u,lens,cam
def chase():
    lead,t,u,lens,cam=arc_in()
    seq=lead+[('swoop',[(0,8),9,12,(13,30)])]
    n=time(seq)
    return dict(take='kite',seq=seq,
        lens=lens+[(u+5,55),(u+10,61),(n-1,80)],
        camera=cam+[(u+4,1.12,0,.01,2),(u+9,1.09,0,0,2),(u+18,1,0,0,0),(n-1,.862,.052,.043,0)],
        cut=[(u+1,u+10),.19,.712,False],
        select=[0,8,18,t-3,t+5,t+10,t+16,t+21,t+24,u-3,u+2,u+4,u+6,u+9,u+13,n-1])
REELS['v240/kite']=chase()

def unfurl():
    lead,t,u,v,lens,cam=curtsey()
    # A wide smear made by H3 stays up for six frames at native timing.
    # Keep the two leading poses and exit while the fabric is still opening.
    seq=lead+[('reverie',[2,4,6,7,8,9,11,13,16,18,19,21,23,(24,38)])]
    n=time(seq)
    return dict(take='bow',seq=seq,
        lens=lens+[(v+5,67),(v+10,71),(n-1,93)],
        camera=cam+[(v+6,1.132,0,.007,-2),(v+11,1.075,0,0,1),(v+14,1,0,0,0),(v+22,.82,.042,.027,0),(n-1,.78,.051,.043,0)],
        cut=[(v+4,v+12),.865,.199,True,[(v+4,.946),(v+8,.734),(v+9,.55),(v+10,.258),(v+12,0)]],
        select=[0,16,t-1,t,t+10,u-1,u+8,u+13,u+18,u+24,v-2,v+4,v+8,v+10,v+14,n-1])
REELS['v243/bow']=unfurl()

def inversion(roll):
    # The animated wind take precedes the camera rush. Roll the camera, actor AND
    # distant stars together, leaving the underlying H3 action untouched.
    a=[('descent',[(0,20)]),('freefall',[0,(2,12,2),(14,30)])]
    b=[('cartwheel',[(1,17),19,21,(22,33)])]
    t,u=time(a),time(a+b)
    tilt=[(0,-171),(4,-154),(10,-68),(16,-14),(21,0)] if roll else [(0,-17),(8,-11),(16,-3),(21,0)]
    zoom=[(.62,.026,-.051),(.64,.019,-.04),(.70,-.018,-.006),(.778,-.02,.006),(.951,0,0)] if roll else [(.525,.06,-.088),(.62,.026,-.025),(.724,0,.021),(.951,0,0)]
    opening=[(f,*p,d) for (f,d),p in zip(tilt,zoom)]
    lens=[(0,0),(15,1),(21,3),(26,11),(t-6,20),(t,24),(t+9,29),(t+16,33),(t+22,38),(u,49)]
    cam=opening+[(22,1,0,0,0),(25,1.026,0,0,0),(t-2,1.201,.011,-.084,.2),
         (t+5,1.03,0,-.004,0),(t+10,1,0,0,0),(t+16,1.072,0,-.021,0),
         (t+21,1.12,-.011,-.021,0),(u-5,1.06,0,.008,0),(u-1,1.048,0,0,1)]
    return a+b,t,u,lens,cam,tilt
def transit(roll):
    lead,t,u,lens,cam,tilt=inversion(roll)
    seq=lead+[('swoop',[(0,8),(13,32)])]
    n=time(seq)
    return dict(take='kite',seq=seq,roll=tilt,
        lens=lens+[(u+5,55),(u+10,61),(n-1,80)],
        camera=cam+[(u+4,1.09,0,.01,2),(u+9,1.09,0,0,2),(u+18,1,0,0,0),(n-1,.84,.038,.038,0)],
        cut=[(u+1,u+8),.18,.74,False],
        select=[0,7,15,24,t-4,t+5,t+12,t+16,t+21,t+26,u-3,u+3,u+6,u+9,u+13,n-1])
REELS['v243/dive']=transit(False)
REELS['v243/skyroll']=transit(True)

def dive():
    lead,t,u,lens,cam,tilt=inversion(False)
    # Keep the knee tucked through the crest. Change take on extension of the wrist
    # so that the long, low hair wave carries out of the cut, with no generated flash.
    seq=lead+[('plunge',[2,5,7,9,(10,14),16,17,18,19]),('swoop',[(13,32)])]
    n=time(seq)
    return dict(take='kite',seq=seq,roll=tilt,
        lens=lens+[(u+4,53),(u+9,56),(u+13,61),(n-1,80)],
        camera=cam+[(u+4,1.13,-.02,.01,2),(u+10,1.07,0,0,2),(u+15,1.035,0,0,1),(u+19,1,0,0,0),(n-1,.844,.041,.045,0)],
        cut=[(u+3,u+12),.122,.752,False,[(u+3,.035),(u+6,.4),(u+8,.635),(u+10,.83),(u+12,1)]],
        select=[0,11,21,28,37,t+2,t+9,t+16,t+21,t+26,u-3,u+5,u+9,u+12,u+16,n-1])
REELS['v244/kite']=dive()

# The three alternatives for selection use identical cuts to the selected tests.
# Deliver a single, light 720p pass on just the frames that made the cut.
REELS.update({'v245/pin':needle(),'v245/bow':unfurl(),'v245/kite':dive()})
