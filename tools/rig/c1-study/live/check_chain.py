"""Run on an offline -Chain recording. Time units in the CSV are seconds."""
import csv,sys,math
from pathlib import Path
cap=Path(sys.argv[1])
scale=.4018 if '[fit] scale=0.4018' in (cap/'game.log').read_text(encoding='utf8',errors='replace') else .41
rows=list(csv.DictReader((cap/'bones.csv').open()))
edges=[]
for i,b in enumerate(rows[1:],1):
    a=rows[i-1]
    if a['mode']==b['mode'] and float(b['age'])>=float(a['age']):continue
    edges.append(i)
    if len(edges)>1 and any('attack' in rows[j]['mode'] for j in edges) and b['mode']=='idle-idle' and sum(rows[j]['mode']=='attack-fire' for j in edges)>=5:break
def step(i,key):
    return math.hypot(*(float(rows[i][key+d])-float(rows[i-1][key+d]) for d in 'XY'))
assert len([i for i in edges if rows[i]['mode']=='attack-fire'])==5
assert len([i for i in edges if rows[i]['mode']=='skill-fire'])==8
span=rows[:edges[-1]+1]
assert all(float(r['footX'])==float(r['footY'])==0 for r in span)
assert all(abs(float(r['tailX'])-float(r['hipX'])-212)<.001 and abs(float(r['tailY'])-float(r['hipY'])-458)<.001 for r in span)
assert all(abs((float(b['clock'])-float(a['clock'])-float(b['dt'])+12)%24-12)<.0001 for a,b in zip(span,span[1:]))
print('updates',len(span),'edges',len(edges),'link error',max(float(r['maxLengthError']) for r in span))
for key in ('hip','knee','tip'):
    print(key,'max cut step in 720p px',max(step(i,key) for i in edges)*scale*2/3,'overall',max(step(i,key) for i in range(1,len(span)))*scale*2/3)
for i in edges:
    print(i,rows[i]['mode'],*[round(step(i,k)*scale*2/3,3) for k in ['hip','knee','tip']])
