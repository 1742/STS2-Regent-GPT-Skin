"""Breakdowns for the wrist passing the ear. 24 Hz, camera center in the
photographic gate. Pivot and point measured after the H3 takes were developed."""
from edgework import *

# Vireo take. (guard, tip, distance ratio, axial roll, weight, holdout).
VIREO={
  2:((676,244),(604,-12),1.116,.117,1.33,[
      (512,0),(697,0),(697,223),(684,235),(677,231),(671,231),(666,239),(646,244.5),(632,244),(607,178)]),
  4:((705,240),(656,-20),1.119,.065,1.356,[
      (548,0),(755,0),(739,187),(718,233),(707,229),(694,236),(676,250),(636,253)]),
  6:((730,240),(706,-36),1.119,.027,1.356,[
      (603,0),(800,0),(779,185),(739,232),(731,227),(718,231),(690,236),(649,245)]),
  8:((761,240),(751,-28),1.123,-.057,1.385,[
      (643,0),(850,0),(831,216),(774,237),(761,230),(741,236),(695,241)]),
  10:((788,260),(855,-6),1.127,-.16,1.393,[
      (675,0),(1024,0),(1024,250),(837,259),(798,250),(790,242),(775,247),(727,240)]),
  12:((800,276),(926,8),1.127,-.147,1.395,[
      (715,0),(1024,0),(1024,290),(845,289),(811,269),(804,266),(781,261),(729,243)])}

LEVER={
 10:((678,243),(616,-16),1.117,.128,1.354,[
       (565,0),(732,0),(722,230),(686,234),(680,225),(674,224),(670,238),(643,243),(618,240)]),
 12:((712,241),(685,-21),1.116,.075,1.36,[
       (608,0),(792,0),(793,233),(729,234),(718,234),(710,227),(694,233),(641,236)]),
 16:((785,266),(882,-2),1.121,-.064,1.362,[
       (681,0),(1024,0),(1024,286),(834,278),(797,260),(794,246),(789,246),(781,254),(737,242),(704,229)])}
EARLY={
 175.379:('s',12,(.480,.675,1.143,-.061)),
 176:('s',14,(.475,.66,1.122,-.051)),
 177:('s',16,(.484,.665,1.103,-.039)),
 178:('s',18,(.492,.65,1.084,-.02))}
FLY={
 179:('v',2,(.483,.648,1.077,-.013)),
 180:('v',6,(.466,.636,1.066,-.009)),
 181:('v',10,(.458,.637,1.025,-.017))}
ADAGIO={
 179:('l',10,(.476,.654,1.069,-.013)),
 180:('l',12,(.46,.645,1.055,-.003)),
 181:('l',16,(.476,.631,1.019,-.018))}
CHAIN={
 'feint':EARLY|{179:FLY[179],180:('l',12,(.477,.659,1.053,.006)),181:ADAGIO[181]},
 'skip':EARLY|{179:FLY[179],180:('v',6,(.456,.666,1.048,-.002)),181:ADAGIO[181]},
 'fold':EARLY|ADAGIO,
 'sail':EARLY|{179:ADAGIO[179],180:('v',6,(.455,.659,1.048,-.002)),181:ADAGIO[181]},
 'shear':EARLY|{179:ADAGIO[179],180:('s',22,(.497,.65,1.053,-.016)),181:ADAGIO[181]},
 'snake':EARLY|{179:FLY[179],180:('s',22,(.496,.656,1.057,-.018)),181:ADAGIO[181]},
 'baseline':{},
 'lace':EARLY|{179:FLY[179]},
 'bend':EARLY|FLY,
 'delay':{179:('s',18,(.5,.641,1.079,-.033)),180:('v',4,(.475,.64,1.053,-.012)),181:FLY[181]},
 'punch':EARLY|{179:('v',4,(.45,.661,1.069,-.046)),180:('v',8,(.44,.654,1.041,.022)),
       181:('v',12,(.456,.618,1.017,.015))}
}

class Flywheel(Concord):
    assembly='bend'
    def breakdown(self,name,n,cam):
        if name=='s':return self.rig('solstice',n,cam)
        plate,table={'v':('vireo',VIREO),'l':('lever',LEVER)}[name]
        self.cel=(plate,n,cam)
        self.lens0=cam
        a=Stage.rig(self,plate,n,cam)
        g,p,d,r,w,line=table[n]
        self.prop=tr(cam,g),tr(cam,p)
        b=self.gem.render(out(cam,g),out(cam,p),depth=d,roll=r,width=w,mode=1)
        return self.s.draw(shader('sleeve.frag'),'lapel',
              dict(cel=a,blade=b,holdout=self.s.update('cutout',matte_path(line))),
              dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=(0.,-112.),n=500+n),'f2')
    def plane(self,f):
        return lin(f,[(175,.287),(176,.283),(178,.311),(180,.34),(182,.357)]),lin(f,[(175,.2135),(176,.206),(179,.32),(182,.407)])
    def horizon(self,f):
        cfg=CHAIN[self.assembly].get(f)
        if cfg is None:return super().horizon(f)
        self.prop=None
        self.kerf=None
        if not hasattr(self,'styleGem'):self.styleGem=Gem(self.s,cel=True)
        old=self.gem
        self.gem=self.styleGem
        name,n,param=cfg
        try:
            act=self.breakdown(name,n,arcCam(*param,False))
        finally:self.gem=old
        y,k=self.plane(f)
        opt=dict(standard(),offset=y,gradient=k,thick=.005+.008*S(174,182,f),
                 recoil=.009*S(175,182,f),halfStroke=-1.)
        hit=crossing(opt,self.tracked())
        self.kerf=dict(grip=opt['hilt'],hit=tuple(hit),edge=hit[0],axisY=opt['offset'],rise=opt['gradient'])
        self.marks[f]=(hit[0],*hit,*opt['hilt'],*opt['point'],opt['gradient'],opt['offset'])
        return act,self.empty,opt

def flip(r,result,choices,w=340,large=False):
    rig=r
    cells=[]
    for f in range(178,188):
        clock=times(rig.beat)
        lines=[]
        for i,m in enumerate(choices):
            rig.assembly=m
            frame=r.plain(f)
            if large:
                h,l=frame.shape[:2]
                frame=frame[round(.18*h):round(.86*h),round(.416*l):round(.92*l)]
            cells.append((str(f)+'/'+m,frame))
            lines.append(m+':'+('%.3f'%rig.marks[clock[f]][1] if clock[f] in rig.marks else '-'))
        print(f,' '.join(lines))
    board(SCRATCH/(result+'.jpg'),cells,w,len(choices))

if __name__=='__main__':
    a=Flywheel(size(1088),.84)
    try:flip(a,'ratios',list(CHAIN)[4:])
    finally:a.close()
