from pathlib import Path
import sys
import imageio_ffmpeg as ff,subprocess,json,cv2 as cv,numpy as np
root=Path('build/c1-motion')
rig=json.loads((root/'rig.json').read_text())
def encode(name,frames,rate=30):
    h,w=frames[0].shape[:2]
    writer=ff.write_frames(str(root/(name+'.mp4')),(w,h),fps=rate,pix_fmt_in='bgr24',codec='libx264',macro_block_size=1,output_params=['-crf','15','-movflags','+faststart'],quality=None)
    writer.send(None)
    for a in frames:writer.send(a.tobytes())
    writer.close()
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',str(root/(name+'.mp4')),'-f','null','-'],check=True)
only=next((m for m in ('attack','skill','guard','command','dispatch','sweep','death','idle') if '--'+m in sys.argv),None)
if not only:
    for name in ['hurt','power','plain']:
        data=[f for f in rig['frames'] if f['mode']==('hurt' if name=='hurt' else 'power')]
        for f in data:
            for key in (['ff'] if name=='hurt' else ['nf','ff']):
                assert f['j'][key]==rig['rest'][key]
        assert data[-1]['j']==data[0]['j']
        frames=[cv.imread(str(root/'stage'/f"{name}{f['i']}.jpg")) for f in data]
        encode(name,([frames[0]]*8+frames+[frames[-1]]*12)*2)
        print(name,len(frames))
    def mini(name,i):
        a=cv.imread(str(root/'stage'/f'{name}{i}.jpg'))
        if name=='hurt':a=a[:,208:1040]
        return cv.resize(a,(round(a.shape[1]*.4),360),interpolation=cv.INTER_AREA)
    frames=[np.hstack([mini('hurt',min(i%38,25)),mini('power',min(i,59))]) for i in range(76)]
    cv.imwrite(str(root/'compare.jpg'),np.hstack([mini('hurt',5),mini('power',21)]))
    gif=subprocess.Popen([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','832x360','-r','15','-i','-','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',str(root/'preview.gif')],stdin=subprocess.PIPE)
    gif.communicate(b''.join(a.tobytes() for a in frames[::2]))
    assert gif.returncode==0
    # Same crop and scale for neutral, recoil and full extension.
    def inspect_frame(mode,i):
        return cv.imread(str(root/'stage'/f'dress{mode}{i}.jpg'))[200:880,310:830]
    cv.imwrite(str(root/'garment.png'),np.hstack([inspect_frame('hurt',0),inspect_frame('hurt',9),inspect_frame('power',24)]))
    encode('garment',[np.hstack([inspect_frame('hurt',min(i%38,25)),inspect_frame('power',min(i,59))]) for i in range(76)]*2)


# Stream long previews without keeping the full idle cycle in memory.
def movie(name,rate,seq):
    subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r',str(rate),'-i','-','-an','-c:v','libx264','-threads','5','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(root/(name+'.mp4'))],input=b''.join(p.read_bytes() for p in seq),check=True)
    subprocess.run([ff.get_ffmpeg_exe(),'-v','error','-xerror','-i',str(root/(name+'.mp4')),'-f','null','-'],check=True)
series=[]
cards=['attack','skill','guard','command','dispatch','sweep']
for m in cards+['landing','death','idle']:
    data=[f for f in rig['frames'] if f['mode']==m]
    seq=[root/'stage'/f"{m}{f['i']}.jpg" for f in data]
    # Airborne feet follow the skirt after lift-off. Keep the grounded test for every other clip.
    grounded=data if m!='death' else [f for f in data if f['t']<=.26]
    assert all(f['j'][key]==rig['rest'][key] for key in ('ff','nf') for f in grounded)
    assert all((root/'stage'/('dress'+p.name)).is_file() for p in seq)
    if not only or m==only:movie(m,50 if m in ('landing','sweep') else 30,seq)
    print(m,len(seq),flush=True)
    if m=='sweep':seq=[seq[round(i*50/30)] for i in range(27)]
    if m in cards:series.extend([seq[0]]*5+seq+[seq[-1]]*12)
    if m=='death':series.extend(seq)
movie('sequence',30,series)
def tile(m,i):
    if m=='sweep':i=round(i*50/30)
    n=len([f for f in rig['frames'] if f['mode']==m])
    im=cv.imread(str(root/'stage'/f'{m}{min(n-1,i)}.jpg'))
    return cv.resize(im[:,252:1002],(250,300),interpolation=cv.INTER_AREA)
tiles=[np.vstack([np.hstack([tile(m,i) for m in row]) for row in [cards[:3],cards[3:]]]) for i in range(0,74,2)]
subprocess.run([ff.get_ffmpeg_exe(),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','750x600','-r','15','-i','-','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',str(root/'cards.gif')],input=b''.join(a.tobytes() for a in tiles),check=True)
