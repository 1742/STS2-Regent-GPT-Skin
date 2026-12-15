"""Plate-only source for the independent Godot preview. Never bakes in combat data."""
from cinema import SRC, ROOT, WORK, HERE, np, cv, writer, board, still, ffrun
from edit import Reel, breakdown, listout
from printshop import Inks, drawing, incision, APPROACH, advance, edict_frame
from coda import Colophon
from contextlib import ExitStack
from pathlib import Path
import argparse, csv, json, shutil

def attach_sound(source,out):
    from resonance import load, CELL
    for name,count in [('dawn.wav',528),('parting.wav',24)]:
        asset=Path(source)/name
        dest=Path(out)/name
        if dest.exists():raise FileExistsError(dest)
        if len(load(asset))!=count*CELL:raise ValueError(name)
        shutil.copyfile(asset,dest)

def map12(frame):
    """RGB is the two upper octets and the blend. Alpha stores two low nibbles."""
    a=np.rint(frame[:,:,:2].clip(0,1)*4095.).astype(np.uint16)
    layer=np.zeros(frame.shape,dtype=np.uint8)
    layer[:,:,:2]=a>>4
    layer[:,:,2]=np.rint(frame[:,:,2].clip(0,1)*255.).astype(np.uint8)
    layer[:,:,3]=((a[:,:,0]&15)<<4)|(a[:,:,1]&15)
    layer[layer[:,:,2]==0]=0
    return layer

def issue(opt):
    width=opt.width
    out=Path(opt.dest)
    out.mkdir(exist_ok=False,parents=True)
    frames=out/'rgb'
    frames.mkdir()
    track=[]
    mapping={}
    samples=[]
    alt=Path(opt.master) if opt.master else None
    if alt:alt.mkdir(exist_ok=False,parents=True)
    seq=breakdown(opt.main)
    reel=Reel((width,width*9//16),opt.detail,opt.main)
    s=reel.s
    ink=Inks(s,opt.printing,1.)
    stack=Colophon(s,1,'daylight',opt.detail,opt.end)
    impact=len(seq)
    arrival=impact+len(ink.paper)
    count=arrival+stack.turn+stack.loop
    info=dict(fps=24,main=opt.main,printing=opt.printing,end=opt.end,impact=impact,
              arrival=arrival,turn=stack.turn,loop=stack.loop,count=count,size=s.size,maximum=22,
              sampling='non-premultiplied RGBA8 data, point-sampled, top left',maps=mapping)
    listout(out/'acting.csv',seq)
    def emit(n,rgb,source,cel,chapter,field=None,kind=0):
        if n%24==0:print('Plate',n,'of',count,flush=True)
        if n in (0,11,16,28,35,52,63,71,79,84,92,98,106,116,129,135,145,158,168,170,173,177,184,199,205,212,
                 222,228,229,244,250,260,272,279,impact,impact+6,impact+11,impact+16,impact+33,arrival,
                 arrival+10,arrival+22,arrival+36,count-1):
            samples.append((n,cv.resize(rgb,(320,180),interpolation=cv.INTER_AREA)))
        fmt=[cv.IMWRITE_JPEG_QUALITY,opt.quality,cv.IMWRITE_JPEG_SAMPLING_FACTOR,cv.IMWRITE_JPEG_SAMPLING_FACTOR_444]
        if not cv.imwrite(str(frames/f'{n:03}.jpg'),cv.cvtColor(rgb,cv.COLOR_RGB2BGR),fmt):raise OSError(n)
        if kind and field is not None and np.any(field[:,:,2]):
            still(out/'map'/f'{n:03}.png',field)
            mapping[n]=kind
        track.append((n,chapter,source,cel,mapping.get(n,0)))
    with ExitStack() as ctx:
        if alt:
            theatrical=ctx.enter_context(writer(alt/'scene.mkv',s.size))
            clean=ctx.enter_context(writer(alt/'actor.mkv',s.size))
            strip=ctx.enter_context(writer(alt/'ink.mkv',s.size))
            landing=ctx.enter_context(writer(alt/'aftersun.mkv',s.size))
            plate=ctx.enter_context(writer(alt/'empty.mkv',s.size))
        for n,cue in enumerate(seq):
            live=n<=16
            blank=reel.frame(cue,plates=live)
            if live:
                data=s.targets['glassMap'].read(components=4,dtype='f4')
                layer=map12(np.frombuffer(data,np.float32).reshape(blank.shape[:2]+(4,)))
            else:layer=None
            emit(n,blank,cue.shot,cue.source,cue.action,layer,1 if live else 0)
            if alt:
                plate(blank)
                theatrical(reel.frame(cue) if live else blank)
                clean(reel.frame(cue,plain=True))
        reel.close()
        for k,f in enumerate(ink.paper):
            live=12<=f<=39
            blank=ink.frame(k,2)
            field=ink.frame(k,1) if live else None
            name=drawing(f)
            number=f
            if opt.printing>=3 and 4<=f<12:
                name,number=incision(opt.printing,f)
            elif opt.printing>=3 and f>=39:
                name,number=advance(opt.printing),APPROACH[opt.printing][f-39]
            elif opt.printing>=9 and 24<=k<=32:
                name,number='edict',edict_frame(opt.printing,k-24)
            emit(k+impact,blank,name,number,'ink',field,2 if live else 0)
            if alt:
                plate(blank)
                sample=ink.frame(k) if live else blank
                strip(sample)
                theatrical(sample)
                if name in ('incise','turnprint','transfer','edict','staccato'):clean(ink.rush.hires)
        ink.rush.close()
        for i in range(-stack.turn,stack.loop):
            frame=stack.frame(i)
            shot,src=stack.pose(i)
            emit(arrival+stack.turn+i,frame,shot,src,'return' if i<0 else 'loop')
            if alt:
                plate(frame)
                landing(frame)
                clean(stack.frame(i,plain=True))
        stack.cels.close()
    assert len(track)==count
    with (out/'reel.csv').open('w',encoding='utf-8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['cell','chapter','shot','exposure','mask'])
        w.writerows(track)
    board(out/'exposures.jpg',samples,250,5)
    if opt.sound:attach_sound(opt.sound,out)
    (out/'reel.json').write_text(json.dumps(info,indent=2)+'\n','utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest')
    p.add_argument('--master')
    p.add_argument('--sound')
    p.add_argument('--width',type=int,default=1280)
    p.add_argument('--main',type=int,default=7)
    p.add_argument('--printing',type=int,default=3)
    p.add_argument('--end',type=int,default=2)
    p.add_argument('--detail',type=float,default=.865)
    p.add_argument('--quality',type=int,default=96)
    issue(p.parse_args())
