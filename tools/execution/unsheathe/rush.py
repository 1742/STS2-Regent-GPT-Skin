"""Make camera and stage views, layout boards for the hand-drawn cels."""
from blocking import TAKES,sample
from playblast import base,sky,mix,slit,SRC,WORK,read,writer,still,np,cv
import argparse,json
TMP=WORK/'unsheathe'
def draw(k,version='v246',test=False,step=1):
    take=TAKES[k]
    path=(TMP/version/'layout') if test else SRC/version/'stage'
    seq=TMP/version
    meta=json.loads((path/(k+'.json')).read_text('utf8'))
    first=read(seq/k/'000.png')
    h,w=first.shape[:2]
    board=[]
    bg=base(w,h)
    out=path/(k+'.mp4')
    if test and out.exists():
        idx=next(i for i in range(1,1000) if not (path/f'{k}-check-{i}.mp4').exists())
        out=path/f'{k}-check-{idx}.mp4'
    if out.exists():raise FileExistsError(str(out))
    with writer(out,(w,h),rate=24/step,crf=14) as put:
        for t in range(0,len(meta['screen']),step):
            im=read(seq/k/f'{t:03}.png')
            yaw,el,bank,r,*_=sample(take['lens'],t)
            s=sky(bg,t,yaw,bank,el/155-sample(take['body'],t)[2]*.15)
            a,b=take['cut']
            final=mix(im,slit(s,t,(a,b),.57,.202,False))
            if take.get('through'):
                from slip import eyelight
                final=eyelight(final,t)
            put(final)
            if t in take['layout'] or test:
                tile=cv.resize(final,(288,162),interpolation=cv.INTER_AREA)
                cv.putText(tile,str(t),(5,16),cv.FONT_HERSHEY_SIMPLEX,.47,(246,233,197),1,cv.LINE_AA)
                board.append(tile)
                if not test:
                    still(path/'layout'/f'{k}-{t:03}.png',mix(im,np.array([67,86,126])))
    cols=5 if test else 4
    while len(board)%cols:board.append(board[-1]*0)
    still(out.with_suffix('.jpg'),np.vstack([np.hstack(board[i:i+cols]) for i in range(0,len(board),cols)]))
    if test:return
    pair=path/(k+'-pair.mp4')
    with writer(pair,(960,270),crf=15) as save:
        for t in range(len(meta['screen'])):
            im=read(seq/k/f'{t:03}.png')
            other=read(seq/(k+'_lock')/f'{t:03}.png')
            small=mix(cv.resize(im,(480,270),interpolation=cv.INTER_AREA),np.array([242,234,224]),True)
            save(np.hstack((small,mix(other,base(480,270)))))
    print(out)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('takes',nargs='+')
    p.add_argument('--version',default='v246')
    p.add_argument('--test',type=int)
    a=p.parse_args()
    for k in a.takes:draw(k,a.version,bool(a.test),a.test or 1)
