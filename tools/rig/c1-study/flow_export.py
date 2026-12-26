from pathlib import Path
import json,subprocess
def publish(out):
    template=Path(__file__).with_name('flow.html').read_text(encoding='utf8')
    import imageio_ffmpeg
    frames=json.loads((out/'frames.json').read_text())
    with (out/'list.txt').open('w') as file:
        for a in frames:
            prefix='../' if a['mode']=='idle' else ''
            print(f"file '{prefix}stage/{a['mode']}{a['i']}.jpg'",file=file)
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-r','30','-f','concat','-safe','0','-i',str(out/'list.txt'),
        '-filter_complex','[0:v]split[a][b];[a]crop=900:900:140:0[full];[b]crop=680:530:184:364,setpts=2*PTS[legs]',
        *[v for tag,rate in [('full',30),('legs',15)] for v in ['-map','['+tag+']','-r',str(rate),'-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(tag+'.mp4'))]]],check=True)
    (out/'index.html').write_text(template.replace('/*frames*/',json.dumps(frames)),encoding='utf8')
