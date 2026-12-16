"""Hair holdouts on the handful of exposures where a lock crosses a new cel.
Absolute positions in the 1080 gate. The camera and hair below are unchanged.
"""
from stage import *
from saddle import path4,line

def fringe(a,b):
    from right_sleeve import patch
    # Stay on the shadow plane under the fringe, clear of the upper lashes.
    # Take the *complete* little loop of hair from the redrawn shoulder key.
    edge=[(496,157),(719,165),(808,213),(831,232),(850,270),(862,336),(895,392),
        (919,428),(968,470),(1000,490),(1043,508),(1076,549),(1096,650),(866,653),(533,584)]
    return patch(a,b,chain(edge,.71),5.)

def mask(g,rough):
    t=g.t
    if t==86:
        return g.cutout(path4((805,756),(832,812),(946,819),(999,787),
                     (977,852),(945,907),(914,947),
                     (878,964),(829,954),(799,936)),.39)
    if t==87:
        bg=g.cutout(path4((700,763),(856,854),(987,842),(1046,755),
            (1080,706),(1127,745),(1141,769),
            (1167,880),(1039,999),(981,1028),
            (929,1031),(837,1025),(700,987)),.46)
        tip=g.cutout(path4((1088,743),(1073,830),(1031,878),(976,888),
                           (1047,889),(1116,837),(1141,742)),.52)
        return cv.subtract(bg,tip)
    if t==88:
        close=g.cutout(path4((1020,1007),(1093,1054),(1218,1000),(1275,866),
                         (1300,852),(1440,888),(1450,1110),
                         (1229,1140),(1089,1119),(1020,1007)))
        return cv.subtract(rough,close)
    if t==105:
        # Lower edge of the huge turning lock. Keep its ink with its fill.
        window=np.vstack([path4((638,794),(754,980),(851,950),(1012,1007),
                           (1077,1027),(1160,998),(1179,1086)),
                           [[1175,1134],[616,1134]]])
        return g.cutout(window,.5)
    if t==108:
        return g.cutout(path4((886,975),(994,978),(1137,936),(1228,894),
                          (1294,902),(1283,974),(1174,991),
                          (1085,1016),(964,1000),(886,975)),.43)
    if t==109:
        arch=g.cutout(path4((609,906),(731,984),(900,1035),(974,974),
                             (944,1026),(819,1090),(622,1063)),.37)
        # A very fine filament splits off from the upper edge of the lock.
        tip=path4((886,999),(935,993),(952,985),(966,958),
                  (962,981),(925,1002),(890,1001))
        return cv.subtract(rough,cv.max(arch,g.cutout(tip,.48)))
    return rough
