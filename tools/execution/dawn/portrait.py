"""Compare painting and pose candidates through the actual card composition.

This is a light table for individual drawings. There is no animation in this reel.
"""
from cinema import SRC, Studio, np, cv, read
from coda import Colophon
from pathlib import Path
import json, argparse

class Sheet:
    def __init__(self,s,path):
        raw=read(SRC/(path+'.png'))[:,:,:3]
        edge=raw[:46,:46,:].reshape((-1,3)).astype(float)/255.
        median=np.median(edge,axis=0)
        img=s.tex(raw)
        self.view=dict(baseTex=img,cleanTex=img),dict(sharpen=0.,screen=tuple(median))
    def seek(self,name,n):
        return self.view
    def close(self):
        pass

def boards(out,keys,width,edition):
    out.mkdir(parents=True,exist_ok=False)
    (out/'rgb').mkdir()
    (out/'map').mkdir()
    s=Studio(width,width*9//16)
    c=Colophon(s,1,'daylight',0.,edition)
    for i,path in enumerate(keys):
        c.cels=Sheet(s,path)
        img=c.frame(27)
        filename=out/'rgb'/f'{i:03}.jpg'
        assert cv.imwrite(str(filename),cv.cvtColor(img,cv.COLOR_RGB2BGR),
               [cv.IMWRITE_JPEG_QUALITY,99,cv.IMWRITE_JPEG_SAMPLING_FACTOR,cv.IMWRITE_JPEG_SAMPLING_FACTOR_444])
    meta=dict(main=0,impact=0,arrival=0,turn=0,loop=len(keys),count=len(keys),fps=24,size=s.size,
              keys=keys,edition=edition,maps={},description='Layout study. One key per page.')
    (out/'reel.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('keys',nargs='+')
    p.add_argument('--width',type=int,default=1920)
    p.add_argument('--edition',type=int,default=3)
    a=p.parse_args()
    boards(a.dest,a.keys,a.width,a.edition)
