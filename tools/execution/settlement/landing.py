"""Rebuild F200-242 only. Preserve all original Ogg pages through F199."""
import argparse,hashlib,struct,subprocess as sp,zlib
import imageio_ffmpeg
from layers import root,lord
ff=[imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y']
base=root/'build/c1-local/content/GPTRegent/lord.start.ogv'
d=root/'build/lord-blade/landing'
rev=bytes(int(f'{i:08b}'[::-1],2) for i in range(256))
def pages(data):
    pos=0
    while pos<len(data):
        assert data[pos:pos+4]==b'OggS'
        lace=data[pos+27:pos+27+data[pos+26]]
        end=pos+27+len(lace)+sum(lace)
        yield bytearray(data[pos:end]),sum(n<255 for n in lace)
        pos=end
    assert pos==len(data)
def join():
    old=base.read_bytes()
    assert hashlib.sha256(old).hexdigest()=='0fa4c389635fb1d425a24a3ba2aad2d5b9f2ba05a378843a71ffb013cb1fae23'
    result=[];count=0
    for p,n in pages(old):
        result.append(p);count+=n
        if count>=203:break
    assert count==203 and struct.unpack_from('<q',p,6)[0]==12611
    part=list(pages((d/'tail.ogv').read_bytes()))
    for i in (0,1):
        a,b=result[i],part[i][0]
        assert a[27:]==b[27:],i
    for p,n in part[2:]:
        granule=struct.unpack_from('<q',p,6)[0]
        count+=n
        if granule>0:
            assert (granule>>6)+(granule&63)==count-203
            struct.pack_into('<q',p,6,granule+200*64)
        p[14:18]=old[14:18]
        struct.pack_into('<II',p,18,len(result),0)
        crc=zlib.crc32(p.translate(rev),0xffffffff)^0xffffffff
        p[22:26]=crc.to_bytes(4,'big').translate(rev)
        result.append(p)
    assert count==246 and result[-1][5]&4
    movie=b''.join(result)
    (d/'lord.start.ogv').write_bytes(movie)
    print(len(movie),hashlib.sha256(movie).hexdigest())
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--reuse',action='store_true')
    args=parser.parse_args()
    d.mkdir(exist_ok=True,parents=True)
    if not args.reuse:lord(d,True,finish='landing')
    with sp.Popen(ff+['-f','rawvideo','-s','1920x1080','-r','24','-pix_fmt','rgba','-i','-','-an','-pix_fmt','yuv420p','-c:v','libtheora','-q:v','8','-g','48',str(d/'tail.ogv')],stdin=sp.PIPE) as enc:
        for j in range(43):
            data=(d/f'tail-{j}.rgba').read_bytes()
            assert len(data)==1920*1080*4
            enc.stdin.write(data)
        enc.stdin.close()
        if enc.wait():raise RuntimeError('Theora export')
    join()
