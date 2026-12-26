"""Sample FK control curves only. Textures and joints stay separate in game."""
from pathlib import Path
import sys,json
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import rig,idle_tail
def row(mode,i):
    p=rig.pose(mode,i/(50 if mode=='sweep' else 30))
    if mode=='death':
        p['knee']=np.subtract(p['P']['nk'],rig.J['nk'])
        p['foot']=np.subtract(p['P']['nf'],rig.J['nf'])
    controls=[p[k] for k in ('dx','dy','lean','nod','wind','tip')]+list(p['angles'])+list(p['knee'])+list(p['foot'])+[2 if p['blink'] else int(p['half'])]
    if mode=='idle':
        return controls+[p['phase'],p['cycle'],p['shift'],*p['tail_turn']]
    # Special passes carry their local wrist/hand anchor after the shared 15 controls.
    controls.extend([*p['P']['fw'],p['op'] if mode=='power' else p['angle']])
    if mode=='death':
        controls.extend([*np.subtract(p['P']['fk'],rig.J['fk']),*np.subtract(p['P']['ff'],rig.J['ff'])])
    return controls
tracks={m:[row(m,i) for i in range(n)] for m,n in [('idle',721),('attack',54),('skill',69),('hurt',26),('guard',39),('power',60),('command',35),('dispatch',26),('sweep',45),('death',162)]}
tracks['tail']=[[float(x),float(y),float(a),idle_tail.length] for (x,y),a in zip(idle_tail.rest,idle_tail.angles)]
(rig.out/'live/bones.json').write_text(json.dumps(tracks,default=float))
