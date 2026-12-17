"""Prove and encode the retarget, re-grab and queued input study."""
from pathlib import Path
import sys, json, re
from reel import run_dir, inspect, encode, title
from review import dest, work

ids=['68','69','70','72','75']

def check(s):
    c='\n'.join(s['checks'])
    releases=[int(n) for n in re.findall(r'release zip\d frame=(\d+)',c)]
    draw=[int(n) for n in re.findall(r'queued visual frame=(\d+)',c)]
    start=[int(n) for n in re.findall(r'queued start frame=(\d+)',c)]
    entries=[t for t,clip,n in s['phases'] if clip=='strike']
    assert entries==[213,403,415,431,452],entries
    assert re.findall(r'fire from .*?same=(\w+)',c)==['True']*5
    assert len(releases)==4 and draw==releases[1:] and len(start)==len(draw)
    assert len(re.findall('queued start .*?pending=0',c))==3
    assert c.count('aim from cancel')==3 and c.count('aim from fire')==3
    assert [e[2] for e in s['phases'] if e[1]=='cancel']==[6,5,6]
    assert [e[2] for e in s['phases'] if e[1]=='strike'][:4]==[65,7,8,9]
    assert s['callbacksMs']==[150.0]*5 and s['contactsMs']==[283.33]*5
    s['inputGapFrames']=[b-a for a,b in zip(releases,releases[1:])]
    s['acceptedToStartFrames']=[b-a for a,b in zip(draw,start)]
    print(s['folder'],s['inputGapFrames'],s['acceptedToStartFrames'],flush=True)
    return s

def burst(r):
    path=dest/f'r{r}'
    path.mkdir(exist_ok=True,parents=True)
    data={i:check(inspect(run_dir(i,str(r)+'-burst'),True)) for i in ids}
    (path/'rush.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    args=[]
    for i,s in data.items():
        take=['-framerate','60','-i',Path(s['folder'])/'f%05d.jpg']
        encode(take,path/f'rush-{i}.mp4',16)
        out=work/f'chain-{r}-{i}.mp4'
        font="fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=21"
        vf=f"crop=288:324:166:202,scale=384:432:flags=lanczos,pad=388:486:2:54:0x191e30,drawtext={font}:x=(w-tw)/2:y=13:text='{title(i)}'"
        encode(take+['-vf',vf],out,12)
        args+=['-i',out]
    encode(args+['-filter_complex','hstack=inputs=5:shortest=1'],path/'rush.mp4')
    encode(['-i',path/'rush.mp4','-vf',r'select=between(n\,83\,129)+between(n\,184\,249)+between(n\,388\,505),setpts=4*N/(60*TB),fps=60'],path/'rush-slow.mp4')

if __name__=='__main__':burst(int(sys.argv[1]) if len(sys.argv)>1 else 14)
