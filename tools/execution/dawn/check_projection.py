"""Compare actual 1:1 Godot grabs to the full RGB film with the same opening and target."""
from cinema import WORK,SRC,np,cv,video,read,still,board
from pathlib import Path
import csv, json, argparse
from export import picture

def compare(pack,master,folder,out):
    info=json.loads((pack/'reel.json').read_text('utf-8'))
    # Since plate 16, the iris is empty one exposure earlier. Frame 319 is
    # pure paper. Require the exact list, not just the number of exposures.
    last=319 if info['printing']>=16 else 320
    assert info['maps']=={**{str(i):1 for i in range(14)},**{str(i):2 for i in range(292,last)}}
    proofs=[]
    rows=[]
    summary={}
    out.mkdir(exist_ok=False,parents=True)
    for i,frame in enumerate(video(master/'scene.mkv')):
        field=info['maps'].get(str(i),0)
        case=('printed','forest','impression')[field]
        # Check EVERY mapped cell PLUS background-only controls in between.
        if not field and i%21!=0 and i not in (14,15,284,291,319,320,321,340):continue
        show=picture(folder,i)
        assert frame.shape==show.shape
        plain=read(pack/'rgb'/f'{i:03}.jpg')
        visible=None
        area=0.
        local=0.
        if field:
            data=read(pack/'map'/f'{i:03}.png')
            assert data.dtype==np.uint8 and data.shape[:2]==frame.shape[:2]
            visible=data[:,:,2]>5
            area=visible.mean()
            if field==2:
                assert np.max(data[:,:,3])<=10
            if area:
                local=float(cv.absdiff(show,frame)[visible].mean())
        err=cv.absdiff(show,frame)
        # Judge the outline separately at a 1-pixel radius. Maps interpolate the live actor.
        perceptual=cv.absdiff(cv.GaussianBlur(show,(5,5),1.),cv.GaussianBlur(frame,(5,5),1.))
        hist=np.bincount(err.ravel(),minlength=256)
        p99=int(np.searchsorted(hist.cumsum(),hist.sum()*.99))
        change=cv.absdiff(plain,show)
        row=(i,case,area,err.mean(),local,p99,perceptual.mean(),(perceptual.max(axis=2)>48).mean(),
             (change.max(axis=2)>64).mean(),cv.PSNR(frame,show))
        rows.append(row)
        if i in (0,5,9,12,14,180,294,297,301,309,313,314,316,318,320):
            for k,img in enumerate([frame,show,np.minimum(err.astype(float)*5.,255.).astype('uint8')]):
                proofs.append((f'{i} {["master","runtime","5x delta"][k]}',cv.resize(img,(512,288),interpolation=cv.INTER_AREA)))
    with open(out/'error.csv','w',encoding='utf-8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['frame','case','map area','MAE','MAE in map','p99','blur MAE','err48 ratio','live64 ratio','PSNR'])
        w.writerows(rows)
    board(out/'projection.jpg',proofs,345,3)
    for kind in ['printed','forest','impression']:
        sub=[a for a in rows if a[1]==kind]
        worst=max(sub,key=lambda r:r[3])
        print(kind,len(sub),'mean',round(np.mean([a[3] for a in sub]),3),'max',round(worst[3],3),'at',worst[0],
              'largest blur delta area %.4f'%max(item[7] for item in sub),flush=True)
        assert len(sub)=={'printed':len(sub),'forest':14,'impression':last-292}[kind]>0
        summary[kind]=dict(count=len(sub),mae=np.mean([a[3] for a in sub]),worst_mae=worst[3],worst_frame=worst[0])
    (out/'measurement.json').write_text(json.dumps(summary,indent=2)+'\n','utf-8')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('version')
    p.add_argument('proof')
    p.add_argument('dest',type=Path)
    a=p.parse_args()
    compare(SRC/a.version/'exhibit',WORK/a.version,WORK/'tests'/a.proof,a.dest)
