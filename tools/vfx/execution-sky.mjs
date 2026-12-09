import {figure} from './execution-figure.mjs'
import {createRequire} from 'node:module'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const require=createRequire(import.meta.url),{createCanvas,Path2D}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='assets/vfx/execution/scene/v002',W=1280,H=720,pi=Math.PI,{sin,cos,exp,abs,pow}=Math
fs.mkdirSync(dir,{recursive:true})
let seed=71,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const clamp=x=>Math.min(1,Math.max(0,x)),S=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const grid=Float32Array.from({length:65536},R),v=(x,y)=>grid[(x&255)+256*(y&255)]
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),u=S(0,1,x-i),w=S(0,1,y-j);return (v(i,j)*(1-u)+v(i+1,j)*u)*(1-w)+(v(i,j+1)*(1-u)+v(i+1,j+1)*u)*w}
function fog(x,y){let z=0;for(let a=.49;a>.004;a*=.55){z+=a*(noise(x,y)-.5);[x,y]=[1.66*x+1.21*y+15,1.21*x-1.66*y]}return z}
const canvas=createCanvas(W,H),g=canvas.getContext('2d'),sky=createCanvas(1800,1500),b=sky.getContext('2d'),im=b.createImageData(1800,1500)
for(let j=0;j<1500;j++)for(let i=0;i<1800;i++){
 let x=i-900,y=(j-820)*1.22,r=Math.hypot(x,y),a=Math.atan2(y,x)+r*.004,n=fog(x/180,y/145),m=fog(x/72+n*4,y/90),band=pow(.5+.5*sin(3*a+n*5),3),k=exp(-((r-320)**2)/113000),p=k*(.25+band*.65)*Math.max(0,.65+n+m),h=Math.max(0,p-.43),q=R()*3+16*(m+.3),o=4*(j*1800+i)
 im.data[o]=6+q+72*p+110*h;im.data[o+1]=7+q+65*p+175*h+18*k;im.data[o+2]=24+q*2+155*p+125*h+47*k;im.data[o+3]=255
}
b.putImageData(im,0,0)
for(let i=0;i<9300;i++){let x=1800*R(),y=1500*R(),s=.32+1.6*R()**9;b.fillStyle='rgba(220,226,255,'+(.16+.82*R())+')';b.fillRect(x,y,s,s)}
const tracks=Array.from({length:1950},()=>[45+R()**.73*620,R()*6.283,R()**4,R(),R()])
const dust=Array.from({length:680},()=>[R(),R(),R(),R()])
const {hero,glow,line}=figure(g,Path2D,S,clamp)
const ang=-.323
const light=createCanvas(1620,800),lg=light.getContext("2d")
function frame(t){
 let a=S(1.54,1.82,t),cut=S(1.66,1.91,t),o=S(2.07,4.89,t),flash=exp(-(((t-1.82)/.09)**2)),heat=cut*.17+o*.83
 g.fillStyle='#100e2a';g.fillRect(0,0,W,H)
 g.save();g.translate(640,285);g.rotate(ang)
 // Both halves carry the same stars away from the cut.
 let width=x=>cut*1.45+o*(77+x*.063+9*sin(x*.004+t*.45)+7*fog(x/70,t*.26)+3*fog(x/13,t*.4))
 for(let side of [-1,1]){
 g.save();g.beginPath();g.moveTo(-850,side*800);for(let x=-850;x<=850;x+=3)g.lineTo(x,side*width(x)*(side<0?1.15:.85));g.lineTo(850,side*800);g.closePath();g.clip()
 g.translate(0,side*o*54);g.rotate(-ang);g.translate(0,94);g.scale(1,.81);g.rotate(.035*t);g.drawImage(sky,-900,-820)
 for(let [r,h,l,k,j] of tracks){let u=h+t*(.08+.13*k)+.46*S(0,1.86,t),len=.002+l*(.04+.22*S(0,1.55,t))*(1-.67*o);g.beginPath();g.arc(0,0,r,u,u+len);g.strokeStyle='rgba(204,219,255,'+(.13+.63*j)+')';g.lineWidth=.43+k*1.12;g.stroke()}
 g.restore()}
 if(cut>0){
 g.save();g.beginPath();g.rect(-850,-650,1700*cut,1300);g.clip()
 lg.clearRect(0,0,1620,800);lg.save();lg.translate(810,400);for(let x=-810;x<810;x++){
 let w=width(x),n=fog(x/95-t*.32,t*.33),mid=-.15*w,span=w+35+o*125
 let L=lg.createLinearGradient(0,mid-span,0,mid+span),e=w/span*.5
 for(let [u,c] of [[0,'#ff662000'],[.5-e,'#ff8826bb'],[.5-e*.995,'#fff7a6'],[.5-e*.89,'#ffb338'],[.5-e*.49,'#fff499'],[.5,'#ffffee'],[.5+e*.55,'#fff6ab'],[.5+e*.92,'#ffb632'],[.5+e,'#fff6b5'],[.5+e*1.01,'#ff812bbd'],[1,'#ff491500']])L.addColorStop(u,c)
 lg.fillStyle=L;lg.fillRect(x,mid-span,1,2*span)
 if(o>.01){let y=mid+w*(.47+n);lg.fillStyle='#fffde538';lg.fillRect(x,y,1,-w*(.27+n));for(let j=0;j<15;j++){let u=fog(x/165-t*.36,j*7+t*.14),h=sin(j*19)*.72+u*.55;lg.fillStyle=j%3?'#fffef259':'#e877163b';lg.fillRect(x,mid+w*h,1,w*(.025+.27*abs(u)))}}
 }
 lg.restore();g.drawImage(light,-810,-400);for(let [u,v,k,j] of dust){let x=u*1610-805,y=(v>.5?1:-1)*width(x)*(1+((j+t*.23)%1)*1.7);line(x,y,x+2+k**6*61,y-1.3*k,'rgba(255,230,142,'+(.75*k*o)+')',.4+j*1.6)}
 glow(0,0,800,45+o*167,'#fff7b3',.27+flash);g.restore()
 }
 g.restore()
 glow(613,307,440,229,'#afa6ff',.22*(1-o));glow(610,294,460,360,'#ffad3b',.23*heat)
 // Distant ridges and broken reflections on the water.
 for(let j=0;j<3;j++){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=2){let y=531+j*15-(30+115*abs(x-640)/640)*(.48+fog(x/105,15*j+3)+.18*noise(x/10,j));g.lineTo(x,y)}g.lineTo(W,H);g.fillStyle=['#373059','#1e1a39','#0b0c20'][j];g.fill()}
 g.fillStyle='#111126';g.fillRect(0,550,W,170);glow(560,549,690,102,'#957df9',.43);glow(430,550,740,178,'#ff963c',.66*heat)
 for(let [u,v,k,j] of dust){for(let z=0;z<4;z++){let x=((u+z*.319)%1)*W,y=550+170*v*v,p=exp(-(((x-500)/370)**2)),l=(3+v*65)*k;line(x+4*sin(t+j*60),y,x+l,y,heat*p>.12?'rgba(255,189,92,'+(heat*p*j*.88)+')':'rgba(151,148,234,'+j*.31+')',.4+v)}}
 glow(610,290,180,165,'#fff5cf',.18+.72*flash)
 hero(t,a,o)
 if(flash>.01){glow(625,295,440,180,'#fff2b5',flash*.67);glow(625,295,8,260,'#ffffff',flash)}
}
const ff=spawn('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','-','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/scene.mp4'],{stdio:['pipe','inherit','inherit']})
const done=once(ff,'exit'),sheet=createCanvas(960,540)
for(let i=0;i<171;i++){frame(i/30);let n=[32,59,92,154].indexOf(i);if(n>=0)sheet.getContext('2d').drawImage(canvas,n%2*480,Math.floor(n/2)*270,480,270);if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain')}
ff.stdin.end();if((await done)[0])throw Error('encode');fs.writeFileSync(dir+'/preview.jpg',sheet.toBuffer('image/jpeg',95))
