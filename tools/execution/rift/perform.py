"""Stage the three-quarter reverse in the undistorted 1024 gate. Times in 24ths."""
from kinetics import *
from kinetics import trial as tests

def lens(k,K,safety=False):
    return arcCam(*(lin(k,[(r[0],r[j]) for r in K]) for j in range(1,5)),safety)

def behind(s,base,cam,centroid,tip,spin=0.,scale=1.,viewport=1.):
    return s.gem.render(out(cam,centroid),out(cam,tip),depth=viewport,roll=spin,width=scale)

class Stage(Scout):
    def rig(self,name,n,cam):
        return matte(self.s,self.lib.sample(self.s,name,n,self.refine),**cam)
    def skim(self,f):return self.spindrift(f,3)
    def skim2(self,f):return self.spindrift(f,4)
    def keelhaul(self,f):return self.spindrift(f,1)
    def helix(self,f):return self.spindrift(f,2)
    def spindrift(self,f,variant=0):
        if f<170:return self.hinge(f)
        if f>=183:return self.ebb(f)
        k=f-170
        n=[0,2,4,6,8,10,12,14,16,18,22,24,26][k]
        hands=[(761,114,19,90),(715,104,-11,154),(691,104,-48,188),
               (670,99,-57,237),(665,145,-6,196),(665,179,158,18),
               (667,203,278,-55),(670,218,384,-75),(662,234,484,-62),
               (649,249,562,17),(728,258,722,0),(773,267,851,9),(815,296,991,42)]
        x,y,px,py=hands[k]
        keys=[(170,.538,.608,2.417,-.568),
              (171,.592,.477,1.962,-.439),
              (173,.66,.337,1.392,-.262),
              (174,.673,.382,1.264,-.147),
              (175,.671,.42,1.193,-.051),
              (177,.656,.496,1.114,.061),
              (179,.639,.554,1.07,.053),
              (181,.754,.601,1.021,.001),
              (182,.777,.622,.993,-.025)]
        if variant:
            keys=[(170,.469,.542,2.678,-.523),
                  (171,.528,.431,2.027,-.275),
                  (172,.576,.349,1.612,-.092),
                  (173,.604,.304,1.319,.028),
                  (174,.623,.348,1.215,.115),
                  (175,.635,.403,1.16,.076),
                  (177,.647,.488,1.11,.042),
                  (179,.646,.56,1.059,.029),
                  (181,.752,.603,1.019,-.015),
                  (182,.777,.622,.993,-.025)]
        if variant==2:
            keys=[(170,.491,.534,3.05,-.718),
                  (171,.534,.456,2.265,-.483),
                  (172,.584,.392,1.737,-.266),
                  (173,.627,.348,1.409,-.109),
                  (174,.66,.374,1.247,-.064),
                  (175,.681,.434,1.181,-.109),
                  (177,.669,.496,1.117,-.082),
                  (179,.643,.557,1.082,-.018),
                  (181,.752,.602,1.024,-.001),
                  (182,.777,.622,.993,-.025)]
        if variant>=3:
            keys=[(170,.484,.566,2.969,-.639),
                  (171,.552,.453,2.114,-.38),
                  (172,.611,.368,1.616,-.149),
                  (173,.642,.316,1.363,-.004),
                  (174,.644,.38,1.277,.051),
                  (175,.644,.447,1.185,-.054),
                  (176,.644,.472,1.13,-.065),
                  (177,.643,.488,1.114,-.049),
                  (179,.639,.568,1.082,-.021),
                  (181,.754,.603,1.019,-.01),
                  (182,.777,.622,.993,-.025)]
            if variant==4:
                keys[3:7]=[(173,.62,.352,1.422,-.116),
                           (174,.644,.386,1.34,-.075),
                           (175,.653,.446,1.253,-.093),
                           (176,.651,.478,1.177,-.095)]
        cam=lens(f,keys,False)
        cam['center']=tuple(np.array(cam['center'])-np.array(tr(cam,(x,y)))+np.array(cam['center']))
        a,b=tr(cam,(x,y)),tr(cam,(px,py))
        act=self.rig('solstice',n,cam)
        opt=standard()
        if f<174:return act,self.empty,opt
        of=lin(f,[(174,.493),(175,.341),(177,.327),(180,.347),(182,.358)])
        slope=lin(f,[(174,.329),(175,.217),(177,.253),(180,.368),(182,.409)])
        if variant:
            # The axis must pass through the actual edge in every exposure. No painted leading hairline.
            # Start near the far left, dwell as the wrist climbs, then accelerate away.
            slope=lin(f,[(174,.157),(175,.166),(177,.24),(179,.328),(182,.406)])
            if variant==2:slope=lin(f,[(174,.369),(175,.209),(178,.257),(182,.406)])
            x=lin(f,[(174,.154),(175,.311),(176,.424),(177,.514),(178,.563),(179,.607),(180,.7),(181,.812),(182,.94)])
            if variant==2:x=lin(f,[(174,.184),(175,.37),(176,.485),(177,.556),(178,.592),(179,.628),(180,.729),(181,.829),(182,.934)])
            if f<179:
                of=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])+slope*(x-.5)
            else:
                of=lin(f,[(179,.32),(180,.337),(182,.358)])
        if variant>=3:
            slope=lin(f,[(174,.221),(176,.206),(179,.32),(182,.407)])
            of=lin(f,[(174,.315),(175,.287),(176,.283),(178,.311),(180,.34),(182,.357)])
            if f==174:
                if variant==4:slope=.392
                of=a[1]+(b[1]-a[1])*(.135-a[0])/(b[0]-a[0])+slope*(.135-.5)
        track=intersection(a,b,of,slope)[0]
        opt.update(offset=of,gradient=slope,thick=.005+.008*S(174,182,f),recoil=.009*S(175,182,f),
                   front=float(track),halfStroke=-1.,hilt=a,point=b)
        return act,self.empty,opt

    def ebb(self,f):
        if f<190:return self.tidal(f)
        opt=dict(standard(),front=1.15,halfStroke=-1.,recoil=.015)
        cam=lens(f,[(190,.372,.581,.687,-.012),(194,.337,.541,.512,.008),
              (198,.303,.525,.389,.014),(203,.308,.543,.315,.019),(205,.314,.548,.303,.019)])
        n=[1,2,4,6,7,8,9,10,10,11,11,12,12,13,14,14][min(15,f-190)]
        act=self.rig('fathom',n,cam)
        opt.update(offset=.288+.095*S(190,205,f),gradient=.478+.221*S(190,205,f),
                   thick=.034+.081*S(190,205,f))
        return act,self.empty,opt
    def hinge(self,f):
        if f<171:return *self.original(f)[1:],self.empty,standard()
        if f>=183:return self.tidal(f)
        angles=[
             (171,.598,.496,1.55, .132),
             (173,.566,.492,1.439,.118),
             (175,.527,.539,1.31,.069),
             (176,.508,.585,1.269,.008),
             (178,.50,.671,1.109,-.047),
             (180,.486,.669,1.058,-.063),
             (182,.483,.621,.993,-.025)]
        cam=lens(f,angles,f<176)
        name='tiller' if f<=176 else 'cradle'
        n=[6,8,10,12,14,16,16,18,20,22,24,26][f-171]
        act=self.rig(name,n,cam)
        opt=standard()
        b=self.empty
        if f<175:return act,b,opt
        hands=[
            (519,369,185,505),(560,291,311,212),(576,229,356,44),
            (647,249,556,19),(729,257,739,0),(789,269,857,4),
            (806,285,933,23),(815,296,990,40)]
        gx,gy,px,py=hands[f-175]
        a,bp=tr(cam,(gx,gy)),tr(cam,(px,py))
        if f==175:b=behind(self,act,cam,(gx,gy),(px,py),.95,1.07,1.01)
        slope=lin(f,[(175,.217),(177,.279),(179,.343),(182,.408)])
        of=lin(f,[(175,.579),(176,.506),(177,.459),(178,.407),(180,.384),(182,.358)])
        if f<176:return act,b,dict(opt,steel=2)
        track=intersection(a,bp,of,slope)[0]
        opt.update(offset=of,gradient=slope,thick=.007+.006*S(176,182,f),recoil=.012*S(177,182,f),
                   front=float(track),halfStroke=-1.,hilt=a,point=bp)
        return act,self.empty,opt

if __name__=='__main__':
    import kinetics
    kinetics.Scout=Stage
    import runpy
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('folder')
    p.add_argument('routes',nargs='+')
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--start',type=int,default=159)
    p.add_argument('--stop',type=int,default=206)
    p.add_argument('--refine',type=float,default=0.)
    p.add_argument('--bare',type=int,default=0)
    p.add_argument('--step',type=int,default=2)
    tests(p.parse_args())
