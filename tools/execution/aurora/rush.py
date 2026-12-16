"""Light tests. Reuse v275 unmodified, no extra masters."""
from sunlit import *
import argparse
def copy(path,variant=1,width=1024,stop=65,start=0,mode=0,rate=24):
    rows=sheet_hd()
    s=film.studio((width,width*9//16))
    with writer(path,s.size,rate,14) as put:
        for t,plate in enumerate(read_rgba(first=start,last=stop),start):
            a=plate if s.size==HD else cv.resize(plate,s.size,interpolation=cv.INTER_AREA)
            put(halation(s,rows[t],a,variant,mode))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('name')
    p.add_argument('variant',type=int)
    p.add_argument('--start',type=int,default=0)
    p.add_argument('--end',type=int,default=65)
    p.add_argument('--width',type=int,default=1024)
    p.add_argument('--rate',type=int,default=24)
    p.add_argument('--mode',type=int,default=0)
    p.add_argument('--draft',action='store_true')
    a=p.parse_args()
    copy((TEMP if a.draft else SRC)/a.name,a.variant,a.width,a.end,a.start,a.mode,a.rate)
