"""Speed the vault while the elbow holds. Recover the original bearing at the cut to profile."""
from cinema import smooth as S, lin

def faster(params,t,rev):
    edition=min(5,rev-104)
    press=S(-34.,-11.,t)*S(.55,-5.,t)
    # Integrate angular velocity, preserving the orientation at both sides of the scene.
    excess=S(-30.,-.73,t)*.469+lin(t,[(-35.,0.),(-.72,0.),(.68,-.019),
                       (14.,-.428),(16.5,-.464),(18.,-.469)])
    params['angle']+=excess
    params['shutter']*=1.+.366*press-.177*S(-.7,3.,t)*S(16.,6.,t)
    params['emphasis']*=1.+.131*press
    if edition>=3:
        # The fixed specks lose definition as the outer wheels gather momentum.
        brake=S(-3.,-.43,t)*S(15.,3.,t)
        params['shutter']*=1.+.117*press+.225*brake
        params['emphasis']*=1.-.138*press
    params['accel']=float(edition)
