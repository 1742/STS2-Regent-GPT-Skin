import assert from 'node:assert/strict';
export async function renderer(base,s,C,loadImage,scale=1,linear=false,view=[1200,1660,650,1584]){
const tex=await loadImage(base+'.png'),tc=C(tex.width,tex.height),tg=tc.getContext('2d');tg.drawImage(tex,0,0);const src=tg.getImageData(0,0,tex.width,tex.height).data;
const W=view[0]*scale,H=view[1]*scale,c=C(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),dst=im.data,seen=new Uint16Array(W*H);
function raster(hide=false,project=null){

 dst.fill(0);seen.fill(0);let id=0;
 for(const slot of s.drawOrder){
  const a=slot.getAttachment();if(!a||hide&&/^(near|far)_/.test(slot.data.name))continue;id++;
  const v=new Float32Array(a.worldVerticesLength||8);
  if(a.worldVerticesLength)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
  if(project)project(slot.data.name,v);
  for(let k=0;k<v.length;k+=2){v[k]=(v[k]+view[2])*scale;v[k+1]=(view[3]-v[k+1])*scale;assert(Number.isFinite(v[k]+v[k+1]))}
  const tri=a.triangles||[0,1,2,2,3,0],uv=a.uvs;
  for(let k=0;k<tri.length;k+=3){
   const i=tri[k]*2,j=tri[k+1]*2,l=tri[k+2]*2,x=v[i],y=v[i+1],dx=v[j]-x,dy=v[j+1]-y,ex=v[l]-x,ey=v[l+1]-y,det=dx*ey-dy*ex;
   const x0=Math.max(0,Math.floor(Math.min(x,x+dx,x+ex))),x1=Math.min(W,Math.ceil(Math.max(x,x+dx,x+ex))),y0=Math.max(0,Math.floor(Math.min(y,y+dy,y+ey))),y1=Math.min(H,Math.ceil(Math.max(y,y+dy,y+ey)));
   if(Math.abs(det)<1e-7)continue;
   for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
    const h=px+.5-x,f=py+.5-y,u=(h*ey-f*ex)/det,w=(dx*f-dy*h)/det;if(u< -1e-6||w< -1e-6||u+w>1.000001)continue;
    const p=py*W+px;if(seen[p]===id)continue;seen[p]=id;
    if(linear){
     const tx=(uv[i]+u*(uv[j]-uv[i])+w*(uv[l]-uv[i]))*tex.width-.5,ty=(uv[i+1]+u*(uv[j+1]-uv[i+1])+w*(uv[l+1]-uv[i+1]))*tex.height-.5;
     const ix=Math.floor(tx),iy=Math.floor(ty),fx=tx-ix,fy=ty-iy,b=p*4;
     let alpha=0,r=0,g=0,blue=0;
     for(let j=0;j<4;j++){
      const q=((iy+(j>>1))*tex.width+ix+(j&1))*4;
      const weight=src[q+3]*(j&1?fx:1-fx)*(j&2?fy:1-fy);
      alpha+=weight;r+=src[q]*weight;g+=src[q+1]*weight;blue+=src[q+2]*weight;
     }
     if(!alpha)continue;
     const opacity=slot.color.a;
     alpha*=opacity;r*=opacity;g*=opacity;blue*=opacity;
     if(slot.data.blendMode===1){
      const background=dst[b+3],total=Math.min(255,background+alpha);
      if(total){
       dst[b]=(dst[b]*background+r*slot.color.r)/total;
       dst[b+1]=(dst[b+1]*background+g*slot.color.g)/total;
       dst[b+2]=(dst[b+2]*background+blue*slot.color.b)/total;
       dst[b+3]=total;
      }
      continue;
     }
     const back=dst[b+3]*(1-alpha/255),total=alpha+back;
     dst[b]=(r+dst[b]*back)/total;dst[b+1]=(g+dst[b+1]*back)/total;dst[b+2]=(blue+dst[b+2]*back)/total;dst[b+3]=total;
     continue;
    }
    const tx=Math.floor((uv[i]+u*(uv[j]-uv[i])+w*(uv[l]-uv[i]))*tex.width),ty=Math.floor((uv[i+1]+u*(uv[j+1]-uv[i+1])+w*(uv[l+1]-uv[i+1]))*tex.height),q=(ty*tex.width+tx)*4,b=p*4,alpha=src[q+3]*slot.color.a;if(!alpha)continue;
    const back=dst[b+3]*(1-alpha/255),total=alpha+back;
    for(let z=0;z<3;z++)dst[b+z]=(src[q+z]*alpha+dst[b+z]*back)/total;
    dst[b+3]=total;
   }
  }
 }
 g.putImageData(im,0,0);return c;
}
return {raster,c,dst};
}
