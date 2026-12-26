"""Run after rig.py and stage.mjs idle attack hurt skill. Reuse their isolated passes."""
import json,sys,subprocess
from pathlib import Path
import numpy as np
from concurrent.futures import ThreadPoolExecutor

root=Path('build/c1-motion')
out=root/'flow'
(out/'body').mkdir(parents=True,exist_ok=True)
(out/'stage').mkdir(exist_ok=True)
events=[(160,'attack',54),(265,'hurt',26),(350,'skill',69)]
def sample(f):
    for start,mode,n in events:
        i=f-start
        if 0<=i<n:
            b=rig.pose('idle',f/30)
            edge=min(i,n-1-i)
            if mode!='hurt':
                gain=1-rig.smooth(edge/3)
                b['angles']=tuple(a*gain for a in b['angles'])
            b['rest']=edge<2
            return dict(rig.render((mode,i),b),clock=f/30,mix=float(rig.smooth(edge/5)))
    return idle[f]

if 'export' not in sys.argv:
    import rig,idle_tail
    idle=json.loads((root/'idle.json').read_text())
    with ThreadPoolExecutor(5) as pool:
        frames=list(pool.map(sample,range(115,466)))
    (out/'frames.json').write_text(json.dumps(frames))
    for start,m,n in events:
        for f in (start,start+n-1):
            a=frames[f-115]['j']
            print(m,f,{k:round(float(np.linalg.norm(np.subtract(a[k],idle[f]['j'][k]))),4) for k in ('hip','nk','fk','nf','ff','tip','fw')})
    chain=np.array([[a['j'][k] for k in idle_tail.keys] for a in frames])
    print('Max bone error',abs(np.linalg.norm(np.diff(chain,axis=1),axis=2)-idle_tail.length).max())
    subprocess.run(['node','tools/rig/c1-study/stage.mjs','flow'],check=True)

from flow_export import publish
publish(out)
