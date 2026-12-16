"""Posterior exposure. The far train, the near fold and the flying locks have
different depth. Use the photographed v285 tail for the far portion."""
from desk import *
import plume
# station along the lower edge of the belt, projection of the far skirt flap
# across the opening (in units of the local scale radius).
BELT={86:(955,811),87:(954,820),88:(945,829),89:(933,830),
 90:(929,828),91:(928,823),92:(928,824),93:(932,835),
 94:(940,850),95:(941,855),96:(937,871),97:(934,877),
 98:(923,909),99:(914,908),100:(896,925),101:(878,916),
 102:(852,966),103:(825,1002),104:(809,986),105:(806,977),
 109:(854,901),110:(860,894),111:(865,800),112:(878,716),
 113:(878,681),114:(879,590),115:(880,530),116:(880,508),
 118:(879,510),120:(877,514),122:(873,517),125:(870,519),128:(870,519)}
def spine(t,r):
    if t in (111,113,115):
        poses=[]
        for i in (108,110,112,114,116):
            w,p,_=plume.path(i,'planted');m=affine(sheet_hd()[i],HD)
            poses.append([i,w*np.linalg.norm(m[:,0]),*((p@m[:,:2].T+m[:,2]).ravel())])
        q=sample(poses,t)
        return Tail(q[0],points(q[1:]),-1)
    m=affine(r,HD)
    w,p,_=plume.path(t,'planted')
    return Tail(w*np.linalg.norm(m[:,0]),p@m[:,:2].T+m[:,2],-1)

