"""Build portable review copies from the approved renders. No source overwrites."""
from pathlib import Path
import base64,sys,subprocess,os
import av,cv2 as cv,imageio_ffmpeg as ff
from concurrent.futures import ThreadPoolExecutor

dawn=Path('assets/character/execution/dawn')
src=dawn/'v313'
out=src/'portable'
clips=[('A-arcade','A 星廊 · 5 秒',src/'arcade.mp4',120),
       ('B-aurum','B 落金 · 5 秒',src/'aurum.mp4',120),
       ('AB','两版并排 · 无声',src/'compare.mp4',120),
       ('v312','原入场 · 4 秒',dawn/'v312/entry.mp4',96),
       ('A-film','A 星廊 · 全片',src/'arcade/film.mp4',463),
       ('B-film','B 落金 · 全片',src/'aurum/film.mp4',458)]
def encode(job):
    (name,_,p,n),ext=job
    dst=out/(name+'.'+ext)
    if dst.exists():return
    tmp=out/(name+'.partial.'+ext)
    fmt=['-c:v','libx264','-preset','fast','-crf','17','-profile:v','main','-level:v','4.1',
         '-maxrate','16M','-bufsize','22M','-c:a','aac','-b:a','192k','-movflags','+faststart+use_metadata_tags']
    if ext=='webm':
        fmt=['-vf','scale=1280:-2:flags=lanczos','-c:v','libvpx-vp9','-crf','24','-b:v','0','-deadline','good',
             '-cpu-used','4','-row-mt','1','-tile-columns','2','-c:a','libopus','-b:a','160k']
    subprocess.run([ff.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-n','-i',str(p),
        '-map','0:v:0','-map','0:a:0?','-map_metadata','0','-r','24','-g','24','-pix_fmt','yuv420p',
        *fmt,'-threads','6',str(tmp)],check=True)
    tmp.rename(dst)
    print(dst,dst.stat().st_size,flush=True)

def check():
    for name,_,p,n in clips:
        with av.open(str(p)) as c:tag=c.metadata['AIGC']
        for ext in ['webm','mp4']:
            with av.open(str(out/(name+'.'+ext))) as c:
                assert {k.upper():v for k,v in c.metadata.items()}['AIGC']==tag
                s=c.streams.video[0]
                s.thread_type='AUTO'
                assert s.width==(1280 if ext=='webm' else 1920)
                assert len(c.streams.audio)==int(name!='AB')
                assert sum(1 for _ in c.decode(video=0))==n
            if name!='AB':
                with av.open(str(out/(name+'.'+ext))) as c:
                    assert abs(sum(f.samples for f in c.decode(audio=0))-n*2000)<1025

def encode_all():
    out.mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(encode,[(c,ext) for ext in ('webm','mp4') for c in clips]))
    check()

def offline():
    # Deliberately no script, fetch, media sidecar or remote host. Native controls also
    # work when an editor strips scripts. Preload none prevents six decoders starting.
    page=['''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>碎星开天 · 两版入场</title>
    <style>
    body{margin:0 auto;background:#0d0d16;color:#fff4da;font:16px/1.6 system-ui;max-width:1440px;padding:2vw}
    header{display:flex;align-items:baseline;gap:1.4em;flex-wrap:wrap;border-bottom:1px solid #6c593a}
    h1{font:30px serif;letter-spacing:4px;margin:12px 0}small{color:#dcc488;letter-spacing:2px}
    main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 20px}
    h2{font-size:16px;font-weight:500;margin:16px 0 6px}
    video{display:block;width:100%;aspect-ratio:16/9;background:#040405;object-fit:contain}
    section:nth-child(3) video{aspect-ratio:32/9}
    section:nth-child(3),section:nth-child(4){grid-column:1/-1}
    section:nth-child(4){max-width:720px;width:100%;justify-self:center}
    @media(max-width:780px){main{display:block}}
    </style><header><h1>碎星开天</h1><small>LORD　 /　 313　 ·　 离线放映</small></header><main>''']
    for j,(name,title,_,_) in enumerate(clips):
        clip=out/(name+'.webm')
        with av.open(str(clip)) as c:
            still=next(f for i,f in enumerate(c.decode(video=0)) if i==(20 if j==3 else 11))
            pixels=still.to_ndarray(format='bgr24')
        thumb=cv.imencode('.jpg',pixels,[1,88])[1]
        (out/(name+'.jpg')).write_bytes(thumb.tobytes())
        img=base64.b64encode(thumb).decode()
        data=base64.b64encode(clip.read_bytes()).decode()
        page.append(f'<section><h2>{title}</h2><video controls playsinline preload="none" '
                    f'aria-label="{title}" poster="data:image/jpeg;base64,{img}" '
                    f'src="data:video/webm;base64,{data}"></video></section>')
    for name,rows in [('index',page[:3]),('all',page)]:
        (out/(name+'.html')).write_text('\n'.join(rows+['</main></html>']),'utf8')

def gifs():
    for name,_,p,_ in clips[:2]:
        gif=out/(name+'.gif')
        if gif.exists():continue
        subprocess.run([ff.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-n',
            '-i',str(p),'-filter_complex','trim=end_frame=60,scale=640:360:flags=lanczos,split[m][n];'
            '[m]palettegen=stats_mode=full[p];[n][p]paletteuse=dither=bayer:bayer_scale=3',
            '-loop','0',str(gif)],check=True)

if __name__=='__main__':
    if 'page' not in sys.argv:encode_all()
    offline()
    gifs()
