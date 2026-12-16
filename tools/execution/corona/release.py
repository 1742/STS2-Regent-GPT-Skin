"""Video only from locked picture. Sound only from the new effects bus."""
from study import *
import imageio_ffmpeg as ff,subprocess as sp,json
def job(*args):
    sp.run([ff.get_ffmpeg_exe(),'-nostdin','-loglevel','error','-n',*map(str,args)],check=True)
meta=json.loads((O/'origin.json').read_text('utf8'))['metadata']
tags=[v for k in ['AIGC','LvMetaInfo','UserComment','comment'] if k in meta for v in ('-metadata',k+'='+meta[k])]
tags+=['-movflags','+faststart+use_metadata_tags']
params=['-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-preset','fast','-g','24',*tags]
if __name__=='__main__':
    film=O/'final/film.mp4'
    film.parent.mkdir(exist_ok=True)
    import sys
    banner='banner' in sys.argv
    previous=D/'v303/final/film.mp4'
    sound=previous if banner else O/'sound.wav'
    codec=['-c:a','copy'] if banner else ['-c:a','aac','-b:a','320k']
    job('-i',O/'locked.mp4','-i',sound,'-map','0:v:0','-map','1:a:0','-c:v','copy',*codec,*tags,film)
    with av.open(str(film)) as c:
        c.streams.video[0].thread_type='AUTO'
        for i,frame in enumerate(c.decode(video=0)):
            if i==174:
                cv.imwrite(str(O/'cover.jpg'),frame.to_ndarray(format='bgr24'),[1,96])
                break
    skip=0 if banner else 75
    job('-i',previous if banner else files['rift'],'-i',film,'-filter_complex',
        f'[0:v]trim=start_frame={skip}:end_frame={skip+462},setpts=PTS-STARTPTS,scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=shortest=1',
        '-r','24',*params,O/'compare.mp4')
    job('-i',film,'-vf','trim=start_frame=78:end_frame=366,setpts=(PTS-STARTPTS)*2,scale=1280:720','-r','12',*params,O/'slow.mp4')
    job('-f','lavfi','-i','color=c=0x242335:size=1920x1080:rate=24','-i',O/'actor.mkv','-filter_complex',
        '[0:v][1:v]overlay=shortest=1:format=rgb,scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709',*params,O/'acting.mp4')
    for name in ['film','compare','slow','acting','stillwind']:
        with av.open(str(film if name=='film' else O/(name+'.mp4'))) as c:
            v=c.streams.video[0]
            print(name,v.frames,v.average_rate,v.width,v.height,len(c.streams.audio))
            if name!='stillwind':assert c.metadata.get('AIGC')==meta['AIGC']
