import {createRequire} from 'node:module'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/rift/v001',night=root+'/night/v003'
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
fs.mkdirSync(dir,{recursive:true})
const W=1920,H=1080,F=156,{sin,cos,exp,abs,floor,sqrt}=Math
const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,k)=>a+(b-a)*k,G=x=>exp(-x*x)
function S(a,b,x){const k=sat((x-a)/(b-a));return k*k*(3-2*k)}
let seed=873
const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const grid=Float32Array.from({length:65536},()=>R()-.5)
function noise(x,y){
 let i=floor(x),j=floor(y),u=S(0,1,x-i),v=S(0,1,y-j),a=(j&255)*256,b=((j+1)&255)*256,k=(i+1)&255;i&=255
 return mix(mix(grid[a+i],grid[a+k],u),mix(grid[b+i],grid[b+k],u),v)
}
function fb(x,y){let f=0;for(let a=.7;a>.009;a*=.53){f+=a*noise(x,y);let q=x;x=1.77*x+1.1*y+17;y=1.1*q-1.77*y}return f}
const canvas=createCanvas(W,H),g=canvas.getContext('2d'),im=g.createImageData(W,H),out=im.data
const sheet=createCanvas(1280,720),small=createCanvas(640,360),sg=small.getContext('2d')
const C=cos(.413),D=sin(.413),ox=993,oy=512
// Coordinates along and across the cut. Both lips share the same endpoints.
const uv=new Float32Array(W*H*4)
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 let k=4*(y*W+x),u=(x-ox)*C-(y-oy)*D,v=(x-ox)*D+(y-oy)*C
 uv[k]=u;uv[k+1]=v;uv[k+2]=Math.max(0,1-((u-392)/1055)**2)**.68
 uv[k+3]=fb(x/182,y/101)
}
// The exposed sky has its own depth. Two broad illuminated cloud banks
// remain in world space as the narrow slit reveals more of them.
const A=2400,B=600,cloud=new Float32Array(A*B)
for(let j=0;j<B;j++)for(let i=0;i<A;i++){
 let u=i-1020,v=j-300,m=fb(u/242,v/87),n=fb(u/90+m*2,v/23+m),f=fb(u/31,v/7+n)
 let z=v+18*m+6*n,lower=G((z-68-.045*u)/49),upper=G((z+86+.019*u)/57)*S(20,480,u)
 let bank=fb(u/210+n*.4,v/57+m),edge=G((bank+.055)/.032)*S(-.12,.34,n+f)
 let dark=S(-.12,.15,bank)*G((v+46)/77)*(1-S(60,360,u))
 let streak=G((z-95-.053*u)/3)+.6*G((z-107-.05*u)/1.6)
 cloud[j*A+i]=.37+.47*lower+.42*upper+.17*m+.09*n+.043*f+.23*edge-.25*dark+.1*streak+.17*G(u/202)*G(v/83)+.07*sin(u/211)
}
const colors=[[26,17,43],[66,34,54],[117,66,58],[179,107,64],[221,152,81],[247,188,101],[255,218,139],[255,242,180],[255,255,232]]
const lut=Array.from({length:2048},(_,i)=>{let a=i/256,j=floor(a);return colors[j].map((v,k)=>mix(v,colors[j+1][k],a-j))})
function tex(u,v){
 let x=Math.min(A-2,Math.max(0,u+1020)),y=Math.min(B-2,Math.max(0,v+300)),i=floor(x),j=floor(y),k=j*A+i
 return mix(mix(cloud[k],cloud[k+1],x-i),mix(cloud[k+A],cloud[k+A+1],x-i),y-j)
}
function glow(x,y,w,h,col,alpha){
 if(alpha<=0)return
 g.save();g.translate(x,y);g.scale(w,h);g.globalCompositeOperation='screen';g.globalAlpha=sat(alpha)
 let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,col);f.addColorStop(.32,col+'68');f.addColorStop(1,col+'00')
 g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
}
const sparks=Array.from({length:190},()=>[R(),R(),R(),R(),R()])
function draw(src,t){
 if(t<.76){out.set(src);g.putImageData(im,0,0);return}
 let cut=S(.76,1.02,t),o=.16*S(1,2.04,t)+.84*S(1.64,4.47,t),flash=G((t-.96)/.105),heat=S(.88,4.26,t)
 for(let k=0;k<out.length;k+=4){
  let u=uv[k],v=uv[k+1],shape=uv[k+2],m=uv[k+3]
  let reveal=S(-691,-645,u)*S(1930*cut-696,1930*cut-778,u)
  let w=reveal*(2.5+185*o*shape),z=v+.055*w,side=z<0?-1:1,d=abs(z)-w
  let dist=Math.max(0,d),near=exp(-dist/92),pull=w*near
  let x=k/4%W,y=floor(k/4/W)
  // Bend the actual moving star field. Normal compression and sideways
  // shear at the rim decay continuously into the undisturbed sky.
  let normal=side*pull*.93,along=pull*(side>0?.34:-.14)+o*near*shape*(side>0?42:9)*sin(u*.017+dist*.023+3*m)
  let sx=Math.max(0,Math.min(W-1.001,x-D*normal-C*along)),sy=Math.max(0,Math.min(H-1.001,y-C*normal+D*along))
  let ix=floor(sx),iy=floor(sy),h=4*(iy*W+ix),a=sx-ix,b=sy-iy
  let haze=heat*G(dist/277)*S(-900,-280,u)*(.88+.41*m)*S(1030,790,y)
  let lip=o*shape*G(dist/23),glint=reveal*G(v/23)*(1-S(.02,.21,o)),burn=flash*reveal*G(v/7)
  for(let ch=0;ch<3;ch++){
   let p=h+ch,L=mix(mix(src[p],src[p+4],a),mix(src[p+W*4],src[p+W*4+4],a),b)
   out[k+ch]=L+(ch===0?103*haze+53*lip+92*glint+179*burn:ch===1?39*haze+43*lip+41*glint+155*burn:29*haze+87*lip+9*glint+83*burn)
  }
  out[k+3]=255
  if(d>1||w<=0)continue
  let rim=exp(d/14),q=z/(w+.1),depth=S(-648,-287,u),f=tex(u-13*t,v+5*sin(.006*u-.6*t))
  let band=G((q-.34)/.44),early=1-S(.025,.45,o)
  let light=f+.1*band+.07*heat-.15*rim-.37*(1-depth)-.09*abs(q)**5
  light=mix(light,.17+.48*G(u/270)+.25*G((u-555)/320)+.16*f,early*.77)
  light+=.29*G(u/76)*G((v-8)/53)+.11*G((q-.56)/.055)*depth+.65*flash
  let tip=S(-638,-353,u+56*q*q),rimWidth=1+o*(7+19*S(130,890,u)),alpha=S(1,-rimWidth,d)*S(0,1,w);light-=o*(1-tip)*(.25+.14*abs(q));let col=lut[floor(2047*sat(light))]
  for(let ch=0;ch<3;ch++)out[k+ch]=mix(out[k+ch],col[ch]+rim*(ch===2?41:12),alpha)
 }
 g.putImageData(im,0,0)
 g.save();g.globalAlpha=S(.76,1.25,t);g.filter="blur(0.7px)";g.drawImage(canvas,0,0);g.restore()
 glow(ox,oy,930,14,'#ffb979',flash*.8+heat*.09)
 glow(ox,oy,180,178,'#ffe58a',flash+.41*heat)
 g.save();g.translate(ox,oy);g.rotate(-.413)
 // The initial hairline remains visible just beyond the dark, opening tip.
 g.save();g.globalAlpha=cut*.62
 const tip=g.createLinearGradient(-875,0,-628,0)
 tip.addColorStop(0,'#160f3100');tip.addColorStop(.8,'#21112b');tip.addColorStop(1,'#21112b00')
 g.fillStyle=tip;g.beginPath();g.moveTo(-875,0);g.lineTo(-628,-3-o*18);g.lineTo(-628,3+o*18);g.fill();g.restore()
 glow(580,6,900,290,"#ff9960",heat*.37)
 glow(-238,8,452,65,"#ff874b",heat*.19)
 glow(370,8,1030,85+o*184,'#ffb956',heat*.29)
 glow(615,-46,560,105,'#fff2b7',heat*.36)
 glow(0,5,24,122,'#fff4a1',.76*heat)
 for(let [a,b,c,d,e] of sparks){
  let f=(a+t*(.17+.13*d))%1,x=(b-.42)*390+f*240,y=(c-.72)*187*o-58*f*o
  let alpha=sin(f*Math.PI)*S(1.14,2.75,t)*(.32+.68*d)
  glow(x,y,13,7,'#ffad43',alpha*.58)
  g.globalAlpha=alpha;g.fillStyle='#fff8c6';g.fillRect(x,y,2+e**5*20,1+1.7*d)
 }
 g.restore()
}
const still=process.argv.includes('--still'),keys=[17,33,82,143]
const writer=still?null:spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/rift.mp4'],{stdio:['pipe','inherit','inherit']})
const done=writer&&once(writer,'exit')
async function render(i,src){
 draw(src,i/30)
 let j=keys.indexOf(i)
 if(j>=0){
  sg.drawImage(canvas,0,0,640,360);sheet.getContext('2d').drawImage(small,j%2*640,floor(j/2)*360)
  if(j===3)fs.writeFileSync(dir+'/open.jpg',canvas.toBuffer('image/jpeg',96))
 }
 if(writer&&!writer.stdin.write(canvas.data()))await once(writer.stdin,'drain')
}
if(still){
 g.drawImage(await loadImage(night+'/sky.png'),0,0)
 const src=Buffer.from(canvas.data())
 for(let i of keys)await render(i,src)
}else{
 const reader=spawn(ff,['-loglevel','error','-i',night+'/drift.mp4','-frames:v',String(F),'-f','rawvideo','-pix_fmt','rgba','pipe:1'],{stdio:['ignore','pipe','inherit']})
 const readDone=once(reader,'exit'),src=Buffer.alloc(W*H*4)
 let used=0,i=0
 for await(let chunk of reader.stdout){
  let off=0
  while(off<chunk.length){
   let count=Math.min(chunk.length-off,src.length-used);chunk.copy(src,used,off,off+count);used+=count;off+=count
   if(used===src.length){await render(i++,src);used=0}
  }
 }
 writer.stdin.end()
 if((await readDone)[0]||(await done)[0]||i!==F)throw Error('Incomplete render')
}
fs.writeFileSync(dir+'/preview.jpg',sheet.toBuffer('image/jpeg',95))
