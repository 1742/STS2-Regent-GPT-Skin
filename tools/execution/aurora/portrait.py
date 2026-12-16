"""v275. 1080p premultiplied 8-bit RGBA negative. No sky, grading, light or cut.
Use FFmpeg, not OpenCV VideoCapture (which discards the matte).
"""
from prism import *
from contextlib import contextmanager
import subprocess
HD=(1920,1080)
CLEAR=SRC/'v275'/'negative'/'body.mkv'

@contextmanager
def rgba_movie(path,size=HD):
    path=Path(path)
    path.parent.mkdir(exist_ok=True,parents=True)
    if path.exists():raise FileExistsError(path)
    cmd=[FF,'-nostdin','-loglevel','error','-n','-f','rawvideo','-pix_fmt','rgba',
        '-s','%dx%d'%size,'-r','24','-i','-','-an','-c:v','ffv1','-level','3',
        '-pix_fmt','bgra','-metadata:s:v:0','ALPHA_MODE_TEXT=premultiplied sRGB',str(path)]
    proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    def put(image):
        assert image.dtype==np.uint8 and image.shape==(*size[::-1],4)
        proc.stdin.write(np.ascontiguousarray(image).data)
    try:yield put
    finally:
        proc.stdin.close()
        if proc.wait():raise subprocess.CalledProcessError(proc.returncode,cmd)

def read_rgba(path=CLEAR,first=0,last=128,size=HD):
    cmd=[FF,'-loglevel','error','-nostdin','-i',str(path),'-vf',
         f'trim=start_frame={first}:end_frame={last+1}','-f','rawvideo','-pix_fmt','rgba','-']
    proc=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    try:
        for i in range(first,last+1):
            raw=proc.stdout.read(size[0]*size[1]*4)
            yield np.frombuffer(raw,'uint8').reshape(*size[::-1],4)
        if proc.stdout.read(1) or proc.wait():raise IOError(path)
    finally:
        if proc.poll() is None:proc.kill()
        proc.stdout.close()
        proc.wait()

def portrait(path=CLEAR):
    rows=sheet_hd()
    s=film.studio(HD)
    develop(news(rows))
    digests=[]
    with Reel(news(rows)) as lib,rgba_movie(path) as put:
        for r in rows:
            art=hand(s,lib,r)
            put(art)
            digests.append(hashlib.sha256(art).hexdigest())
    print('Verifying alpha plate',flush=True)
    assert digests==[hashlib.sha256(x).hexdigest() for x in read_rgba(path)]
    path.with_suffix('.json').write_text(json.dumps(dict(fps=24,size=HD,alpha='premultiplied sRGB',
        sharp=.88,track=TRACK,rows=rows,sha256_rgba=digests),indent=1),'utf8')
    print(len(digests),'lossless RGBA frames verified',flush=True)
if __name__=='__main__':portrait()
