"""Holdouts stop at the first gold shape. Grip and counterweight of the actor
remain in front of the cuff throughout, even while the star turns in space."""
from enamel import *
REDRAFT={
  26:((815.,294.),(991.,43.),1.122,-.088,1.341,1,
        [(706,0),(1024,0),(1024,380),(856,330),(825.4,298.3),(831.,275.4),(811,286.7),(765,260),(732,213)]),
  2:((796,319),(1031,204),1.174,.086,1.362,2,
        [(727,0),(1024,0),(1024,576),(749,576),(762,358),(764,344),(757.,326),(729,305)]),
  4:((781.,333.),(1058.,317.),1.114,.015,1.411,1,
        [(744,0),(1024,0),(1024,576),(765,576),(774.,390),(784.,363),(787.5,341.3),(804.,333.),(787.,326.8),(784.,299.3)]),
  6:((729.,307.),(1014.,399.),1.068,-.101,1.41,2,
        [(668,0),(1024,0),(1024,576),(663,576),(688,319),(687.,300),(686.,282.)]),
  8:((714.,304.),(974.,437.),1.054,-.194,1.352,2,
        [(634,0),(1024,0),(1024,576),(567,576),(620,355),(668.,300),(672.,286),(675.,263)]),
  11:((705.,302.),(967.,442.),1.066,-.215,1.331,2,
        [(636,0),(1024,0),(1024,576),(525,576),(594,357),(666.,290),(662.,280.),(659.,258.),(633.,238.),(605.,223.)]),
  13:((697.,296.),(947.,448.),1.081,-.171,1.34,2,
        [(624,0),(1024,0),(1024,576),(527,576),(596,350),(661.,292.),(664.,276.),(660.,254.),(624.,230.),(594.,213.)])}
# Account for the alignment in raw coordinates of the knobs entering the fingers.
EDGES={
    26:[(680,0),(1024,0),(1024,575),(786,575),(787,376),(790,336),(770.,314),(737,298),(701,268)],
    4:[(727,0),(1024,0),(1024,576),(739,576),(744,368),(742,334),(727,307)]}
class Rivet(Enamel):
    setting=1
    def redraw(self,n,act,cam,line,reverse):
        if self.setting==0:return super().redraw(n,act,cam,line,reverse)
        p,q,d,r,w,edition,path=REDRAFT[n]
        if self.setting==2 and n in EDGES:edition,path=2,EDGES[n]
        if self.setting==3 and n in (6,8,11):return super().redraw(n,act,cam,line,reverse)
        g=revised(self)
        g.prog['celGrade'].value=2
        geom=g.render(out(cam,p),out(cam,q),depth=d,roll=r,width=w,mode=1 if edition==1 else 0,minimum=-111.,
                      furniture=(1.826,1.562,1.059))
        mask=matte_path(path)
        self.prop=tr(cam,p),tr(cam,q)
        return self.s.draw(shader('sleeve.frag'),'lapel',
                  dict(cel=act,blade=geom,holdout=self.s.update('cutout',mask)),
                  dict(center=cam['center'],mag=cam['scale'],roll=cam['roll'],hand=PALM[n][5],n=n),'f2')

def study_knots(name,w=339,methods=(0,1,2),idx=(186,187,188,189,190,191,192)):
    r=Rivet(size(1920),.88)
    try:
        v=[]
        for f in idx:
            for m in methods:
                r.setting=m
                a=r.plain(f)
                x,y=(np.array(r.tracked()[0])*[1920,1080]).round().astype(int)
                v.append((str(f)+'/'+str(m),a[y-149:y+225,x-253:x+186]))
        board(SCRATCH/(name+'.jpg'),v,w,len(methods))
    finally:r.close()

if __name__=='__main__':study_knots('knots1',452,(0,1))
