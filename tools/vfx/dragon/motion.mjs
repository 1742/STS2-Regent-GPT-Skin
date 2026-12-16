// Joint coordinates in the 532 x 266 layout of the three independently drawn cels.
// Rows correspond to the same landmarks. Ground contacts stay fixed across poses.
export const original=[
 [[0,70],[85,51],[178,14],[232,32],[311,45],[394,16],[162,83],[235,97],[290,137],[371,79],[68,117],[133,142],[287,195],[429,194],[65,143],[132,169],[289,245],[459,244]],
 [[35,0],[63,80],[172,110],[238,151],[316,130],[401,110],[79,165],[163,179],[224,140],[383,157],[102,210],[183,210],[286,202],[427,204],[105,234],[184,234],[289,245],[459,244]],
 [[10,222],[81,125],[185,60],[240,28],[309,0],[398,-12],[135,145],[217,135],[278,44],[389,48],[102,226],[194,229],[342,96],[461,98],[105,250],[194,250],[346,145],[467,145]]
];
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
export function joints(id,to,p,lag=0,keys=original){
 return keys[id].map(([x,y],i)=>{
  const [u,v]=keys[to][i],q=clamp(p-lag*(i<2 ? .8 : 0));
  return [mix(x,u,q),mix(y,v,q)];
 });
}
// Rasterize a continuous control mesh with shared edges. Vertex motion follows
// nearby joints. The drawings switch during fast travel, without double outlines.
export function puppet(createCanvas,img,id,keys=original){
 const w=960,h=480,c=createCanvas(w,h),g=c.getContext('2d');
 g.drawImage(img,0,0,w,h);
 const src=g.getImageData(0,0,w,h).data;
 const W=1280,H=1040,out=createCanvas(W,H),ctx=out.getContext('2d'),buf=ctx.createImageData(W,H);
 const pixels=new Uint32Array(buf.data.buffer),tex=new Uint32Array(src.buffer);
 const verts=[],tri=[],step=12;
 for(let y=0;y<=h;y+=step)for(let x=0;x<=w;x+=step){
  const X=x*532/w,Y=y*266/h;
  const weights=keys[id].map(([u,v])=>1/((X-u)**2+(Y-v)**2+105)**1.55);
  const sum=weights.reduce((a,b)=>a+b);
  const n=verts.push({x,y,X,Y,weights:weights.map(a=>a/sum)})-1,b=n-1,d=n-w/step-1;
  if(x&&y)tri.push([d-1,d,n],[d-1,n,b]);
 }
 return (g,points,dx,dy)=>{
  pixels.fill(0);
  for(const v of verts){
   let X=v.X,Y=v.Y;
   for(let i=0;i<points.length;i++){
    X+=(points[i][0]-keys[id][i][0])*v.weights[i];
    Y+=(points[i][1]-keys[id][i][1])*v.weights[i];
   }
   if(keys!==original && id===1)X+=56*clamp((v.X-465)/67)*clamp((175-v.Y)/65);
   Y=Math.min(Y,18+v.Y*1.7);v.u=161+X*1.784;v.v=135+Y*1.784;
  }
  for(const ids of tri){
   const [a,b,c]=ids.map(i=>verts[i]),bx=b.u-a.u,by=b.v-a.v,cx=c.u-a.u,cy=c.v-a.v,D=bx*cy-by*cx;
   if(D<=0)continue;
   const x0=Math.max(0,Math.ceil(Math.min(a.u,b.u,c.u))),x1=Math.min(W-1,Math.max(a.u,b.u,c.u));
   const y0=Math.max(0,Math.ceil(Math.min(a.v,b.v,c.v))),y1=Math.min(H-1,Math.max(a.v,b.v,c.v));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const s=((x-a.u)*cy-(y-a.v)*cx)/D,t=((y-a.v)*bx-(x-a.u)*by)/D;
    if(s<-.00001||t<-.00001||s+t>1.00001)continue;
    const u=Math.min(w-1,Math.floor(a.x+s*(b.x-a.x)+t*(c.x-a.x)+.5)),v=Math.min(h-1,Math.floor(a.y+s*(b.y-a.y)+t*(c.y-a.y)+.5));
    pixels[y*W+x]=tex[v*w+u];
   }
  }
  ctx.putImageData(buf,0,0);g.drawImage(out,98+dx,-135+dy);
 };
}
