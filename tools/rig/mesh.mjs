import fs from 'node:fs';
// Rectangular grid with boundary vertices first (Spine hull convention).
// Each vertex interpolates two adjacent chain joints in setup space.
export function mesh(p,B){
 const chains={hair_back:['head','hair1','hair2','hair3','hair4'],tail:['tail1','tail2','tail3','tail4'],skirt_near:['skirtL','skirtL2','skirtL3'],skirt_front:['skirtM','skirtM2','skirtM3'],skirt_far:['skirtR','skirtR2','skirtR3'],bodice:['chest','spine','hip']};
 const chain=chains[p.name];if(!chain&&!p.weights)return null;
 const spacing=p.spacing??66,cols=Math.max(3,Math.ceil(p.w/spacing)),rows=Math.max(4,Math.ceil(p.h/spacing));
 const grid=[],ids=new Map(),push=(x,y)=>{ids.set(y*(cols+1)+x,grid.length);grid.push([x,y])};
 for(let x=0;x<cols;x++)push(x,0);
 for(let y=0;y<rows;y++)push(cols,y);
 for(let x=cols;x>0;x--)push(x,rows);
 for(let y=rows;y>0;y--)push(0,y);
 const hull=grid.length;
 for(let y=1;y<rows;y++)for(let x=1;x<cols;x++)push(x,y);
 const uvs=[],vertices=[],triangles=[],names=Object.keys(B);
 for(const [i,j] of grid){
  const u=i/cols,v=j/rows,x=p.x+u*p.w,y=p.y+v*p.h;uvs.push(u,v);
  if(p.weights){
   const links=Object.entries(p.weights(x,y)).filter(([,w])=>w>0);
   if(Math.abs(links.reduce((a,[,w])=>a+w,0)-1)>1e-6)throw Error('Invalid mesh weights');
   vertices.push(links.length);
   for(const [n,w] of links)vertices.push(names.indexOf(n),x-B[n][1],B[n][2]-y,w);
   continue;
  }
  // Keep hair near the scalp stable. Tail root is high and to the right.
  const axis=p.name==='hair_back'?y+Math.max(0,410-x)*.15:p.name==='tail'?y+(300-x)*.18:y;
  let k=0;while(k<chain.length-2&&axis>B[chain[k+1]][2])k++;
  const a=chain[k],b=chain[k+1],t=Math.max(0,Math.min(1,(axis-B[a][2])/(B[b][2]-B[a][2])));
  const links=[[a,1-t],[b,t]].filter(([,w])=>w>0);vertices.push(links.length);
  for(const [n,w] of links)vertices.push(names.indexOf(n),x-B[n][1],B[n][2]-y,w);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const q=j*(cols+1)+i,[a,b,c,d]=[q,q+1,q+cols+1,q+cols+2].map(k=>ids.get(k));
  triangles.push(a,c,b,b,c,d);
 }
 return {type:'mesh',uvs,triangles,vertices,hull,width:p.w,height:p.h};
}
export function pack(parts,canvas,save,dir,pad=2,folder="export"){
 let x=pad,y=pad,row=0;const width=2048,items=[];
 for(const p of [...parts].sort((a,b)=>b.h-a.h)){
  if(x+p.w+pad>width){x=pad;y+=row+2*pad;row=0}
  items.push({p,x,y});x+=p.w+2*pad;row=Math.max(row,p.h);
 }
 const h=y+row+pad,c=canvas(width,h),g=c.getContext('2d');
 const lines=['regent-study.png','size:'+width+','+h,'filter:Linear,Linear','pma:false'];
 for(const {p,x,y} of items){g.drawImage(p.c,x,y);lines.push(p.name,'bounds:'+[x,y,p.w,p.h].join(','))}
 save(folder+'/regent-study',c);
 fs.writeFileSync(dir+'/'+folder+'/regent-study.atlas',lines.join('\n')+'\n');
}
