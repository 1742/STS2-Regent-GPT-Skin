"""Measure 4:2:0 Theora against the same four verified YUV streams as A and B."""
import subprocess as sp
import sys
import struct
import zlib
import numpy as np
from av1 import out, ff, raw, measure, report

def restore_repeats(video,src,count, *, near_repeats=()):
    # FFmpeg omits zero-byte Theora packets. Restore them only at gaps
    # between complete packets. Default to identical input planes.
    data=video.read_bytes()
    raw=np.memmap(src,mode='r',dtype=np.uint8).reshape(count,-1)
    rev=bytes(int(f'{i:08b}'[::-1],2) for i in range(256))
    pages=[]
    def append(page):
        page=bytearray(page)
        struct.pack_into('<II',page,18,len(pages),0)
        crc=zlib.crc32(page.translate(rev),0xffffffff)^0xffffffff
        page[22:26]=crc.to_bytes(4,'big').translate(rev)
        pages.append(page)
    offset=last=boundary=previous=0
    pending=[]
    while offset<len(data):
        if data[offset:offset+4]!=b'OggS': raise ValueError(video)
        laces=data[offset+27:offset+27+data[offset+26]]
        end=offset+27+len(laces)+sum(laces)
        granule=struct.unpack_from('<q',data,offset+6)[0]
        if granule>0:
            n=(granule>>6)+(granule&63)
            gap=n-last-sum(x<255 for x in laces)
            if gap:
                if not 0<gap<64 or laces[-1]==255 or not boundary: raise ValueError(video)
                for i in range(last,last+gap):
                    if np.array_equal(raw[i-1],raw[i]):
                        continue
                    if i in near_repeats:
                        # Theora can quantize a tiny residual to an empty packet.
                        delta = np.abs(raw[i].astype(np.int16) - raw[i-1])
                        if np.count_nonzero(delta) <= 900 and delta.max() <= 26 and delta.mean() < .0005:
                            continue
                    raise ValueError((video,i))
                header=bytearray(data[boundary:boundary+27])
                if header[5]!=0: raise ValueError('Unexpected Ogg continuation')
                struct.pack_into('<q',header,6,previous+gap)
                header[26]=gap
                append(header+bytes(gap))
            previous=granule
            last=n
        if granule<0:
            pending.append(data[offset:end])
        else:
            for page in pending: append(page)
            append(data[offset:end])
            boundary=end
            pending=[]
        offset=end
    if last!=count or pending: raise ValueError(video)
    video.write_bytes(b''.join(pages))

def run(q):
    dest=out/f'theora-{q}'
    dest.mkdir(exist_ok=True)
    results=[]
    size=0
    for section,count in [('astra.loop',54),('astra.start',207),('lord.loop',168),('lord.start',410)]:
        src=out/(section+'.yuv')
        if src.stat().st_size!=count*1920*1620: raise ValueError(src)
        video=dest/(section+'.ogv')
        if '--measure' not in sys.argv:
            sp.run(ff+raw+['-pix_fmt','yuv420p','-i',str(src),'-an','-c:v','libtheora','-q:v',str(q),
                '-g','48','-pix_fmt','yuv420p',str(video)],check=True)
        restore_repeats(video,src,count)
        result=measure(src,video,count)
        np.savetxt(dest/(section+'.csv'),result,delimiter=',',header='mse_y,ssim_y')
        report(video.name,[result],video.stat().st_size)
        size+=video.stat().st_size
        results.append(result)
    report(dest.name,results,size)

if __name__=='__main__':
    for arg in sys.argv[1:]:
        if arg.isdigit():run(int(arg))
