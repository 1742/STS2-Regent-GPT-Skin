"""Check decoded picture counts, audio onset alignment and quiet hold."""
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import correlate
import numpy as np
import av
import cv2

root=Path("assets/character/execution/echo/v001")
def wav(name):
    sr,x=wavfile.read(root/(name+".wav"))
    assert sr==48000 and x.shape[1]==2
    return x.astype(float).mean(axis=1)/32768
sky=wav("sky")
tail=wav("return")
for name,count,anchors in [('full',388,[340]),('auto',576,[528]),('compare',84,[36]),('cases',245,[36,120,204])]:
    file=root/(name+'.mp4')
    with av.open(str(file)) as v:
        assert v.streams.video[0].average_rate==24
        assert v.streams.audio[0].rate==48000 and v.streams.audio[0].channels==2
        n=0
        for i,f in enumerate(v.decode(video=0)):
            assert f.pts*f.time_base*24==i
            n+=1
            if name in ['full','auto'] and i==anchors[0]+25:
                ref=cv2.imread(str(root/'rewards.png'))
                assert cv2.absdiff(ref,f.to_ndarray(format='bgr24')).mean()<6
        assert n==count
    with av.open(str(file)) as v:
        pcm=np.concatenate([f.to_ndarray() for f in v.decode(audio=0)],axis=1)
    assert abs(pcm.shape[1]-count*2000)<1025
    x=pcm.mean(axis=0)
    def sync(k,sound):
        left=max(0,k*2000-2000)
        section=x[left:k*2000+len(sound)+2000]
        lag=int(correlate(section,sound,mode='valid').argmax())
        peak=float(np.corrcoef(section[lag:lag+len(sound)],sound)[0,1])
        offset=lag+left-k*2000
        assert peak>.72 and abs(offset)<1800,(k,peak,offset)
        return (round(offset/48,1),round(peak,3))
    print(name,n,'frames, peak dBFS',round(20*np.log10(abs(pcm).max()),2),'exit (ms, correlation)',[sync(k,tail) for k in anchors])
    if name in ['full','auto']:
        print('main onset',sync(0,sky))
        blank=x[13*48000:anchors[0]*2000-2000]
        assert abs(blank).max()<.0001
        print('quiet hold verified',len(blank)/48000)
