"""Indexed media for the isolated Godot application. Records use the existing
execution convention: a u32LE length for each blob followed by those blobs.
There is no GDScript, executable content or captured battle in the stream.
Use only the unprojected, lossless RGB master. Arguments are independent
of the files of either released game skin.
"""
from pathlib import Path
import hashlib,struct,csv,sys,shutil,json,argparse
from cinema import WORK,SRC,cv,np,video
from emulsion import encode
from concurrent.futures import ThreadPoolExecutor
from collections import deque

def format_for(preset,n,chapter):
    # Avoid chroma subsampling on the two-tone engravings and the sword.
    if preset=='index':return ('copy',97)
    if preset=='light':
        if chapter=='ink':return ('444',91)
        if 87<=n<129:return ('444',89)
        return ('webp',89 if n<280 else 86)
    if preset=='studio':
        if chapter=='ink':return ('444',94)
        return ('444',90)
    if preset=='field':
        if chapter=='ink':return ('444',91)
        if n<35 or 118<=n<=138 or 206<=n<229:return ('444',89)
        return ('444',85)
    raise ValueError('Unknown quality profile')

def mask(source,n):
    raw=(source/'map'/('%03d.png'%n)).read_bytes()
    f=cv.imdecode(np.frombuffer(raw,np.uint8),cv.IMREAD_UNCHANGED)
    ok,res=cv.imencode('.png',f,[cv.IMWRITE_PNG_COMPRESSION,6])
    if not ok or not np.array_equal(f,cv.imdecode(res,cv.IMREAD_UNCHANGED)):raise ValueError(n)
    return res.tobytes() if len(res)<len(raw) else raw

def develop(plate,n,source,policy,has_map):
    mode,q=policy
    if mode=='copy':block=(source/'rgb'/('%03d.jpg'%n)).read_bytes()
    else:block=encode(plate,q,mode).tobytes()
    ref=cv.imdecode(np.frombuffer(block,np.uint8),cv.IMREAD_COLOR)
    screen=cv.cvtColor(ref,cv.COLOR_BGR2RGB)
    diff=cv.absdiff(plate,screen)
    md=round(float(np.mean(diff)),4)
    quality=round(cv.PSNR(plate,screen),2)
    a=cv.Canny(cv.cvtColor(plate,cv.COLOR_RGB2GRAY),54,139)
    edges=cv.dilate(a,np.ones((3,3),np.uint8))
    edge=round(float(np.mean(cv.mean(diff,mask=edges)[:3])),4)
    data=mask(source,n) if has_map else b''
    stats=(n,mode,q,len(block),len(data),quality,md,edge)
    return block,data,stats

def generate(master,source,entries,info,pack):
    jobs=deque()
    with ThreadPoolExecutor(max_workers=4) as pool:
        for n,rgb in enumerate(video(master)):
            line=entries[n]
            assert int(line['cell'])==n
            assert rgb.shape==(info['size'][1],info['size'][0],3)
            opt=format_for(pack,n,line['chapter'])
            jobs.append(pool.submit(develop,rgb,n,source,opt,str(n) in info['maps']))
            if len(jobs)>=6:yield jobs.popleft().result()
        while jobs:yield jobs.popleft().result()

def write_one(out,folder,master,profile):
    p=Path(out)
    p.mkdir(exist_ok=False,parents=True)
    path=p/'lord.bin'
    info=json.loads((folder/'reel.json').read_text('utf-8'))
    with (folder/'reel.csv').open(encoding='utf-8') as f:entries=list(csv.DictReader(f))
    count=info['count']+len(info['maps'])+2
    sizes=[]
    chunks=[]
    exposure=[]
    def add(stream,data,kind,n):
        sizes.append(len(data))
        chunks.append((len(chunks),kind,n,stream.tell(),len(data),hashlib.sha256(data).hexdigest()))
        stream.write(data)
    with path.open('xb') as stream:
        stream.write(bytes(4*count))
        for blob,data,row in generate(master,folder,entries,info,profile):
            n=row[0]
            if n%72==0:print(n,profile,round(stream.tell()/1024/1024,2),'MiB',flush=True)
            add(stream,blob,'webp' if row[1]=='webp' else 'jpeg',n)
            if data:add(stream,data,'map',n)
            exposure.append(row)
        for name in ('die','leaf'):add(stream,(SRC/'v017/card'/(name+'.png')).read_bytes(),name,-1)
        if len(sizes)!=count:raise ValueError('Wrong record count')
        stream.seek(0)
        stream.write(struct.pack('<%dI'%count,*sizes))
    # Check the exact format after reopening, including indexed navigation.
    with path.open('rb') as stream:
        header=struct.unpack('<%dI'%count,stream.read(4*count))
        if list(header)!=sizes:raise IOError(path)
        for j,kind,n,at,size,digest in chunks:
            assert stream.tell()==at and header[j]==size
            assert hashlib.sha256(stream.read(size)).hexdigest()==digest
        assert stream.read(1)==b''
    puts={'directory.csv':(['index','kind','cell','offset','bytes','sha256'],chunks),
          'transfer.csv':(['cell','codec','q','bytes','map','psnr','mae','contours'],exposure)}
    for name,(fields,rows) in puts.items():
        with (p/name).open('w',encoding='utf-8',newline='') as f:
            ledger=csv.writer(f)
            ledger.writerow(fields)
            ledger.writerows(rows)
    info['stream']={'filename':path.name,'chunks':len(sizes),'profile':profile,
        'size':path.stat().st_size,'sha256':hashlib.file_digest(path.open('rb'),'sha256').hexdigest(),
        'rgb':['jpeg','webp'] if profile=='light' else ['jpeg'],'map':'png','card':['die','leaf']}
    for name in ['dawn.wav','parting.wav']:shutil.copyfile(folder/name,p/name)
    (p/'reel.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n','utf-8')
    print(path,info['stream'],flush=True)
    print('PSNR/MAE/Contours',np.mean(np.array([r[5:] for r in exposure]),axis=0))

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('label',help='The source v-number, e.g. v070')
    parser.add_argument('dest',help='Fresh output folder, e.g. .../v070/stream')
    parser.add_argument('--profile',default='studio',choices=['index','studio','field','light'])
    parser.add_argument('--master',type=Path)
    args=parser.parse_args()
    cv.setNumThreads(1)
    write_one(args.dest,SRC/args.label/'exhibit',args.master or WORK/args.label/'empty.mkv',args.profile)
