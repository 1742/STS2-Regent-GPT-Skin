"""Long aim during retargeting, clearing the hover and a second cancellation."""
from review import dest,work
from reel import inspect,run_dir,encode,title
import json,sys,re

def check(r,i):
    info=inspect(run_dir(i,f'{r}-sustain'),survey=True)
    log='\n'.join(info['checks'])
    assert info['callbacksMs']==[150.0] and info['contactsMs']==[283.33]
    # The direction tracker sees near, far, no selection, far, near and,
    # after release, a new drag over far. Extra events would mean a flicker.
    direction=[float(t) for t in re.findall(r'sight \d+ vector=\(([0-9.]+),',log)]
    assert [x>900 for x in direction]==[False,True,True,False,True],direction
    f=[int(t) for t in re.findall(r'(?:arrow survey .*?|survey (?:far|away|return|near) |release survey )frame=(\d+)',log)]
    assert [b-a for a,b in zip(f,f[1:])]==[380,342,30,300,388],f
    info['surveyFrames']=[1521+t-f[-1] for t in f]
    assert 'same=True' in log
    return info

def survey(r):
    path=dest/f'r{r}'
    data={i:check(r,i) for i in ['68','75','76']}
    assert len(set(x['frames'] for x in data.values()))==1
    (path/'sustain.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
    inputs=[]
    for i,take in data.items():
        print(i,take['frames'],take['surveyFrames'],take['phases'],flush=True)
        src=['-framerate','60','-i',take['folder']+'/f%05d.jpg']
        encode(src,path/f'sustain-{i}.mp4',16)
        font="fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xffeac1:fontsize=21"
        vf=f"crop=288:324:166:202,scale=384:432:flags=lanczos,pad=388:486:2:54:0x191e30,drawtext={font}:x=(w-tw)/2:y=13:text='{title(i)}'"
        out=work/f'sustained-{r}-{i}.mp4'
        encode(src+['-vf',vf],out,12)
        inputs+=['-i',out]
    encode(inputs+['-filter_complex','hstack=inputs=3:shortest=1'],path/'sustain.mp4')

if __name__=='__main__':survey(int(sys.argv[1]) if len(sys.argv)>1 else 21)
