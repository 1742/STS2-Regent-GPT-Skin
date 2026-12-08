import fs from 'node:fs';
// Match the shared BC7 frame loader. Keep a transparent border for filtering.
export function writer(dir,C,c,reset){
 const index=dir+'/blade.tsv',g=c.getContext('2d');
 if(reset)fs.writeFileSync(index,'');
 return (id,x,y,paint,ax=x,ay=y)=>{
  g.clearRect(0,0,c.width,c.height);g.save();g.translate(x,y);paint();g.restore();
  let l=c.width,r=-1,t=c.height,b=-1;
  const data=c.data();
  for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
   if(!data[k])continue;
   l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j
  }
  if(r<0)l=r=t=b=0;
  const w=(r-l+8)&~3,h=(b-t+8)&~3,tile=C(w,h),file='blade'+id+'.sheet';
  tile.getContext('2d').drawImage(c,2-l,2-t);
  fs.writeFileSync(dir+'/'+file,tile.toBuffer('image/png'));
  fs.appendFileSync(index,[0,id,file,l-2-ax,t-2-ay,1,0,w,h].join('\t')+'\n')
 }
}
