"""v305 delivery. Only the sky changes. A/B starts at full-film F108, ends at F218."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v305')
from study import *
import json,hashlib,subprocess,imageio_ffmpeg
previous=D/'v304/final/film.mp4'
film=O/'final/film.mp4'
def run(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-loglevel','error','-n',*map(str,args)],check=True)
def audio(p):
    with av.open(str(p)) as c:
        return hashlib.sha256(b''.join(bytes(x) for x in c.demux(audio=0))).hexdigest()
def check():
    assert audio(previous)==audio(film)
    assert (D/'v304/edit.json').read_bytes()==(O/'edit.json').read_bytes()
    metadata=json.loads((D/'v304/origin.json').read_text('utf8'))['metadata']
    for p,n in [(film,462),(O/'compare.mp4',111)]:
        with av.open(str(p)) as c:
            assert c.metadata['AIGC']==metadata['AIGC']
            v=c.streams.video[0]
            v.thread_type='AUTO'
            assert v.average_rate==24 and v.width==1920 and v.height==(1080 if p==film else 540)
            for j,f in enumerate(c.decode(video=0)):
                assert abs(f.time-j/24)<.0001
                if j==177 and p==film:
                    cv.imwrite(str(O/'cover.jpg'),f.to_ndarray(format='bgr24'),[1,96])
            assert j==n-1
    print('Audio packets, AIGC, EDL and frame counts OK')
    frames=[117,124,130,139,154,159,165,169,173,177,181,185,190,195,202,217]
    contact(O/'compare.mp4',[f-108 for f in frames],'new',672,2)
    contact(film,frames,'daybreak',448,3)
def deliver():
    film.parent.mkdir(exist_ok=True)
    flags=['-movflags','+faststart+use_metadata_tags']
    run('-i',O/'locked.mp4','-i',previous,'-map','0:v','-map','1:a','-map_metadata','1','-c','copy',*flags,film)
    side='trim=start_frame=108:end_frame=219,setpts=PTS-STARTPTS,scale=960:540'
    run('-i',previous,'-i',film,'-filter_complex',f'[0:v]{side}[a];[1:v]{side}[b];[a][b]hstack=shortest=1',
        '-an','-r','24','-g','24','-pix_fmt','yuv420p','-c:v','libx264','-crf','14','-map_metadata','0',*flags,O/'compare.mp4')
if __name__=='__main__':
    import sys
    if 'check' not in sys.argv:deliver()
    check()
