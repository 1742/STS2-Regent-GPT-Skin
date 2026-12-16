"""Decode deliveries, check frame counts, source provenance and offline links."""
from study import *
import json,hashlib,re
cuts=json.loads((O/'edit.json').read_text('utf8'))
assert len(cuts)==462 and all(cuts[10+i]['frame']==i for i in range(121))
records={}
for rel,count,rate in [('final/film.mp4',462,24),('actor.mkv',121,24),('compare.mp4',462,24),('slow.mp4',288,12),('acting.mp4',121,24),('stillwind.mp4',168,24)]:
    p=O/rel
    with av.open(str(p)) as c:
        s=c.streams.video[0]
        s.thread_type='AUTO'
        if rel=='final/film.mp4':
            a=c.streams.audio[0]
            assert (s.width,s.height,a.rate,a.channels)==(1920,1080,48000,2)
            assert c.metadata['AIGC']==json.loads((O/'origin.json').read_text('utf8'))['metadata']['AIGC']
        if rel=='actor.mkv':assert s.pix_fmt=='bgra'
        assert s.average_rate==rate
        for i,f in enumerate(c.decode(video=0)):
            assert abs(f.time-i/rate)<.001
            if rel!='actor.mkv':assert f.reformat(120,66,'gray').to_ndarray().mean()>6
        assert i+1==count
        records[rel]=[s.width,s.height,count,rate,hashlib.file_digest(p.open('rb'),'sha256').hexdigest()]
        print(rel,records[rel][:4])
with av.open(str(O/'final/film.mp4')) as c:
    assert 924000<=sum(fr.samples for fr in c.decode(audio=0))<925024
(O/'verified.json').write_text(json.dumps(records,indent=2),'utf8')
import sys
banner='banner' in sys.argv
if banner:
    def signature(path):
        with av.open(str(path)) as c:
            return hashlib.sha256(b''.join(bytes(p) for p in c.demux(audio=0))).hexdigest()
    assert signature(O/'final/film.mp4')==signature(D/'v303/final/film.mp4')
    print('Identical audio payload')
html=Path('design/GPT-execution-crown.html' if banner else 'design/GPT-execution-corona.html').read_text('utf8')
for p in re.findall(r'v\d{3}/[\w./-]+\.(?:mp4|mkv|png|jpg|wav)',html):
    assert (D/p).is_file(),p
contact(O/'final/film.mp4',[0,16,35,43,57,67,73,86,103,108,112,115,130,139,151,156,172,187,202,217,220,227,242,252,263,271,285,301,312,320,336,345,356,380,430,458],'final',304,4)
contact(O/'compare.mp4',([13,35,43,85,335,340,346,352,358,375,390,421] if banner else [105,111,117,129,137,157,172,188,204,217,219,263,282,317,341,397]),'duet',640,2)
