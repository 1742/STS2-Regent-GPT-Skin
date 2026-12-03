import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {TextureAtlas,AtlasAttachmentLoader,SkeletonJson,Skeleton,Physics,MixBlend,MixDirection} from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const d=process.argv.includes('--push')?'assets/character/rig/v003/':'assets/character/rig/v002/',base=d+'export/regent-study',read=p=>fs.readFileSync(p,'utf8'),atlas=new TextureAtlas(read(base+'.atlas')),data=new SkeletonJson(new AtlasAttachmentLoader(atlas)).readSkeletonData(JSON.parse(read(base+'.json'))),s=new Skeleton(data),anim=data.findAnimation('play');
const tex=await loadImage(base+'.png'),tc=C(tex.width,tex.height),tg=tc.getContext('2d');tg.drawImage(tex,0,0);const src=tg.getImageData(0,0,tex.width,tex.height).data;
const W=1200,H=1660,c=C(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),dst=im.data,seen=new Uint16Array(W*H);
function draw(t,hide=false){
 s.setToSetupPose();anim.apply(s,-1,t,false,[],1,MixBlend.replace,MixDirection.mixIn);s.updateWorldTransform(Physics.update);
 dst.fill(0);seen.fill(0);let id=0;
 for(const slot of s.drawOrder){
  const a=slot.getAttachment();if(!a||hide&&/^(near|far)_/.test(slot.data.name))continue;id++;
  const v=new Float32Array(a.worldVerticesLength||8);
  if(a.bones)a.computeWorldVertices(slot,0,v.length,v,0,2);else a.computeWorldVertices(slot,v,0,2);
  for(let k=0;k<v.length;k+=2){v[k]+=650;v[k+1]=1584-v[k+1];assert(Number.isFinite(v[k]+v[k+1]))}
  const tri=a.triangles||[0,1,2,2,3,0],uv=a.uvs;
  for(let k=0;k<tri.length;k+=3){
   const i=tri[k]*2,j=tri[k+1]*2,l=tri[k+2]*2,x=v[i],y=v[i+1],dx=v[j]-x,dy=v[j+1]-y,ex=v[l]-x,ey=v[l+1]-y,det=dx*ey-dy*ex;
   const x0=Math.max(0,Math.floor(Math.min(x,x+dx,x+ex))),x1=Math.min(W,Math.ceil(Math.max(x,x+dx,x+ex))),y0=Math.max(0,Math.floor(Math.min(y,y+dy,y+ey))),y1=Math.min(H,Math.ceil(Math.max(y,y+dy,y+ey)));
   if(Math.abs(det)<1e-7)continue;
   for(let py=y0;py<y1;py++)for(let px=x0;px<x1;px++){
    const h=px+.5-x,f=py+.5-y,u=(h*ey-f*ex)/det,w=(dx*f-dy*h)/det;if(u< -1e-6||w< -1e-6||u+w>1.000001)continue;
    const p=py*W+px;if(seen[p]===id)continue;seen[p]=id;
    const tx=Math.floor((uv[i]+u*(uv[j]-uv[i])+w*(uv[l]-uv[i]))*tex.width),ty=Math.floor((uv[i+1]+u*(uv[j+1]-uv[i+1])+w*(uv[l+1]-uv[i+1]))*tex.height),q=(ty*tex.width+tx)*4,b=p*4,alpha=src[q+3];if(!alpha)continue;
    const back=dst[b+3]*(1-alpha/255),total=alpha+back;
    for(let z=0;z<3;z++)dst[b+z]=(src[q+z]*alpha+dst[b+z]*back)/total;
    dst[b+3]=total;
   }
  }
 }
 g.putImageData(im,0,0);return c;
}
const save=(n,c)=>fs.writeFileSync(d+'preview/'+n+'.png',c.toBuffer('image/png'));
const board=C(1500,1200),b=board.getContext('2d');b.fillStyle='#465466';b.fillRect(0,0,1500,1200);
[0,.38,.5,.62,.72,.83,1.05,1.76,1.92].forEach((t,i)=>{draw(t);b.drawImage(c,425,340,760,608,(i%3)*500,Math.floor(i/3)*400,500,400);b.fillStyle='white';b.font='17px Arial';b.fillText(t+' s',i%3*500+10,Math.floor(i/3)*400+28)});
save('motion-check',board);save('underpaint',draw(0,true));save('idle',draw(0));const start=Buffer.from(dst);save('open',draw(1.05));draw(2.4);assert(start.equals(Buffer.from(dst)),'loop seam');
anim.apply(s,-1,.68,false,[],1,MixBlend.replace,MixDirection.mixIn);
data.findAnimation('idle_loop').apply(s,-1,0,true,[],1,MixBlend.replace,MixDirection.mixIn);
for(const slot of s.slots)assert.equal(slot.getAttachment()?.name??null,slot.data.attachmentName??null,'reset '+slot.data.name);
for(const b of s.bones)for(const key of ['x','y','rotation','scaleX','scaleY'])assert(Math.abs(b[key]-b.data[key])<.001,'reset '+b.data.name);
console.log('Loop and interrupted idle reset passed');
if(!process.argv.includes('--video'))process.exit(0);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',out=d+'preview/',video=C(800,1000),vg=video.getContext('2d');
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','800x1000','-r','30','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'play.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'exit'),sheet=C(3840,5976),sg2=sheet.getContext('2d');
for(let i=0;i<72;i++){
 draw(i/30);const small=C(480,664),sg=small.getContext('2d');sg.drawImage(c,0,0,480,664);sg2.drawImage(small,(i%8)*480,Math.floor(i/8)*664);vg.fillStyle='#283443';vg.fillRect(0,0,800,1000);vg.fillStyle='#1a2231';vg.beginPath();vg.ellipse(391,952,115,11,0,0,Math.PI*2);vg.fill();vg.drawImage(c,10,0,723,1000);
 if(!enc.stdin.write(vg.getImageData(0,0,800,1000).data))await once(enc.stdin,'drain');
}
enc.stdin.end();assert.equal((await done)[0],0);

fs.writeFileSync(out+'frames.webp',sheet.toBuffer('image/webp',94));

const gif=spawn(ff,['-loglevel','error','-y','-i',out+'play.mp4','-filter_complex','fps=25,scale=448:560:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',out+'play.gif'],{stdio:'inherit'});
assert.equal((await once(gif,'exit'))[0],0);
