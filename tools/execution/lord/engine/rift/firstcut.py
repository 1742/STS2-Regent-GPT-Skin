"""Cut 01. Use matching uncompressed earlier material. No generation of settlement frames here."""
from undertow import *
BASELINE=170
FIRST_PRINT=294
FINE=391
class Cut(Oath):
    foam=1
    def negative(self,f,raw=False):
        path=MASTER/('acting.mkv' if raw else 'lord.mkv')
        return fit(self.lib.frame(path,f),self.s.size)
    def frameAt(self,f,raw=False):
        if f<BASELINE:return self.negative(f,raw)
        if f<FIRST_PRINT:return self.scene(f,raw)
        return self.negative(f-14,raw)

def showreels(folder,Rig=Cut,*,width=1184,sharp=.843,start=0,end=FINE,crf=14,raw=False):
    folder=new(SCRATCH/folder if '/' not in folder else folder)
    rig=Rig(size(width),sharp,3,'horizon')
    try:
        with writer(folder/'reel.mp4',rig.s.size,crf=crf) as put:
            for f in range(start,end):
                if f%96==0:print(f)
                put(rig.frameAt(f,raw))
    finally:rig.close()
    return folder

if __name__=='__main__':showreels('v189/screening',width=1440)
