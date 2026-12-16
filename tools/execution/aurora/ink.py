"""v274. Hold the poses that C exposed on twos. Retain a one-frame
camera path and the individual waves of the wind-up. All points in field space.
"""
from costume import *
PUSH=[(0,.825,-.051,.017,2.45),(4,1.002,-.013,.013,1.5),*DIVE[2:]]

def ink():
    rows=dress()
    for r in rows:
        t=r['t']
        if t<7:
            r.update(camera=list(sample(PUSH,t)),drawing='v260/arrival' if t<=3 else 'v268/float')
        if 89<=t<112:
            base=t if t<92 else t-t%2
            version='flurry' if base in [106,108] else 'turn'
            r.update(drawing=f'v273/{version}{base}')
    return rows

def figure(s,lib,r,sharp=.88):
    return person(s,lib,r,sharp)

def gate():
    rows=ink()
    s=film.studio((1280,720))
    d=SRC/'v274'/'pencil'
    d.mkdir(exist_ok=True,parents=True)
    pairs=[]
    (d/'timing.json').write_text(json.dumps(rows,indent=1),'utf8')
    with Reel(news(rows)) as lib,writer(d/'pencil.mp4',s.size,crf=13) as put:
        for r in rows:
            t=r['t']
            rgb=flatten(figure(s,lib,r))
            put(rgb)
            if t in (0,4,9,15,20,25,28,31,33,36,43,48,51,54,57,59,61,62,65,69,73,75,77,79,81,83,85,87,88,89,91,94,96,98,100,102,104,106,108,110,112,114,116,119,124,128):pairs.append((t,rgb))
    board(d/'pencil.jpg',pairs,320,5)
if __name__=='__main__':gate()
