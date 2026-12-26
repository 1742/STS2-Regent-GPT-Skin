"""Replay same-type drag sequences against the project's Actor at normal speed."""
from pathlib import Path
import os,sys,json,subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
src=Path(__file__).parent
root=Path('build/c1-motion')
out=root/'queue'
for sub in ('parts','body','stage'):(out/sub).mkdir(parents=True,exist_ok=True)
events={18:'aim',43:'cancel',76:'fire',127:'aim',151:'fire',161:'aim',175:'fire',187:'aim',199:'fire'}
modes=['attack','skill']
def q(x):
    u=min(1,max(0,x))
    return u*u*(3-2*u)

def replay(mode,offset):
    track=json.loads((out/(mode+'-state.json')).read_text())
    attack=mode=='attack'
    hold,release,end=(.56,.63,1.76) if attack else (.65,1.22,2.26)
    arms=[];tasks=[]
    motion=np.zeros(10)
    for i,state in enumerate(track):
        phase=state['Phase'];age=state['Age'];u=age/state['Duration']
        if phase=='idle':
            arms.append({'skip':True})
            tasks.append(idle[offset+i])
            motion=np.zeros(10)
            continue
        if i in events:
            entry=motion.copy()
            resume=bool(np.linalg.norm(entry)>.1)
            previous=arms[-1].get('time',hold)
        if phase=='aim':
            t=hold if resume else hold*min(u,1)
            blend=q(u) if resume else 1
        elif phase=='cancel':
            t=hold*(1-min(u,1));blend=1
        else:
            t=release+(end-release)*age/(1.085 if attack else .91)
            blend=q(u) if not resume else q(u*2.5)
        pose=rig.pose(mode,t)
        target=np.array([pose[k] for k in ('dx','dy','lean','nod','wind','tip')]+list(pose['angles']))
        motion=entry*(1-blend)+target*blend
        edge=min(min(abs(i-k) for k in (18,76,127)),next((k-i for k in range(i,len(track)) if track[k]['Phase']=='idle'),10))
        mix=q(edge/4)
        b=rig.pose('idle',(offset+i)/30)
        b['motion']=motion*min(1,edge/2)
        b['angles']=tuple(a*(1-mix) for a in b['angles'])
        b['rest']=edge==0 or (t<.1 or t>=2.09 if not attack else t<.04 or t>=1.68)
        b['sample']=t
        sleeve=t
        if phase=='aim' and resume:
            # Roll the wrist back through the closed fingers as the elbow rises.
            sleeve=previous+(hold-previous)*q(u)
        arms.append(dict(rig.pose(mode,t,b)['P'],time=sleeve,skip=b['rest']))
        tasks.append((i,b,mix,state))
    subprocess.run(['node',str(src/('decree.mjs' if attack else 'wheel.mjs'))],input=json.dumps(arms),text=True,check=True,
        env=dict(os.environ,C1_ARM_OUT=out.as_posix()+'/parts/'))
    def render(task):
        if isinstance(task,dict):return task
        i,b,mix,s=task
        f=rig.render((mode,i),b)
        if 76<=i<80:mix=float(i>76)
        return dict(f,clock=(offset+i)/30,mix=mix,grip=s['Ready']*(1-s['Pulse']),phase=s['Phase'])
    with ThreadPoolExecutor(5) as pool:return list(pool.map(render,tasks))

if len(sys.argv)==1:
    import rig
    idle=json.loads((root/'idle.json').read_text())
    for m in modes:(out/(m+'.json')).write_text(json.dumps(events))
    subprocess.run(['dotnet','run','--project',str(src/'Dial.csproj'),'--artifacts-path',str(root/'dotnet'),'-c','Release','--','queue'],check=True)
    frames=replay('attack',0)+idle[240:270]+replay('skill',270)
    for i,f in enumerate(frames):
        j,rest=f['j'],idle[i]['j']
        expected=rig.knee_offset(*np.subtract(j['hip'],rest['hip']))
        np.testing.assert_allclose(np.subtract(j['nk'],rest['nk']),expected,atol=1e-6,err_msg=f'knee at F{i}')
    (out/'frames.json').write_text(json.dumps(frames))
if 'export' not in sys.argv:
    subprocess.run(['node',str(src/'stage.mjs'),'queue'],check=True)
from flow_export import publish
publish(out)
