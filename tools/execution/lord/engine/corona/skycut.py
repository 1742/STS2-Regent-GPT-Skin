"""Print only the changed GOPs. Copy v309 packets on both sides of the sky shot."""
from fixedsky import *
from irisprint import audio
import hashlib

old=D/'v309/final/film.mp4'
patch=O/'sky-gop.mp4'
first,stop=92,196
opts=['-movflags','+faststart+use_metadata_tags']

def expose():
    Sail.verify()
    g=Local(1920)
    try:
        with writer(patch,g.s.size,crf=12) as put:
            for i,a in g.flow(first,stop-1):put(a)
        g.audit('exposure')
    finally:g.close()

def join():
    film.parent.mkdir(exist_ok=True)
    if film.exists():raise FileExistsError(film)
    with av.open(str(old)) as src0,av.open(str(patch)) as src1:
        a,b=[c.streams.video[0] for c in (src0,src1)]
        assert a.codec_context.extradata==b.codec_context.extradata
        assert a.time_base==b.time_base and a.average_rate==b.average_rate==24
        assert b.frames==stop-first
        tick=int(1/a.time_base/24)
        packets=iter(p for p in src1.demux(b) if p.dts is not None)
        with av.open(str(film),'w',options={'movflags':'+faststart+use_metadata_tags','movie_timescale':'48000'}) as dst:
            dst.metadata.update(src0.metadata)
            vs=dst.add_stream_from_template(a)
            au=dst.add_stream_from_template(src0.streams.audio[0])
            for pkt in src0.demux():
                if pkt.dts is None:continue
                if pkt.stream.type=='video':
                    if pkt.pts in (first*tick,stop*tick):assert pkt.is_keyframe
                    if first*tick<=pkt.pts<stop*tick:
                        p=next(packets)
                        p.pts+=first*tick
                        p.dts+=first*tick
                        assert p.dts==pkt.dts
                        pkt=p
                    pkt.stream=vs
                else:pkt.stream=au
                dst.mux(pkt)
            assert next(packets,None) is None

def previews():
    # F099–218. Include the swing before and the print after the opening.
    part='trim=start_frame=99:end_frame=219,setpts=PTS-STARTPTS'
    encode=['-an','-c:v','libx264','-preset','fast','-g','24','-pix_fmt','yuv420p','-crf','14','-map_metadata','0',*opts]
    run('-i',film,'-vf',part,'-r','24',*encode,O/'sky.mp4')
    run('-i',film,'-vf',part+',setpts=PTS*2','-r','12',*encode,O/'slow.mp4')
    x=part+',scale=960:540'
    run('-i',old,'-i',film,'-filter_complex',f'[0:v]{x}[a];[1:v]{x}[b];[a][b]hstack=shortest=1',
        '-r','24',*encode,O/'compare.mp4')

def hashes(path):
    with av.open(str(path)) as c:
        s=c.streams.video[0]
        s.thread_type='AUTO'
        return [hashlib.sha256(f.to_ndarray()).digest() for f in c.decode(s)]

def verify():
    with av.open(str(old)) as a,av.open(str(film)) as b:
        for k in ('AIGC','LvMetaInfo','UserComment','comment'):
            assert a.metadata[k]==b.metadata[k]
        assert abs(float(b.streams.audio[0].time_base*b.streams.audio[0].duration)-439/24)<.002
    assert audio(old)==audio(film)
    for file,n,fps,h in [(film,439,24,1080),(O/'compare.mp4',120,24,540),(O/'sky.mp4',120,24,1080),(O/'slow.mp4',120,12,1080)]:
        with av.open(str(file)) as c:
            s=c.streams.video[0]
            assert s.width==1920 and s.height==h and s.average_rate==fps
            s.thread_type='AUTO'
            for i,fr in enumerate(c.decode(s)):
                assert abs(fr.time-i/fps)<.0001
                if i==150 and file==film:cv.imwrite(str(O/'cover.jpg'),fr.to_ndarray(format='bgr24'),[1,96])
            assert i==n-1
    x,y=map(hashes,(old,film))
    assert x[:first]==y[:first] and x[stop:]==y[stop:]
    print('439 frames. Identical decoded prefix and print through end. Identical AAC.')
    contact(film,[99,107,112,117,123,130,135,141,147,151,157,165,170,175,179,186,195,196],'sky',384,3)
    rows=[]
    with av.open(str(O/'compare.mp4')) as c:
        for n,f in enumerate(c.decode(video=0),99):
            if n not in (117,130,141,151,165):continue
            row=f.reformat(1024,288,'bgr24').to_ndarray()
            for x,label in [(8,'v309'),(520,'v310')]:
                cv.putText(row,f'{label}  F{n}',(x,21),0,.5,(0,0,0),3,cv.LINE_AA)
                cv.putText(row,f'{label}  F{n}',(x,21),0,.5,(255,255,255),1,cv.LINE_AA)
            rows.append(row)
    cv.imwrite(str(R/'parallel.jpg'),np.vstack(rows),[1,96])

if __name__=='__main__':
    assert O.resolve()!=(D/'v309').resolve()
    if 'check' not in sys.argv:
        if 'join' not in sys.argv:expose()
        join()
        previews()
    verify()
