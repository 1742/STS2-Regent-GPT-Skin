"""Fixed-length FK for the idle tail, in half-resolution portrait space."""
import math
import numpy as np

# Guide centres follow the plates around the bend. Normalize each link,
# then align the endpoint vector to preserve both original attachment points.
guide=np.array([(212,458),(173,482),(135,507),(97,532),(65,565),(43,605),(43,650),(76,680)],float)
directions=np.diff(guide,axis=0)
directions/=np.linalg.norm(directions,axis=1)[:,None]
target=guide[-1]-guide[0]
v=directions.sum(axis=0)
length=np.linalg.norm(target)/np.linalg.norm(v)
angles=np.arctan2(directions[:,1],directions[:,0])+math.atan2(*target[::-1])-math.atan2(*v[::-1])
keys=['tail',*(f'tail{i}' for i in range(1,7)),'tip']

def chain(root,turn):
    a=angles+turn
    links=length*np.stack((np.cos(a),np.sin(a)),axis=1)
    return np.vstack((root,root+np.cumsum(links,axis=0)))

rest=chain(guide[0],0.)
def animate(joints,phase,cycle):
    # An angular wave travels out from the pelvis. The fine tip curls later.
    k=np.arange(7)
    turn=np.radians(np.array([7,9,9,5,3,4,3])+np.array([1,1.8,2.7,4,4,5,10])*np.sin(phase+.5-.27*k)
                    +np.array([.2,.4,.6,1,1.5,2.5,4])*np.sin(5*cycle-.34*k))
    # Lift and curl on the inward swing, where the train passes beneath the tip.
    inward=(.5-.5*math.cos(phase-.65))**2
    turn+=np.radians([4,4,4,2,1,0,-11])*inward
    joints.update(zip(keys,map(tuple,chain(joints['tail'],turn))))
    return turn

def inverse(x,y,turn):
    # Undo the root rotation, then each hinge in parent space. Ease only
    # across the joint neighbourhood. The rest of each plate rotates rigidly.
    for i,(cx,cy) in enumerate(rest[:-1]):
        delta=turn[i]-(turn[i-1] if i else 0.)
        u=x-np.float32(cx);v=y-np.float32(cy)
        if i:
            axis=(angles[i-1]+angles[i]+delta)*.5
            along=u*math.cos(axis)+v*math.sin(axis)
            w=np.clip((along+21)/42,0,1)
            angle=np.float32(delta)*w*w*(3-2*w)
            c,s=np.cos(angle),np.sin(angle)
        else:
            c,s=math.cos(delta),math.sin(delta)
        x=np.float32(cx)+c*u+s*v
        y=np.float32(cy)-s*u+c*v
    return x,y
