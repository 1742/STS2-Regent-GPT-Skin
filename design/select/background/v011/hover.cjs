const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
const modules='../../../../.godot/rig-analysis/node_modules/';
const {createCanvas,loadImage}=require(modules+'@napi-rs/canvas');
const ff=require.resolve(modules+'@ffmpeg-installer/win32-x64/ffmpeg.exe');
const spec=require('../v010/parts.json'),{x,y,scale:s}=spec.placement;
const ctx=(w,h)=>createCanvas(w,h).getContext('2d'),tau=2*Math.PI;
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
// Displacements in source pixels. Pin overlaps and let the phase travel to the tips.
function wave(id,X,Y,t){
 const sin=Math.sin;
 if(id.startsWith('hair')){
   const right=id.endsWith('right'),u=smooth(((right?X-657:383-X)+.44*(Y-360))/490);
   const a=t-1.2*u+(right?.32:0);
   return [u*(13*sin(a)+3*sin(2*a)),u*(19*sin(a-.6)+4*sin(2*a+.5))];
 }
 if(id==='tail'){
   const u=smooth((700-X+.38*(Y-1190))/750),a=t-1.65*u-.32;
   return [u*12*sin(a+.9),u*(32*sin(a)+6*sin(2*a))];
 }
 const u=smooth((Y-755)/540),a=t-.86*u-.48;
 return [u*(14*sin(a)+3*sin(2*a)),u*9*sin(a-.7)];
}
async function layer(l){
 const img=await loadImage(__dirname+'/../v010/'+l.file),pad=48,w=l.width+2*pad,h=l.height+2*pad;
 const g=ctx(w,h);g.drawImage(img,pad,pad);
 const X=l.x-pad,Y=l.y-pad;
 if(['body','legs'].includes(l.id))return c=>c.drawImage(img,l.x,l.y);
 const src=g.getImageData(0,0,w,h).data,out=g.createImageData(w,h),dst=out.data;
 // Sample a coarse displacement grid, interpolate continuously within each cell.
 return (c,t)=>{
   const step=12;
   for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
     const f=(a,b)=>wave(l.id,X+i+a,Y+j+b,t);
     const A=f(0,0),B=f(step,0),C=f(0,step),D=f(step,step);
     for(let v=j;v<Math.min(j+step,h);v++){
       const b=(v-j)/step,m=A[0]+b*(C[0]-A[0]),n=A[1]+b*(C[1]-A[1]),
         dx=(B[0]+b*(D[0]-B[0])-m)/step,dy=(B[1]+b*(D[1]-B[1])-n)/step;
       for(let u=i;u<Math.min(i+step,w);u++){
         const px=u-m-dx*(u-i),py=v-n-dy*(u-i),ix=Math.floor(px),iy=Math.floor(py),k=4*(v*w+u);
         dst[k+3]=0;if(ix<0||iy<0||ix>=w-1||iy>=h-1)continue;
         const p=4*(iy*w+ix),q=p+4*w,r=px-ix,z=py-iy,
          a0=src[p+3]*(1-r)*(1-z),a1=src[p+7]*r*(1-z),a2=src[q+3]*(1-r)*z,a3=src[q+7]*r*z,total=a0+a1+a2+a3;
         if(!total)continue;
         dst[k+3]=total;
         for(let k0=0;k0<3;k0++)dst[k+k0]=(a0*src[p+k0]+a1*src[p+4+k0]+a2*src[q+k0]+a3*src[q+4+k0])/total;
       }
     }
   }
   g.putImageData(out,0,0);c.drawImage(g.canvas,X,Y);
 };
}
async function main(){
 const bg=await loadImage(__dirname+'/../v008/background.png'),layers=await Promise.all(spec.layers.map(layer));
 const actor=ctx(1190,1543),g=ctx(1672,942),fps=30,N=180;
 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1672x942','-r',String(fps),'-i','-','-vf','scale=1920:1080:flags=lanczos,setsar=1','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',__dirname+'/hover.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(proc,'close');
 for(let i=0;i<=N;i++){
   const t=tau*i/N,top=y-15*Math.sin(t),left=x-50*s,ay=top-50*s;
   actor.clearRect(0,0,1190,1543);actor.save();actor.translate(50,50);
   for(const draw of layers)draw(actor,t);
   actor.restore();g.drawImage(bg,0,0,1672,942);
   for(let row=879;row<942;row++){
     const d=row-879;
     g.globalAlpha=.31*(1-d/63);
     g.drawImage(actor.canvas,0,(878-d-ay)/s,1190,1/s,left+2*Math.sin(1.6*d-2*t),row,1190*s,1);
   }
   g.globalAlpha=1;g.drawImage(actor.canvas,left,ay,1190*s,1543*s);
   const buf=Buffer.from(g.getImageData(0,0,1672,942).data.buffer);
   if(!i)global.first=Buffer.from(buf);
   if(i===N){console.log('Loop identical:',buf.equals(global.first));break}
   if(i===45||i===135)fs.writeFileSync(__dirname+'/'+(i===45?'high':'low')+'.png',g.canvas.toBuffer('image/png'));
   if(!proc.stdin.write(buf))await once(proc.stdin,'drain');
 }
 proc.stdin.end();if((await done)[0])throw Error('encode failed');
 const gif=spawn(ff,['-loglevel','error','-y','-i',__dirname+'/hover.mp4','-filter_complex','fps=20,scale=960:540:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle','-loop','0',__dirname+'/hover.gif'],{stdio:'inherit'});
 if((await once(gif,'close'))[0])throw Error('GIF failed');
}
main().catch(e=>{console.error(e);process.exitCode=1});
