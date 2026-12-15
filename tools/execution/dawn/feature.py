"""Film elements for the no-interface edition, built from the same photography.

Frame numbers below use the game reel clock. Add 48 to find the actual frame number
in the short. The prelude, new subject, and epilogue are lossless RGB elements.
Existing gameplay shots are reused before any colour conversion.
"""
from cinema import Studio, SRC, WORK, writer, board, cv, np, still, video
from pathlib import Path
import argparse, json
from contextlib import ExitStack

def exposure(folder,s,name):
    return writer(folder/(name+'.mkv'),s.size)

def proof(out,frames,k,frame,columns=4):
    frames.append((k,cv.resize(frame,(400,225),interpolation=cv.INTER_AREA)))
    if len(frames)%columns==0:board(out,frames,400,columns)

def prelude(folder,a):
    from edit import Reel,breakdown
    from chamber import Overture,POINT
    from fracture import Shards
    from plateset import matte
    from light import light
    shot=Reel(a.size,a.refine,a.main)
    s=shot.s
    scene=Overture(s,shot.sky,a.style,a.refine)
    shot.opening.shards=Shards(s,POINT)
    cue=breakdown(a.main)
    stills=[]
    with exposure(folder,s,'prologue') as put, exposure(folder,s,'watch') as acting:
        for j in range(22):
            figure=matte(s,scene.takes.seek('emerge',j))
            light(s,figure,figure,raw=True)
            acting(s.pixels('lit'))
        for i in range(-48,17):
            f=scene.frame(i)
            if i>=0:
                shot.opening.forest=s.update('cage',f)
                f=shot.frame(cue[i])
            if i in (-48,-45,-41,-39,-37,-33,-30,-27,-25,-23,-19,-16,-13,-10,-7,-3,0,2,8,16):
                proof(folder/'overture.jpg',stills,i,f)
            put(f)
    scene.takes.close()
    shot.close()

def impression(folder,a):
    from chamber import cast
    from printshop import Inks
    s=Studio(*a.size)
    scene=Inks(s,a.printing,1.)
    stills=[]
    with exposure(folder,s,'imprint') as put:
        for k,f in enumerate(scene.paper):
            if 12<=f<=39:scene.target=s.update('imprint',cast(s,k,2))
            frame=scene.frame(k)
            put(frame)
            if k in (0,7,10,12,14,16,17,18,20,22,24,26,28,32,33,34,35,38,41,60):
                proof(folder/'imprint.jpg',stills,280+k,frame)
    scene.rush.close()

def epilogue(folder,a):
    from vernal import WIDE,Gift
    from outlook import TRAVEL,Skyward
    s=Studio(*a.size)
    for name,scene,span in [('promise',Gift(s,a.bird,a.refine),range(-36,WIDE)),
                            ('farewell',Skyward(s,a.sky,a.refine),range(len(TRAVEL)))]:
        stills=[]
        with exposure(folder,s,name) as put, exposure(folder,s,name+'-actor') as acting:
            for i in span:
                frame=scene.frame(i)
                put(frame)
                acting(scene.frame(i,plain=True))
                if (i-span.start)%4==0:proof(folder/(name+'.jpg'),stills,i,frame)
        board(folder/(name+'.jpg'),stills,400,4)
        scene.close()

def settings():
    p=argparse.ArgumentParser()
    p.add_argument('folder',type=Path)
    p.add_argument('parts',nargs='+',choices=['prelude','impression','epilogue'])
    p.add_argument('--width',type=int,default=1920)
    p.add_argument('--main',type=int,default=56)
    p.add_argument('--printing',type=int,default=21)
    p.add_argument('--style',type=int,default=4)
    p.add_argument('--refine',type=float,default=.865)
    p.add_argument('--bird',type=int,default=3)
    p.add_argument('--sky',type=int,default=5)
    a=p.parse_args()
    a.size=(a.width,a.width*9//16)
    return a

if __name__=='__main__':
    a=settings()
    a.folder.mkdir(exist_ok=True,parents=True)
    for part in a.parts:
        print(part,flush=True)
        globals()[part](a.folder,a)
        (a.folder/(part+'.json')).write_text(json.dumps(vars(a),default=str,indent=2)+'\n','utf-8')
