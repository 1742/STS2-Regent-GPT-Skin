"""v279. Additional drawings during the change in hair direction.
The camera returns to C until and including exposure 110.
"""
from resolve import *

def retake():
    rows=revised()
    for r in rows:
        t=r['t']
        if 38<=t<=45:r.update(fringe=True)
        if 62<=t<=67:r.update(drawing='v279/crosswind',fringe=True)
        if 100<t<110 and t%2:
            r.update(shot='gust',id=(t-101)*4+2,drawing='v279/lift'+str(t),fringe=True)
    return rows

def burst(first=0,last=128,version=5):
    rows=retake()
    s=film.studio(HD)
    with Reel(news(sheet_hd())) as lib:
        for t,art in enumerate(read_rgba(first=first,last=last),first):
            r=rows[t]
            if r.get('fringe'):
                art=hand(s,lib,r)
            yield r,takes(s,lib,r,art)
