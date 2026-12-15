"""Rebuild both locked edits without a previous delivery, preview or temporary master.
Run in the project checkout with a fresh v-number. Intermediate RGB masters stay
under .godot/lord. See README.md for the separate Godot viewport capture step.
"""
from pathlib import Path
import argparse, hashlib, json, re, subprocess, sys
from cinema import SRC, ROOT, WORK, HERE, FF

LOCK = dict(main=137, printing=25, end=9, seal=1, score=9, postlude=2,
            aperture=4, bird=3, roof=5, pledge=7, landing=11, detail=.865,
            width=1920, height=1080, fps=24, quality=97, clicks=476)
ORDER = ['music','live','bookends','short','pack','projection','comparison']

def run(name,*args):
    print(name,*args,flush=True)
    subprocess.run([sys.executable,'-B','-u',str(HERE/(name+'.py')),*map(str,args)],cwd=ROOT,check=True)

def digest(p):
    with p.open('rb') as s:return hashlib.file_digest(s,'sha256').hexdigest()

def delivery(label,steps):
    if not re.fullmatch(r'v[0-9]{3,5}',label):raise ValueError('Use a fresh version like v201')
    d,w=SRC/label,WORK/label
    mix=d/'sound'
    coda=d/'swallow'
    cap,ring='run'+label[1:],'loop'+label[1:]
    def select(stage):return stage in steps
    h={**LOCK,'main':132} if label=='v152' else LOCK
    if 'music' not in steps:
        # Continue the edit chosen at creation, even if a newer study is added.
        h=json.loads((d/'cut.json').read_text('utf-8'))
    ref=['--width',h['width'],'--refine',h['detail']]
    if select('music'):
        d.mkdir(parents=True,exist_ok=False)
        (d/'cut.json').write_text(json.dumps(h,indent=2)+'\n','utf-8')
        run('score',mix,'--version',h['score'],'--stems')
        run('madrigal',coda,'--source',mix,'--version',h['postlude'],'--stems')
    if select('live'):
        run('issue',d/'exhibit','--master',w,'--main',h['main'],'--printing',h['printing'],
            '--end',h['end'],'--width',h['width'],'--detail',h['detail'],'--quality',h['quality'],'--sound',mix)
    if select('bookends'):
        run('feature',w,'prelude','impression','epilogue',*ref,'--main',h['main'],
            '--printing',h['printing'],'--style',h['aperture'],'--bird',h['bird'],'--sky',h['roof'])
        run('corona',w,*ref,'--editions',h['pledge'],'--master')
        run('pilgrims',w/'home',*ref,'--cut',h['landing'],'--master')
    if select('short'):
        run('release',d/'edit','--master',w,'--bookends',w,'--edition',h['pledge'],
            '--coda',w/'home','--flock',h['landing'],'--sound',coda)
    if select('pack'):
        run('presspack',label,d/'stream','--profile','field')
    if select('projection'):
        run('export',d/'print','--label',label,'--components','--live',cap,'--loop',ring)
    if select('comparison'):
        run('check_projection',label,cap,d/'comparison')
    if select('music'):
        print('Sound SHA-256',digest(mix/'dawn.wav'),digest(coda/'swallow.wav'))
    if select('live'):
        print('Capture the two independent previews before projection:',cap,ring)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('label')
    p.add_argument('steps',choices=ORDER,nargs='+')
    a=p.parse_args()
    delivery(a.label,a.steps)
