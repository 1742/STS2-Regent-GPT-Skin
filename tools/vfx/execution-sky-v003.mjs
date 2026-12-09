import {createRequire} from 'node:module'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {figure} from './execution-figure.mjs'
const require=createRequire(import.meta.url),{createCanvas,Path2D}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='assets/vfx/execution/scene/v003',W=1920,H=1080
fs.mkdirSync(dir,{recursive:true})
const {sin,cos,exp,abs,sqrt,atan2,floor}=Math,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t
function S(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const bell=x=>exp(-x*x)
let seed=412,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const grid=Float32Array.from({length:65536},R)
function n(x,y){
 let i=floor(x),j=floor(y),u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v)
 let a=(j&255)*256,b=((j+1)&255)*256,k=(i+1)&255;i&=255
 return mix(mix(grid[a+i],grid[a+k],u),mix(grid[b+i],grid[b+k],u),v)-.5
}
function fb(x,y){let z=0;for(let a=.72;a>.009;a*=.54){z+=a*n(x,y);let q=x;x=1.78*x+1.09*y+19;y=1.09*q-1.78*y}return z}
const c=createCanvas(W,H),g=c.getContext('2d'),img=g.createImageData(W,H),pix=img.data,{hero,glow,line}=figure(g,Path2D,S,clamp)
const small=createCanvas(960,540),sg=small.getContext('2d')
// Periodic angular texture. A soft wake and a narrow core share the same moving head.
const N=4096,M=2048,st=new Float32Array(N*M)
for(let i=0;i<14200;i++){
 let x=R()*N,y=R()*(M-40)+20,l=12+R()**3*530,w=1.02+R()**5*3.7,p=.043+R()**4*.79
 for(let dy=-Math.ceil(w*3);dy<=w*3;dy++){
 let k=(floor(y)+dy)*N,h=p*(bell(dy/w)+.13*bell(dy/(w*3)))
 for(let j=0;j<l;j++)st[k+((floor(x)+j)&4095)]+=h*S(0,.76,j/l)*S(1,.89,j/l)
 }
}
function trail(x,y){
 let i=floor(x),j=floor(y),u=x-i,v=y-j,k=(i+1)&4095;i&=4095;j=Math.min(2046,j)*N
 return mix(mix(st[j+i],st[j+k],u),mix(st[j+N+i],st[j+N+k],u),v)
}
// Cache a continuous cloud volume slice. Long shelves of shadow interrupt two sunlit banks.
const A=2400,B=620,cloud=new Float32Array(A*B)
for(let j=0;j<B;j++)for(let i=0;i<A;i++){
 let x=(i-1070)/1.5,y=(j-310)/1.5,m=fb(x/175,y/66),q=fb(x/82+2*m,y/23+m),f=fb(x/29,y/6+q*2),z=y+16*m+6*q
 let lower=bell((z-32+.024*x)/34),upper=bell((z+59-22*sin(x/150))/33)*S(-145,260,x)
 let bank=fb(x/124+q,y/30+1.7*m),silver=bell((bank+.075)/.042)*S(-.2,.42,f+q)
 cloud[j*A+i]=.29+.56*lower+.59*upper+.14*sin(x/95)+.34*m+.24*q+.12*f+.24*silver+.23*bell(x/105)*bell(y/65)-.24*S(0,.25,bank)
}
const gold=[[40,22,50],[91,48,57],[155,83,52],[212,131,65],[246,178,88],[255,212,123],[255,236,170],[255,249,210],[255,255,247]]
const lut=Array.from({length:1024},(_,i)=>{let f=i/1024*8,j=floor(f);return gold[j].map((v,k)=>mix(v,gold[j+1][k],f-j))})
// A shallow flooded stone plain. Project world coordinates towards the horizon,
// differentiate the relief for side lighting and break up the reflected light.
const horizon=542,ground=new Float32Array(W*H*3),mist=new Float32Array(W*H)
function relief(x,z){let a=fb(x*.75,z*.86),b=fb(x*3+a,z*3);return a+.29*b+.08*fb(x*17,z*16)+.12*abs(sin(5*a+2*b))}
for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let x=i/1.5,y=j/1.5,k=j*W+i
 if(y<horizon){mist[k]=fb(x/205,y/119)+.16*fb(x/32,y/24);continue}
 let d=(y-horizon+6)/184,z=4/d,X=(x-640)/172/d,h=relief(X,z),e=.045/d,dx=(relief(X+e,z)-h)/e,dz=(relief(X,z+e)-h)/e
 let swell=fb(X*.47,z*.83),wet=S(.075,-.085,h+swell*.37),ripple=fb(X*1.8,z*8),s=(.36+dz*.42-dx*.21)/sqrt(1+dx*dx+dz*dz),spec=bell((dz-.42)/.39)*bell(dx/1.24),light=clamp(.18+s*.61+spec*.51+h*.45+swell*.64)
 let ref=bell((x-610+230*ripple)/(178+210*d)),water=.13+.79*ref*S(-.18,.32,ripple+swell*.65)+.23*bell((ripple-.18)/.046)
 ground[3*k]=mix(light,water,wet);ground[3*k+1]=wet;ground[3*k+2]=ref
}
const motes=Array.from({length:430},()=>[R(),R(),R(),R()])
function frame(t){
 let swing=S(1.54,1.82,t),cut=S(1.66,1.91,t),open=S(2.06,4.93,t),flash=bell((t-1.82)/.09),heat=.095*cut+.905*open,spin=255*t+240*S(.2,2,t)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 let k=j*W+i,x=i/1.5,y=j/1.5,r,b,l,grain=(grid[k&65535]-.5)*3
 if(y>=horizon){
 let a=ground[3*k],wet=ground[3*k+1],ref=ground[3*k+2],d=S(542,586,y),v=a*(.65+.35*ref),sun=heat*(.09+1.15*v+.19*wet*ref)*S(542,569,y)
 r=mix(21,14+72*v,d)+sun*161;l=mix(18,14+65*v,d)+sun*94;b=mix(40,31+114*v,d)+sun*42;r+=32*heat*(1-d);l+=13*heat*(1-d);b+=15*(1-d)
 }else{
 let m=mist[k],u=.937*(x-640)-.349*(y-285),v=.349*(x-640)+.937*(y-285)
 // A tilted ellipse with a visible left tip and its far end beyond the frame.
 let q=(u-205)/756,shape=Math.max(0,1-q*q),w=128*open*shape**.66,mid=-w*.10,D=abs(v-mid)-w
 let gate=S(-560,-510,u)*S(1650*cut-600,1650*cut-630,u)*cut
 let pull=w*exp(-Math.max(0,D)/138),side=v<mid?-1:1
 let yy=y-side*pull*.87,xx=x-side*pull*.35
 let X=xx-668+.16*(yy-510),Y=(yy-509)*1.09,rad=sqrt(X*X+Y*Y),ang=atan2(Y,X),a=ang+.00069*rad
 let fan=.14+.86*bell((cos(a)+.48)/.72),ring=S(13,126,rad)*bell((rad-235)/348),p=fan*ring
 let rr=rad*2.1+1.6*m+open*18*sin(yy*.026+xx*.014)*exp(-abs(D)/72)
 let phase=ang*651.8986-spin-.69*rad
 let streak=trail(phase,rr),soft=trail(ang*651.8986-spin*.72+200,rr*.69+30)
 let light=p*(.34+.33*m+.19*soft)+.39*bell((rad-161)/74)*fan
 let stars=(1-exp(-streak*1.42))*p*(1.45+.28*sin(t*2+rad))+.28*soft*p
 let haze=heat*bell(D/170),edge=open*bell(D/12),hot=gate*bell(v/(2+flash*2))*(1-S(.01,.19,open))
 r=13+15*m+light*98+stars*182+haze*84+edge*74+hot*238
 l=11+14*m+light*111+stars*181+haze*46+edge*65+hot*172
 b=34+29*m+light*227+stars*155+haze*67+edge*122+hot*60
 let veil=gate*bell(v/22)*(1-open);r+=veil*102;l+=veil*48
 if(D<1&&w>.1){
 let cx=clamp((u+710-14*t)/1599)*2397,cy=clamp(.5+(v-mid)/(185+w*1.5)+.018*sin(u*.009-t*.7))*617
 let ix=floor(cx),iy=floor(cy),h=iy*A+ix
 let f=mix(mix(cloud[h],cloud[h+1],cx-ix),mix(cloud[h+A],cloud[h+A+1],cx-ix),cy-iy)
 let lip=exp(D/8),depth=1-S(-.1,.95,abs(v-mid)/(w+.1))
 let val=f*.83+.105*depth-.16*lip+.075-.21*(1-S(-555,-180,u))+.14*bell((v-mid-33)/12)+.16*(1-open)
 let col=lut[floor(clamp(val)*1023)],alpha=S(1,-1,D)*S(0,2,w)
 r=mix(r,col[0]+lip*24,alpha);l=mix(l,col[1]+lip*14,alpha);b=mix(b,col[2]+lip*39,alpha)
 }
 let fade=S(466,542,y+11*m),fog=bell((y-503)/54)
 r=mix(r,21,fade)+fog*heat*32;l=mix(l,18,fade)+fog*heat*13;b=mix(b,40,fade)+fog*15
 }
 pix[4*k]=r+grain;pix[4*k+1]=l+grain;pix[4*k+2]=b+grain;pix[4*k+3]=255
 }
 g.putImageData(img,0,0);g.save();g.filter="blur(0.72px)";g.drawImage(c,0,0);g.restore()
 g.save();g.scale(1.5,1.5)
 for(let [a,b,d,e] of motes){
 let f=(a+t*(.1+.11*d))%1,x=614+(b-.5)*900+f*90,y=300-(x-614)*.37+(e-.5)*(45+220*f)-f*43
 g.globalAlpha=open*sin(f*Math.PI)*(.35+.65*e);glow(x,y,5+d*6,3+d*4,'#ffb33e',g.globalAlpha*.56);line(x,y,x+1+6*d**6,y-.6-2*d,'#fff4bc',.6+1.2*d)
 }
 g.globalAlpha=1;glow(613,288,105,104,'#fff3aa',.35*open+flash);glow(614,288,510,4,'#ffdfad',flash)
 g.restore()
 sg.drawImage(c,0,0,960,540);g.save();g.globalCompositeOperation='screen';g.globalAlpha=.24;g.filter='blur(17px)';g.drawImage(small,0,0,W,H);g.restore()
 g.save();g.scale(1.5,1.5);hero(t,swing,open);g.restore()
}
const still=process.argv.includes('--stills'),frames=[40,60,97,156],sheet=createCanvas(1280,720)
const ff=still?null:spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','30','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/scene.mp4'],{stdio:['pipe','inherit','inherit']})
const done=ff&&once(ff,'exit')
for(let i=0;i<171;i++){
 let j=frames.indexOf(i);if(still&&j<0)continue
 frame(i/30)
 if(j>=0){sg.drawImage(c,0,0,960,540);sheet.getContext('2d').drawImage(small,j%2*640,floor(j/2)*360,640,360);if(j===0||j===3)fs.writeFileSync(dir+'/'+(j?'open':'wind')+'.jpg',c.toBuffer('image/jpeg',96))}
 if(ff&&!ff.stdin.write(c.data()))await once(ff.stdin,'drain')
}
if(ff){ff.stdin.end();if((await done)[0])throw Error('encode')}
fs.writeFileSync(dir+'/preview.jpg',sheet.toBuffer('image/jpeg',94))
