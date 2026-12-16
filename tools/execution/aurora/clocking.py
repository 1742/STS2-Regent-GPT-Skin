"""v267, first complete character continuity with the restored camera drawings.
Output indices [45,111] stay on the original C clock. A cut within a bright
shape bridges the two camera angles of the same reach; no backwards footage.
"""
from negative import *
from returns import outgoing
def shot(name,idx,cam,ref=None,drawing=None):
    return dict(shot=name,id=idx,camera=list(cam),reference=ref,drawing=drawing)
START=[
    (0,.805,-.052,.02,2.45),(4,.923,-.012,.02,1.68),
    (7,.989,.017,.018,.32),(12,1.05,.001,.008,-.35),
    (17,1.081,-.004,.01,-1.2),(21,1.034,.008,-.012,-1.93),
    (25,1.007,-.002,.008,-.43),(28,1.065,.013,.021,.58),
    (31,1.098,.024,.028,1.96),(34,1.022,.012,.006,1.28),
    (37,1.00,0,0,.06),(41,1.014,.004,-.002,-.3),
    (46,1.099,.025,-.005,1.14)
]
REACH=[0,0,1,1,2,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20]
GRIP=[2,4,6,7,8,9,10,12,14,15,17,18,19,20,21,22,24,26,28,30,33,36]
CUTBACK=[(111,1.02,-.003,0,0),(112,1.318,-.032,.132,-.87),(113,1.208,-.035,.11,-.42),
         (114,1.103,-.037,.067,-.23),(115,1.034,-.037,.041,0),
         (116,.997,-.036,.021,0),(118,.943,-.036,.016,0),
         (122,.849,-.041,.019,0),(128,.803,-.044,.020,0)]
def drawing(t):
    if clean(t):return 'v263/'+clean(t)
    if t in [57,58]:return 'v266/sheen'
    if t in [59,60]:return 'v266/clearing'
    if t==61:return 'v266/windup'
    if 62<=t<=67:return 'v266/spread'
    if t==68:return 'v266/east'
    if 69<=t<=70:return 'v266/lift'
    if 112<=t<=113:return 'v263/fetch'
    return None

def schedule():
    rows=[]
    assert len(REACH+GRIP)==45
    for t in range(129):
        if t<45:
            row=shot('catchlight' if t<23 else 'filigree',(REACH+GRIP)[t],sample(START,t))
        else:
            name,n,cam=outgoing(t,'tuck')
            if t>=112:cam=sample(CUTBACK,t)
            ref=f'C{t}' if t<=111 else (f'B{t-20}' if t>=116 else 'bridge')
            row=shot(name,n,cam,ref,drawing(t))
        rows.append(dict(t=t,**row))
    return rows
def continuity(rows,dest):
    s=film.studio((1024,576))
    keyshots=[]
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.with_suffix('.json').write_text(json.dumps(rows,indent=1),'utf8')
    with Reel() as lib,writer(dest,s.size) as put:
        for r in rows:
            t=r['t']
            p=roll(t,actor(s,lib,r))
            put(p)
            if t in (0,5,10,14,18,23,29,30,32,34,42,49,55,57,59,61,65,68,69,71,73,75,77,79,82,84,86,88,92,99,104,108,111,112,114,128):keyshots.append((t,p))
    board(dest.with_suffix('.jpg'),keyshots,288,4)
if __name__=='__main__':continuity(schedule(),SRC/'v267/animatic/whole.mp4')
