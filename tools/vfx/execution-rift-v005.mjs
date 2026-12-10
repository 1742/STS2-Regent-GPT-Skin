import {createRequire} from 'node:module'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const tail=process.argv.includes('--dive-tail')
const wide=process.argv.includes('--wide-sky')
const gold=wide||tail||process.argv.includes('--gold')
const steady=gold||process.argv.includes('--steady')
const root='assets/vfx/execution',dir=tail?'.godot/execution-dive-sky':root+(gold?'/rift/v007':steady?'/rift/v006':'/rift/v005'),night=root+'/night/v003'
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
// Soften the existing cloud light more along the cut than across it.
// Retain some fine detail underneath the separately drawn sparks.
const original=cloud.slice(),tmp=cloud.slice()
for(let pass=0;pass<3;pass++){
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){
  let sum=0
  for(let q=-18;q<=18;q++)sum+=cloud[j*A+Math.max(0,Math.min(A-1,i+q))]
  tmp[j*A+i]=sum/37
 }
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){
  let sum=0
  for(let q=-6;q<=6;q++)sum+=tmp[Math.max(0,Math.min(B-1,j+q))*A+i]
  cloud[j*A+i]=sum/13
 }
}
for(let i=0;i<cloud.length;i++)cloud[i]=mix(cloud[i],original[i],.25)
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
// Scatter only the light emitted by the inner oval. Multiple blur radii
// give a hot fringe, a softer amber halo and a much wider veil of light.
const lightMap=gold?createCanvas(W,H):null,lg=lightMap?.getContext('2d')
const emission=lg?.createImageData(W,H),smallLight=gold?createCanvas(W/4,H/4):null
const bloom=gold?createCanvas(W/4,H/4):null
const dust=gold?Array.from({length:96},()=>[R(),R(),R(),R()]):[]
function scatter(t,amount){
 lg.putImageData(emission,0,0)
 const ctx=smallLight.getContext('2d')
 ctx.clearRect(0,0,W/4,H/4);ctx.drawImage(lightMap,0,0,W/4,H/4)
 g.save();g.globalCompositeOperation='screen'
 for(const [radius,strength] of [[16,.20],[66,.37],[185,.44]]){
  const bg=bloom.getContext('2d');bg.clearRect(0,0,W/4,H/4)
  bg.filter='blur('+(radius/4)+'px)';bg.drawImage(smallLight,0,0)
  g.globalAlpha=amount*strength;g.drawImage(bloom,0,0,W,H)
 }
 g.restore()
 glow(ox-40,oy+12,1030,42,'#ffad51',amount*.41)
 glow(ox-40,oy+12,910,6,'#ffda83',amount*.34)
 glow(ox+145,oy+96,244,121,'#ffba4e',amount*.32)
 glow(ox+570,oy-60,375,145,'#ffc25c',amount*.33)
 for(const [a,b,c,d] of dust){
  let f=(a+t*(.06+.055*b))%1,x=ox+(c-.48)*1610+f*75
  let y=oy-(x-ox)*.438+(d<.5?-1:1)*(115+f*310)-f*33
  let k=amount*sin(Math.PI*f)*(.24+.76*b)*S(990,770,y)
  glow(x,y,7+9*b,7+9*b,'#ff942f',k*.48)
  glow(x,y,1.7+2*b,2+3*b,'#ffe599',k)
 }
}
function draw(src,t){
 if(gold)emission.data.fill(0)
 if(t<.76){out.set(src);g.putImageData(im,0,0);return}
 let cut=S(.76,1.02,t),o=.16*S(1,2.04,t)+.84*S(1.64,4.47,t),flash=G((t-.96)/.105),heat=S(.88,4.26,t)
 // The dark aperture leads. The luminous ellipse opens independently inside it.
 const inner=.16*S(1.08,2.11,t)+.84*S(1.78,4.52,t)
 for(let k=0;k<out.length;k+=4){
  let u=uv[k],v=uv[k+1],shape=uv[k+2],m=uv[k+3]
  let reveal=S(-881,-804,u)*S(2120*cut-875,2120*cut-957,u)
  // Continue both lips into a single tapered tip. No separate triangle.
  let tipT=sat((u+875)/525)
  let span=u< -350?tipT*(.47+tipT*(.43-.272*tipT)):shape
  span=mix(span,shape,S(-400,-350,u))
  let w=reveal*(2.5+185*o*span),z=v+.055*w,side=z<0?-1:1,d=abs(z)-w
  let dist=Math.max(0,d),x=k/4%W,y=floor(k/4/W)
  let power=o*S(-773,-152,u),sx=x,sy=y
  // Only remap the upper fan. Read the v004 bend farther along the
  // same lip, narrowing its footprint as it approaches the dark tip.
  const U0=u,X0=x,Y0=y,D0=dist,W0=span
  {
   let u=U0,x=X0,y=Y0,dist=D0,span=W0
   if(side<0 && u< -260 && u> -875){
    const tip=sat((u+875)/230),fall=1-S(-875,-260,u)
    const shift=o*fall
    const extra=shift*108*(1-exp(-dist/(1.4+85*tip)))*exp(-dist/280)
    const along=235*shift*exp(-(dist+extra)/360)
    u+=along
    const k=sat((u+875)/525)
    span=mix(k*(.47+k*(.43-.272*k)),Math.max(0,1-((u-392)/1055)**2)**.68,S(-400,-350,u))

    const across=-1.055*185*o*(span-W0)-extra
    x+=C*along+D*across
    y+=C*across-D*along
    dist+=extra
   }
   const power=o*S(-773,-152,u)
   sx=x;sy=y
  if(side>0){
   // Lift the throat behind the opening. Sample the lateral arcs along
   // an S bend, then ease back to the original field below the rim.
   let curl=power*S(-380,95,u),near=exp(-dist/310)
   sy+=power*(near*(-72+318*S(-124,490,u))-dist*.39*exp(-dist/510))
   sx+=power*(-38+35*G(u/180))*near+curl*(54*G((dist-71)/63)-29*G(dist/24)-9*G((dist-170)/95))
   sx+=curl*exp(-dist/140)*(14*sin(u*.011+dist*.019)+8*m)
  }else{
   // Preserve the distant fan. The stronger turn is confined to the lip.
   let pull=power*exp(-dist/190)
   sy+=pull*96
   sx-=pull*44
  }
  // Inverse sampling: reading farther right along the rim bends visible
  // trails to the left. Follow the changing lip height as well as its tilt.
  let lens=o*S(-858,-511,u),left=1-S(-185,340,u)
  let reach=side<0?left*211+32:left*84+36
  let travel=lens*reach*(.77*exp(-dist/29)+.23*exp(-dist/104))
  let U=u+travel,T=sat((U+875)/525)
  let arc=Math.max(0,1-((U-392)/1055)**2)**.68
  let newSpan=mix(T*(.47+T*(.43-.272*T)),arc,S(-400,-350,U))
  let across=(side-.055)*185*o*(newSpan-span)-side*lens*5*exp(-dist/34)
  sx+=C*travel+D*across
  sy+=C*across-D*travel
  // Near the upper-left rim, compress the sampled length along the arc.
  // This keeps the thin trails continuous as they turn and run left.
  if(side<0){
   let wrap=lens*(1-S(-90,380,u))*exp(-dist/54)
   sx+=wrap*(24-.22*(u+280))
   sy+=wrap*(78+.19*(u+280))
  }
  }
  sx=Math.max(0,Math.min(W-1.001,sx));sy=Math.max(0,Math.min(H-1.001,sy))
  let ix=floor(sx),iy=floor(sy),h=4*(iy*W+ix),a=sx-ix,b=sy-iy
  let haze=heat*(side>0? .68: .86)*G(dist/277)*S(-900,-280,u)*(.88+.41*m)*S(1030,790,y)
  let lip=o*shape*G(dist/29)*.58,glint=reveal*G(v/23)*(1-S(.02,.21,o)),burn=flash*reveal*G(v/7)
  // Warm the haze and the passing trails near the opening. Uneven
  // transmission keeps the dark tip legible and the distant sky cool.
  let amber=0
  if(gold){
   const spread=side>0?340:250
   const bank=.33*G((u+180)/420)+.85*S(-310,540,u)+.68*G((u-510)/340)*G(dist/128)+.52*G((u-60)/175)*G(dist/98)
   const shafts=.88+.12*sin((u-side*dist*.51)*.021+2*m)+.18*m
   amber=heat*bank*shafts*exp(-dist/spread)*S(1110,810,y)
   haze*=.45;lip*=.65
  }
  for(let ch=0;ch<3;ch++){
   let p=h+ch,L=mix(mix(src[p],src[p+4],a),mix(src[p+W*4],src[p+W*4+4],a),b)
   if(side<0 && u< -790)L=mix(src[k+ch],L,S(-876,-835,u))
   if(side>0){
    L+=power*S(28,205,u)*1.17*Math.max(0,L-(ch===2?91:45))
    L*=1-.26*power*G((u-12)/102)*G((dist-140)/112)
   }
   let fade=o*S(791,922,y+15*m)*S(-710,-340,u);L=mix(L,ch===2?25:9,fade);out[k+ch]=L+(ch===0?103*haze+53*lip+92*glint+179*burn:ch===1?39*haze+43*lip+41*glint+155*burn:29*haze+87*lip+9*glint+83*burn)
  }
  if(amber>0){
   let k1=1-exp(-amber*1.05)
   out[k]=mix(out[k],247+.19*out[k],k1)
   out[k+1]=mix(out[k+1],155+.45*out[k+1],k1)
   out[k+2]=mix(out[k+2],43+.41*out[k+2],k1)
  }
  out[k+3]=255
  if(d>1||w<=0)continue
  // Offset the bright oval to the right. Its rounded left end is visible
  // inside the pointed black cut. Both masks are evaluated in cut space.
  let feather=12+18*(1-S(-820,-385,u))
  if(side<0)feather=mix(1.5,feather,S(-865,-460,u))
  let edge=S(1,-1-o*feather,d)*S(0,1,w)
  let rx=(u-688)/1196,profile=sqrt(Math.max(0,1-rx*rx))
  let half=reveal*(1.8+172*inner*profile),center=inner*(11-12*S(-150,470,u))
  let dz=z-center,di=abs(dz)-half
  let early=1-S(.002,.17,o)
  let oval=S(-516,-494,u)*S(1,-1-15*inner,di)
  let fill=mix(oval,S(2,-1,abs(z)-w),early)
  let q=Math.min(1,Math.max(-1,dz/(half+.1)))
  let f=tex(u-13*t,v+5*sin(.006*u-.6*t))
  let light=f+.10*G((q-.34)/.44)+.045*heat-.065*abs(q)**5
  light=mix(light,.17+.48*G(u/270)+.25*G((u-555)/320)+.16*f,early*.77)
  light+=.29*G(u/76)*G((v-8)/53)+.11*G((q-.56)/.055)+.65*flash
  light-=inner*(.12*S(.48,1.04,light)+.14*(1-S(-508,-137,u)))
  let col=lut[floor(2047*sat(light))]
  if(gold){
   const intensity=S(.26,.93,light)*fill*edge
   emission.data[k]=255;emission.data[k+1]=147+50*intensity
   emission.data[k+2]=53+43*intensity;emission.data[k+3]=255*intensity
  }
  let spill=inner*exp(-Math.max(0,di)/44-Math.max(0,-508-u)/93)
  let ray=inner*G((z-9)/19)*G((u+480)/172)
  let rim=o*exp(d/15)*S(-833,-410,u)
  for(let ch=0;ch<3;ch++){
   let dark=ch===0?9+spill*104+rim*72+ray*44:ch===1?6+spill*58+rim*65+ray*20:18+spill*32+rim*126+ray*8
   out[k+ch]=mix(out[k+ch],mix(dark,col[ch],fill),edge)
  }
 }
 g.putImageData(im,0,0)
 g.save();g.globalAlpha=S(.76,1.25,t);g.filter="blur(0.7px)";g.drawImage(canvas,0,0);g.restore()
 if(gold)scatter(t,heat)
 glow(ox,oy,930,14,'#ffb979',flash*.8+heat*.09)
 glow(ox,oy,180,178,'#ffe58a',flash+.41*heat)
 g.save();g.translate(ox,oy);g.rotate(-.413)
 glow(580,6,900,290,"#ff9960",heat*.28)
 glow(-195,8,321,65,"#ff874b",heat*.13)
 glow(370,8,1030,85+o*184,'#ffb956',heat*.29)
 glow(615,-46,560,105,'#fff2b7',heat*.25)
 glow(0,5,24,122,'#fff4a1',.76*heat)
 for(let [a,b,c,d,e] of sparks){
  let f=(a+t*(.17+.13*d))%1,x=(b-.42)*390+f*240,y=(c-.72)*187*o-58*f*o
  let alpha=sin(f*Math.PI)*S(1.14,2.75,t)*(.32+.68*d)
  glow(x,y,13,7,'#ffad43',alpha*.58)
  g.globalAlpha=alpha;g.fillStyle='#fff8c6';g.fillRect(x,y,2+e**5*20,1+1.7*d)
 }
 g.restore()
}
if(wide){
 const {nightAt}=await import('./execution-night-v003.mjs')
 const cache='.godot/execution-wide-sky'
 fs.mkdirSync(cache,{recursive:true})
 const scaled=createCanvas(1280,720),b=scaled.getContext('2d')
 // The vortex has its own steady clock, independent of the opening speed.
 const keys=[0,24,90,94,98,110,140,165,190,210,216,224,236,255,299]
 for(const i of [...keys,...Array.from({length:300},(_,n)=>n).filter(n=>!keys.includes(n))]){
  const file=cache+'/'+i+'.jpg'
  if(fs.existsSync(file))continue
  const t=i<97?0:i<180?1.04+(i-97)*3.5/83:4.54+(i-180)/30
  draw(nightAt(i/30,120),t)
  b.drawImage(canvas,0,0,1280,720)
  fs.writeFileSync(file,scaled.toBuffer('image/jpeg',97))
 }
}else{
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
if(steady){
 // The same clock drives both sides of the cut, including the final hold.
 // Warp the live star field through the unchanged v005 lens.
 const {nightAt}=await import('./execution-night-v003.mjs')
 for(let i=tail?134:0;i<(tail?189:F);i++){
  if(!still||keys.includes(i))await render(i,nightAt(i/30,120))
 }
 if(writer){writer.stdin.end();if((await done)[0])throw Error('Incomplete render')}
}else if(still){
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
}