def root(im,r):
    t=r['t']
    if not 86<=t<=128 or t in (106,107,108):return im
    x,y=table(BELT,t)
    tail=spine(t,r)
    # map coordinates to the departing centerline, including the pull-back
    radius=tail.r
    # Project new transverse sections from the two sides of the fabric opening.
    # For the first part of the turn the skirt billows behind this arc.
    # At the release, rejoin the archived spine in less than two plates.
    lifting=1.-S(93,102,t)
    old_at=tail.at
    def attach(u,z):
        u,z=np.broadcast_arrays(u,z)
        q=old_at(u,z)
        bias=.19+.19*lifting
        a=np.clip(u/bias,0,1)[...,None]
        end=(old_at(bias,z)-[x,y])/radius
        end[...,1]+=lifting*3.8
        tangent=(old_at(bias,z)-old_at(bias-.01,z))/.01*bias/radius
        tangent[...,1]+=lifting*3.1
        origin=np.stack([-.44+.37*z,1.13-.89*z],axis=-1)
        # Smoothly turn the first cross section. The upper edge curves up
        # into the recess. Its lower edge is lit by the dress.
        A=np.stack([(.78-z*.12)*end[...,0],1.14+.19*z+lifting*1.8],axis=-1)
        p=origin*(1.-a)**3+3*a*(1-a)**2*(origin+A/3)+3*(1-a)*a**2*(end-tangent/3)+end*a**3
        q[...,1]+=lifting*radius*(3.8+3.1*(u-bias)/bias)
        return np.where((u<bias)[...,None],[x,y]+p*radius,q)
    tail.at=attach
    ox=int(x-radius*2);oy=int(y-radius)
    width=int(radius*14);height=int(radius*8)
    height=min(height,HD[1]-oy)
    k=3
    p=np.zeros((height*k,width*k,4),'uint8')
    m=np.eye(2,3);m[:,2]=[-ox,-oy]
    tail.paint(m*k,p)
    u,v=np.meshgrid(np.arange(width*k),np.arange(height*k))
    X=((u+.5)/k+ox-x)/radius;Y=((v+.5)/k+oy-y)/radius
    edge=.025-.37*Y+.28*(Y-1.07)**2
    occ=X-edge
    gate=(occ>0)&(Y>.09)
    p[~gate]=0
    # Hard planes of ambient shade from the pocket and under the belt.
    z=np.minimum(occ,.24+Y*.6)
    tint=np.where(z<.19,.74,np.where(z<.37,.89,1.0))
    p[:,:,:3]=np.rint(p[:,:,:3]*tint[:,:,None])
    plate=cv.resize(p,(width,height),interpolation=3)
    Y=Y[1::3,1::3];X=X[1::3,1::3]
    src=im[oy:oy+height,ox:ox+width]
    underpaint=src.copy()
    # Shape the cloth shadow below the heavy first plate, keeping it off the sky.
    shadow=cv.warpAffine(plate[:,:,3],np.array([[1,0,-.09*radius],[0,1,.185*radius]]),(width,height))
    shadow=cv.GaussianBlur(shadow,(0,0),radius*.046)
    strength=(shadow/255.)*np.clip((3.52-X)*.67,0.,1.)*np.clip(1.32-Y*.24,.25,1.)
    underpaint[:,:,:3]=np.rint(src[:,:,:3]*(1.-strength[:,:,None]*[.32,.38,.24]))
    # Foreground skirt lip with a narrow cast line and an ivory facet.
    near=over(underpaint,plate)
    def fold(q,c):
        cv.fillPoly(near,[np.rint(points(q)*radius+[x-ox,y-oy]).astype(np.int32)],(*c,255),16)
    fold([-.41,.05,.67,.12,.35,.31,.11,.47,-.13,.97,-.31,1.53,-.24,1.95,-.89,2.04,-.42,.73],(63,43,78))
    fold([-.23,.08,.26,.14,-.03,.56,-.19,1.25,-.54,2.04,-1.38,2.92,-.85,1.12],(193,160,195))
    fold([-.23,.08,.21,.14,-.18,.61,-.44,1.38,-1.38,2.92,-.88,1.11],(247,234,235))
    # Draw the crossing hair on top again. Preserve the original silhouette.
    visible=(src[:,:,3]/255.)*np.clip(((11.3 if t<102 else 5.4)-X)*1.3,0,1)
    if t<=88:
        # Flying hair overlaps the right edge of the vent.
        curtain={86:[(990,775),(956,850),(903,950),(875,1080)],
                 87:[(1095,800),(1060,873),(915,946),(906,1080)],
                 88:[(1145,798),(1127,864),(1152,933),(1158,1080)]}
        edge=curtain[t]
        limit=np.interp(Y*radius+y,*zip(*[(b,a)for a,b in edge]))
        visible*=np.clip((limit-X*radius-x)*.5,0,1)
    if t==105:
        visible*=np.clip((Y-.45-X*.21)*10,0,1)
    if t==109:
        # Tip sweeps right just below the hip.
        # Restrict the holdout to the moving strand inside the hand-traced window.
        ix=X*radius+x;iy=Y*radius+y
        hair=((ix<915)&(iy>961)&(iy<1080)&(src[:,:,2]>180)&(src[:,:,2].astype(float)-src[:,:,0]>6)).astype('float32')
        hair=cv.morphologyEx(hair,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(17,17)))
        visible*=1.-cv.GaussianBlur(hair,(5,5),1.)
    out=im.copy()
    out[oy:oy+height,ox:ox+width]=mix(src,near,np.rint(255*visible).astype(np.uint8))
    return out
if __name__=='__main__':
    rows=timing(OLD)
    def test():
        for t,a in reel(86,128):
            if t in (86,87,88,89,91,94,96,98,100,101,102,103,104,105,109,110,111,112,113,114,115,116,120,128):
                x,y=map(int,BELT[t]);z=round(spine(t,rows[t]).r)
                yield t,flatten(root(a,rows[t]))[y-z*2:min(1080,y+z*4),x-z*2:x+z*6]
    proof('train',[(t,cv.copyMakeBorder(im,0,im.shape[1]*3//4-len(im),0,0,0))for t,im in test()],4,333)
