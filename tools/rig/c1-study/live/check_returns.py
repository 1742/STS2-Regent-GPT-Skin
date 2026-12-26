"""Verify continuous weight transfer on the C1 fitted live rig."""
import csv,math,sys
from pathlib import Path
cap=Path(sys.argv[1])
rows=list(csv.DictReader((cap/'bones.csv').open()))
assert '[fit] scale=0.4018' in (cap/'game.log').read_text(encoding='utf8',errors='replace')
for mode in ('guard','power','sweep','command','dispatch','death'):
    group=[i for i,row in enumerate(rows) if row['mode']==mode+'-'+mode]
    assert group and min(group)>0,mode
    start=min(group);last=max(group)
    if mode=='death':
        assert float(rows[last]['age'])>=5.39
        cut=start
    else:
        cut=last+1
        assert rows[cut]['mode']=='idle-idle'
        assert all(float(r['footX'])==float(r['footY'])==0 for r in rows[start:cut+1])
    before,after=rows[cut-1:cut+1]
    assert abs((float(after['clock'])-float(before['clock'])-float(after['dt'])+12)%24-12)<.0001
    def delta(key):
        return math.hypot(*(float(after[key+a])-float(before[key+a]) for a in 'XY'))*.4018*2/3
    assert max(float(r['maxLengthError']) for r in rows[start:last+1])<.001
    print(mode,len(group),'updates, hip/knee/tip px',*(round(delta(k),3) for k in ['hip','knee','tip']))
