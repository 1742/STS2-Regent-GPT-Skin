"""Compose registered blink drawings through a second exposure, below the silver fringe."""
from filaments import *
# Drawing-specific positions of the moving fringe, in the original 1024-unit gate.
# Axis at y=240 and 246, width at 240, tip, inner edge of the broad lock at y=240 and 251.
STROKES=[
(0,713,719,6,727,251,727,752),(2,707,714,6.3,724,253,720,746),
(4,702,707,6,722,254,714,740),(5,701,706,5.8,717,254,713,738),
(6,699,704,5.4,712,254,711,732),(7,698,702,5.1,709,254,710,728),
(8,696,700,4.7,706,259,708,723),(9,694,698,4.6,702,260,706,719),
(10,692,696,4.4,701,261,704,717),(11,691.6,695,4.45,700,262,704,715),
(13,690.6,693.8,4.1,700.2,264,703,714),(14,691.5,695.1,4.3,701,264,704,715),
(15,692.3,696,4.4,700.5,262,705,715),(16,694.5,697.2,4.4,701,262,706,717),
(17,696.5,699,4.2,702,262,708,718),(18,698.3,700.6,4.3,703,262,710,720),
(19,700.6,702,4.25,704,262,712,721),(20,701.7,704,4.2,706,261,715,725),
(21,703.4,705.7,4.,708,261,717,727),(22,705,707.5,4.,711,261,719,730),
(23,707.4,709.5,3.8,713,260,721,732),(25,711.1,713.1,3.7,717,259,724,737),
(27,714.7,716.9,3.4,719,257,729,745),(28,717,719,3.35,722,256,731,748),
(30,720.5,724.5,3.4,727,254,737,754),(33,726,730.8,4.2,734,252,744,763),
(35,725,730,4.35,734,251,742,760),(37,720,726.4,5.25,733,251,737,759),
(39,717.5,724,5.9,731,251,732,758),(41,715.5,722.5,5.8,730,251,728,754)]
def comb(i):
    axis=[lin(i,[(p[0],p[k]) for p in STROKES]) for k in range(1,8)]
    return dict(filament=tuple(axis[:3]),tip=tuple(axis[3:5]),sweep=tuple(axis[5:]))
class Eyes:
    def __init__(self,s,p):
        self.s=s
        self.p=p
        self.cam=turncam(35)
    def frame(self,i,stage=0,grade=.838,phase=None,face=None):
        s=self.s
        if face is None:
            face=read(self.p/('%02d.png'%i))
        action=s.update('uncut',face)
        action=s.draw(shader('eyelid.frag'),'shut',dict(action=action,
                   lid='v213/keys/'+('blink' if stage==2 else 'lashes')+'.png'),
                   dict(mag=self.cam['scale'],closure=float(stage),depth=1.,**comb(i)),'f2')
        paint(s,action,self.cam,0,i/42. if phase is None else phase,
              watch=[.521,.052,0.][stage],grade=grade)
        return s.pixels('portrait',4)
def examine(source,label):
    p=new(SCRATCH/label)
    s=studio(size(1920))
    look=Eyes(s,source)
    frames=[]
    for i in [0,5,8,13,18,23,30,32,37,41]:
        imgs=[look.frame(i,j) for j in [0,1,2]]
        row=[a[328:558,1221:1586,:3] for a in imgs]
        frames.append(np.hstack(row))
    for k in [0,5]:still(p/('gaze%d.png'%k),np.vstack(frames[k:k+5]))
if __name__=='__main__':
    examine(SCRATCH/'hem-d','blink-test')
