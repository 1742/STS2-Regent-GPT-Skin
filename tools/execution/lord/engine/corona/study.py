from pathlib import Path
import os
import av,cv2 as cv,numpy as np
D=Path('assets/character/execution/dawn')
O=Path(os.environ.get('CORONA_OUT', D/'v303'))
R=O/'review'
R.mkdir(exist_ok=True,parents=True)
files=dict(old=D/'v156/print/film.mp4',rift=D/'v225/match/film.mp4',light=D/'v291/edit/film.mp4',lord=D/'v302/seedance-2.5.mp4',sky=Path('references/execution/heolstor/开天.mp4'))
def contact(p,frames,n,w,cols,out=R):
 h=w*9//(32 if p.name=='compare.mp4' else 16)
 frames=list(frames)
 sheet=np.zeros(((h+1)*((len(frames)+cols-1)//cols),cols*(w+1),3),np.uint8)
 with av.open(str(p)) as c:
  c.streams.video[0].thread_type='AUTO'
  for i,f in enumerate(c.decode(video=0)):
   if i in frames:
    j=frames.index(i);y,x=divmod(j,cols);y*=h+1;x*=w+1
    a=f.reformat(w,h,'bgr24').to_ndarray()
    cv.putText(a,str(i),(4,14),0,.4,(10,10,10),2,cv.LINE_AA);cv.putText(a,str(i),(4,14),0,.4,(255,255,255),1,cv.LINE_AA)
    sheet[y:y+h,x:x+w]=a
   if i>=max(frames):break
 cv.imwrite(str(out/(n+'.jpg')),sheet,[1,93])
if __name__=='__main__':
 for n,l,w in [('lord',range(0,121,3),224),('light',range(0,129,6),208),('old',range(0,505,15),224),('rift',range(0,542,15),224),('sky',[30,90,120,150,170,177,180,184,190,195,200,210,220,240,252,263,278,289,313,335],272)]:
  contact(files[n],l,n,w,5)
 for n,i in [('shot',335),('tarot',405),('overgrowth',350)]:contact(Path('references/execution/claude')/(n+'.mp4'),[i],n,512,1)
 with av.open(str(files['lord'])) as c:
  print(c.metadata,[(i,round(f.time,5)) for i,f in enumerate(c.decode(video=0)) if i<5 or i>92])
