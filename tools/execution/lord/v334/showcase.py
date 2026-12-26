"""Refresh the current public examples. Leave the v333 tutorial comparison intact."""
from pathlib import Path
import subprocess, tempfile, shutil
from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image
root=Path(__file__).resolve().parents[4]
show=root/'发布展示'
guide=show/'处决动画教程'
film=root/'design/execution/lord/v334/Marquee.mp4'
live=root/'assets/game/0.2.81/lord.png'
def encode(src,*args):
    subprocess.run([get_ffmpeg_exe(),'-loglevel','error','-i',src,*args],check=True)
with tempfile.TemporaryDirectory(dir=root/'build') as folder:
    d=Path(folder)
    pic=d/'lord-v334.jpg'
    motion=d/'lord-v334.webp'
    encode(live,'-frames:v','1','-pix_fmt','yuvj444p','-q:v','1',pic)
    encode(film,'-an','-vf','fps=12,scale=640:360:flags=lanczos','-c:v','libwebp',
           '-quality','84','-compression_level','4','-loop','0',motion)
    with Image.open(motion) as im:
        print(im.size,im.n_frames,motion.stat().st_size)
        assert im.size==(640,360) and im.n_frames==218
        for j in range(im.n_frames):
            im.seek(j)
            im.load()
    shutil.copyfile(pic,show/'08-碎星开天结算.jpg')
    for path in (pic,motion,film):
        shutil.copyfile(path,guide/('lord-v334'+path.suffix))
