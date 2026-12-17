"""Combine isolated 60 Hz test captures without retiming individual takes."""
from pathlib import Path
from review import ff,work,dest,names,label
import csv,sys,subprocess as sp,re,json
from itertools import groupby
from PIL import Image,ImageDraw

def run_dir(id,round_no):
    label=f'r{3 if id=="B" else round_no} {id}'
    roots=sorted(Path('build').glob('orbits-*/.godot/game-build/run-*/study.txt'))
    return next(p.parent for p in reversed(roots) if p.read_text().strip()==label)

def inspect(p,burst=False):
    events=(p/'events.txt').read_text()
    log=(p/'game.log').read_text(encoding='utf-8-sig')
    times=list(csv.DictReader(open(p/'motions.csv',encoding='utf-8-sig')))
    clips=[];i=0
    for name,items in groupby(times,lambda row:row['clip']):
        n=len(list(items))
        clips.append([i,name,n]);i+=n
    assert len(times)==len(list(p.glob('f?????.jpg')))==i
    assert all(abs(float(row['time'])-i/60)<.0001 for i,row in enumerate(times))
    if burst:
        assert all(s in log for s in ['[study] cancel passed retract','[study] cancel passed again','[study] cancel passed hover','[study] retarget hover A-B-A','[study] rush passed hp=29 / 10 cost=4 cards=4 contacts=5','[test] meteor passed'])
    else:
        assert all(s in log for s in ['[study] cancel passed early','[study] cancel passed held','[study] hurt passed','[study] tap HP 22 -> 16','[study] long HP 47 -> 41','[study] chain passed HP 47 -> 29 / 22 -> 10','[study] guard passed contacts=5','[test] meteor passed'])
    # Record pre-room worker pool errors and shutdown diagnostics separately.
    # A test can succeed with those present. Fail on any combat-period errors.
    pre,combat=log.split('[test] entering monster room',1)
    combat,exitlog=combat.split('[test] meteor passed',1)
    errors=r'^(?:ERROR:|SCRIPT ERROR:|SHADER ERROR:).*'
    assert not re.search(errors,combat,re.M), re.findall(errors,combat,re.M)
    diag=dict(beforeRoom=re.findall(errors,pre,re.M),
              testMediaMissing='Missing execution media: astra.bin' in log,
              afterTest=re.findall(r'^(?:ERROR:|WARNING:).*',exitlog,re.M))
    assert all(s=='ERROR: Invalid Task ID' for s in diag['beforeRoom']),diag['beforeRoom']
    hits=[round(float(s)*1000,2) for s in re.findall(r'hit .*?lead=([\d.]+)',events)]
    touch=[round(float(s)*1000,2) for s in re.findall(r'meteor contact .*?age=([\d.]+)',events)]
    assert len(hits)==len(touch)==5
    main=next(i for i,name,n in clips if name in ('attack','strike'))
    assert i==(565 if burst else 1418)
    assert main==(213 if burst else 606)
    return dict(folder=p.as_posix(),frames=i,commit=main,phases=clips,callbacksMs=hits,contactsMs=touch,diagnostics=diag,
                checks=[l for l in log.splitlines() if l.startswith(('[orbit]','[study]','[aim]'))])

def encode(args,out,crf=14):
    sp.run([ff,'-hide_banner','-loglevel','error','-y',*args,'-an','-vcodec','libx264','-preset','veryfast','-crf',str(crf),'-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)

def title(id):
    return 'B   举星敕落' if id=='B' else f'v0{id}   {names[int(id)]}'

def render(out,meta,full):
    inputs=[];tabs=[]
    font="fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=21"
    for j,(id,record) in enumerate(meta.items()):
        src=Path(record['folder'])
        f=record['commit']
        print(id,src,record['frames'],f,record['callbacksMs'],record['contactsMs'],flush=True)
        tag=title(id)
        data=['-framerate','60','-i',src/'f%05d.jpg']
        if full:
            encode(data,out/f"{id}.mp4",15)
            encode(['-i',out/f"{id}.mp4",'-vf',fr'select=between(n\,{f-21}\,{f+48})+between(n\,{f+121}\,{f+177})+between(n\,{f+287}\,{f+444}),setpts=4*N/(60*TB),fps=60'],out/f'{id}-slow.mp4')
        # One crop for every participant. Align the first confirmed play even
        # when the room took a different number of frames to open.
        pad='pad=388:486:2:54:0x191e30'
        vf=f"trim=start_frame={f-561}:end_frame={f+786},setpts=PTS-STARTPTS,crop=288:324:166:202,scale=384:432:flags=lanczos,{pad},drawtext={font}:x=(w-tw)/2:y=13:text='{tag}'"
        clip=work/f'combat-{out.name}-{id}.mp4'
        encode(data+['-vf',vf],clip,12)
        inputs+=['-i',clip]
        tabs.append((tag,src,f))
    count=len(tabs)
    encode(inputs+['-filter_complex',f'hstack=inputs={count}:shortest=1'],out/'sync.mp4')
    encode(['-i',out/'sync.mp4','-vf',r'select=between(n\,172\,250)+between(n\,531\,627)+between(n\,678\,750)+between(n\,841\,1015),setpts=4*N/(60*TB),fps=60'],out/'slow.mp4')
    rows=[(-538,"待机"),(-327,"抬手"),(-21,"持姿"),(6,"+100 ms"),(11,"+183 ms"),(17,"+283 ms"),(38,"+633 ms")]
    keys=Image.new('RGB',(100+count*282,60+len(rows)*282),'#181c2f')
    for j,(tag,src,f) in enumerate(tabs):
        x=102+j*282
        label(keys,(x+139,31),tag,21)
        for k,(dt,txt) in enumerate(rows):
            y=k*282+58
            if j==0:label(keys,(50,y+138),txt,15)
            img=Image.open(src/f'f{f+dt:05d}.jpg')
            keys.paste(img.crop((168,215,448,495)),(x,y))
    keys.save(out/'keys.jpg',quality=96,subsampling=0)

if __name__=='__main__':
    r=int(sys.argv[1]);out=dest/sys.argv[2];out.mkdir(exist_ok=True,parents=True)
    meta={i:inspect(run_dir(i,r)) for i in sys.argv[3:] if not i.startswith('--')}
    assert len(set(v["commit"] for v in meta.values()))==1
    (out/'proof.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
    render(out,meta,'--full' in sys.argv)
