"""The wind arrives a fraction after the sea. Camera and hair travel in different arcs."""
from downfall import *
TRACK['latitude']=[(0,663,324,812,525),(2,669,326,821,526),(4,676,329,826,527),
      (6,681,331,834,529),(8,686,333,840,532),(10,692,335,846,533),
      (12,697,335,851,535),(16,702,336,857,535),(21,703,336,857,535)]
CUES={
  'north':(('downdraught',range(10)),('downdraught',[11,13,16,20,25,30,35]),
           ('latitude',[0,2,4,6,8,10,12,14,16,18])),
  'leeward':(('headland',[0,1,2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,23,24,26,27,30,32,34,35,36,38]),),
  'east':(('easterly',[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,26,28,30,32,34,38]),),
  'tide':(('downdraught',range(27)),)
}
def future(name,f):
    vals=[(p,n) for p,v in CUES[name] for n in v]
    assert len(vals)==27
    return vals[f-267]

class North(Chamber):
    case=5
    cue='north'
    def after(self,f):
        if f<267:return super().after(f)
        p,n=future(self.cue,f)
        x,y,z,b=glide(f,DOLLY)[:4]
        if self.cue=='north':
            x+=.012*S(278,284,f)-.015*S(284,293,f)
            y-=.027*S(280,289,f)
            z+=.033*S(275,293,f)
        self.lens0=cam=arcCam(x,y,z,b,False)
        return self.rig(p,n,cam)
if __name__=='__main__':
    a=flags()
    class Test(North):
        case=a.style
    a.style=3
    render(a,Test)
