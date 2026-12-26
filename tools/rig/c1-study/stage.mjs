import {deathPass} from './dissolve.mjs'
let death
import {paintGuardHand} from '../guard-hand-v030.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {wing} from '../wings-v032.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const queued=process.argv[2]==='queue',flow=queued||process.argv[2]==='flow'
const arena=queued&&process.argv.includes('--arena')?await (await import('./arena.mjs')).battlefield():null
const dir='build/c1-motion/',dest=flow?dir+process.argv[2]+'/':dir
const rig=flow?{frames:JSON.parse(fs.readFileSync(dest+'frames.json'))}:JSON.parse(fs.readFileSync(dir+'rig.json'))
const W=1248,H=900,cv=createCanvas(W,H),g=cv.getContext('2d'),wc=createCanvas(W,H),wg=wc.getContext('2d')
const layers=process.argv.includes('--layers'),live=layers||process.argv.includes('--live')
const bank=dir+'live/frames/'
const small=live?createCanvas(W/2,H/2):null
function saveLive(type,i){
 const ctx=small.getContext('2d')
 ctx.clearRect(0,0,W/2,H/2)
 ctx.drawImage(cv,0,0,W/2,H/2)
 fs.writeFileSync(bank+type+i+'.png',small.toBuffer('image/png'))
}
if(live)fs.mkdirSync(bank,{recursive:true})
const clamp=x=>Math.min(1,Math.max(x,0))
function curve(t,...a){
 for(let i=2;i<a.length;i+=2)if(t<a[i]){
 const u=clamp((t-a[i-2])/(a[i]-a[i-2]))
 return a[i-1]+(a[i+1]-a[i-1])*u*u*(3-2*u)}
 return a.at(-1)
}
// Use the v080 actor's own transparent pass, relative to its palm.
const tracks={},guardFrames=rig.frames.filter(f=>f.mode==='guard')
const dialLayer=createCanvas(280,280),dc=dialLayer.getContext('2d'),pixels=dc.createImageData(280,280)
function dial(i,j,t,mode,grip){
 const attack=mode==='attack'
 if(queued&&!tracks[mode])tracks[mode]=fs.readFileSync(dest+mode+'.rgba')
 if(!tracks[mode]){
   execFileSync('dotnet',['run','--project','tools/rig/c1-study/Dial.csproj','--artifacts-path',dir+'dotnet','-c','Release','--',mode],{stdio:'inherit'})
   tracks[mode]=fs.readFileSync(dir+(attack?'decree':'dial')+'.rgba')
 }
 const dialFrames=tracks[mode]
 // Compress only the held pose. Release and reformation play at native speed.
 const frame=queued?i:attack?(i<14?Math.round(i*16/13):i<20?16+Math.round((i-13)*20/7):i+16):i
 const start=frame*(pixels.data.length+8)
 const dx=dialFrames.readFloatLE(start),dy=dialFrames.readFloatLE(start+4)
 pixels.data.set(dialFrames.subarray(start+8,start+8+pixels.data.length))
 dc.putImageData(pixels,0,0)
 if(attack){
   const [wx,wy]=j.fw
   g.drawImage(dialLayer,Math.round(wx+dx)-140,Math.round(wy+dy)-140)
   return
 }
 const hold=grip??curve(t,0,0,.53,1,1.25,1,1.455,0)
 g.drawImage(dialLayer,Math.round(j.fw[0]+32+15*hold+dx)-140,Math.round(j.fw[1]-19-6*hold+dy)-140)
}
fs.mkdirSync(dir+'stage',{recursive:true})
for(const {mode,i,t,j,open,turn,clock:time,mix,grip} of rig.frames){
 if(flow?!arena&&mode==='idle':process.argv.length>2&&!process.argv.slice(2).includes(mode))continue

 const power=mode==='power',body=await loadImage((mode==='idle'?dir:dest)+'body/'+mode+i+'.png')
 const [cx,cy]=j.chest
 const arm=curve(t,.23,0,.64,1,.85,.97,1.06,.95,1.57,0)
 const fan=curve(t,.31,0,.72,1,.91,.98,1.02,.97,1.49,0)
 const alpha=power?curve(t,.21,0,.37,1,1.27,1,1.57,0):0
 const settle=curve(t,.28,0,.54,-.42,.76,.33,1.03,0,1.46,.45,1.64,0)
 const detach=power?curve(t,.08,0,.38,1,1.20,1,1.68,0):0
 let x=(j.fw[0]+30)*(1-detach)+(cx+120)*detach+21*Math.sin(Math.PI*detach)
 let y=(j.fw[1]-88)*(1-detach)+(cy-118-72*open)*detach
 const q=(a,b)=>curve(t,a,0,b,1)
 let spin=0,loss=0,opacity=1,flash=0
 function target(u,X,Y){x+=(X-x)*u;y+=(Y-y)*u}
 let clock=8+t,alignment=null,size=1
 if(mode==='attack'||mode==='skill'){
  opacity=0
 }else if(mode==='guard'){
  // v044: a delayed palm anchor, then eight independently settling rings.
  const reach=curve(t,.015,0,.30,1,.72,1,1.16,0),arc=Math.sin(Math.PI*reach)
  const [px,py]=guardFrames[Math.max(0,i-3)].j.fw
  clock+=.8
  x=px+30;y=py-88+3.15*Math.sin(clock*Math.PI/2)
  target(reach,j.fw[0]+91,j.fw[1]-32)
  x+=19*arc;y-=18*arc
  size=curve(t,.08,1,.39,1.78,.48,1.72,.69,1.72,1.15,1)*84/69
  alignment=[0,3,6,2,5,7,1,4].map(k=>curve(t-.012*k,.09,0,.31,1,.65,1,1.05,0))
  clock+=(.40-t)*curve(t,.14,0,.38,1,.66,1,1.14,0)
 }else if(mode==='command'){
  // Match the v047 30-frame lead-in at 50 fps and its palm lag.
  clock+=.6
  const hand=rig.frames.find(f=>f.mode==='command'&&f.i===Math.max(0,i-3)).j.fw
  x=hand[0]+30;y=hand[1]-95+3.15*Math.sin((clock-.09)*Math.PI/2)
  size=84/69
 }else if(mode==='dispatch'){
  // v048 shortens the usual 90 ms lag as the palm rises.
  clock+=.6
  const delay=.09-.08*curve(t,-.08,0,.07,1,.69,1,.87,0)
  const f=Math.max(0,i-30*delay),a=Math.floor(f)
  const frames=rig.frames.filter(frame=>frame.mode==='dispatch')
  const hand=frames[a].j.fw.map((v,k)=>v+(frames[a+1].j.fw[k]-v)*(f-a))
  x=hand[0]+30;y=hand[1]-95+3.15*Math.sin((clock-delay)*Math.PI/2)
  size=84/69
 }else if(mode==='sweep'){
  clock+=.56
  const hand=rig.frames.find(f=>f.mode==='sweep'&&f.i===Math.max(0,i-4)).j.fw
  x=hand[0]+30;y=hand[1]-95+3.15*Math.sin((clock-.09)*Math.PI/2)
  size=84/69
 }else if(mode==='landing'){
  const close=q(.17,.36)
  target(close,j.fw[0]+21,j.fw[1]-13);opacity=1-q(.31,.36)
  flash=q(.29,.36)*(1-q(.36,.51))
 }else if(mode==='death'){opacity=0}
 else if(mode==='idle'){y+=3*Math.sin(t*Math.PI/2)}
 if(flow&&mode!=='idle'){
  clock=8+time
  y+=3*Math.sin(time*Math.PI/2)
  if(mode!=='hurt')opacity=1-mix
 }
 const ball=opacity>.001?orb(clock,8,2,loss,alignment,spin):null
 let r=(mode==='landing'?69*(1-q(.19,.36)):69+5*(flow?curve(time??t,.31,0,.72,1,.91,.98,1.02,.97,1.49,0):fan))*size
 if(layers&&ball){
  const end={guard:38,power:59,command:34,dispatch:25,sweep:44}[mode]
  const rest=1-curve(Math.min(i,end-i),0,0,4,1)
  target(rest,j.fw[0]+30,j.fw[1]-88)
  r+=(84-r)*rest
 }
 if(alpha){
  wg.clearRect(0,0,W,H);wg.save();wg.translate(310,90)
  const delay=curve(t,.22,0,.48,.09,.71,0,1.05,0,1.32,-.07,1.54,0)
  wing(wg,cx+3,cy+14,1,clamp(arm-delay),clamp(fan-delay),settle,1,fan)
  wing(wg,cx-30,cy+12,-1,arm,fan,settle,1,fan)
  wg.restore()
 }
 const dress=flow?null:await loadImage(dir+'body/dress'+mode+i+'.png')
 for(const type of (flow?[mode]:power?['power','plain','dresspower']:[mode,'dress'+mode])){
  const bg=g.createRadialGradient(610,410,90,610,410,780)
  bg.addColorStop(0,'#424863');bg.addColorStop(1,'#191d30')
  if(arena||live)g.clearRect(0,0,W,H)
  else {g.fillStyle=bg;g.fillRect(0,0,W,H)}
  if(layers&&type.startsWith('dress'))continue
  if(mode==='death'){
   death??=deathPass(g,createCanvas,rig.frames.filter(f=>f.mode==='death'),layers?mask=>fs.writeFileSync(bank+'erosion.png',mask.toBuffer('image/png')):null)
   death(t,type==='death'?body:dress,type!=='death')
   if(live){if(type==='death')saveLive(layers?'fx-death':type,i);continue}
   fs.writeFileSync(dir+'stage/'+type+i+'.jpg',cv.toBuffer('image/jpeg',94))
   continue
  }
  if(!live){g.globalAlpha=1;g.fillStyle='#19192f99';g.beginPath();g.ellipse(590,841,149,12,0,0,Math.PI*2);g.fill();g.globalAlpha=1}
  if(type==='power'&&alpha){g.globalAlpha=alpha;g.drawImage(wc,0,0);g.globalAlpha=1}
  if(layers&&type==='power'){saveLive('fx-wings',i);g.clearRect(0,0,W,H)}
  const clean=type.startsWith('dress')
  g.globalAlpha=1
  if(!layers)g.drawImage(clean?dress:body,150,-6);g.globalAlpha=1
  function glint(px,py,s){
   g.beginPath();for(let k=0;k<8;k++){const rad=k%2?s*.19:s;g.lineTo(px+rad*Math.cos(k*Math.PI/4),py+1.45*rad*Math.sin(k*Math.PI/4))}g.fill()
  }
  if(!clean&&type!=='plain'){
   g.save();g.translate(310,90)
   if(ball){g.globalAlpha=opacity;g.save();g.translate(x,y);g.drawImage(ball,-r,-r,2*r,2*r);g.restore()}
   if(mode==='skill'||mode==='attack'){g.globalAlpha=mix??1;dial(i,j,t,mode,grip)}
   if(mode==='guard'&&turn){
     // Keep the fingers in front of the returning orbits, as in v044.
     g.save();g.translate(...j.fw);g.rotate(-.07*turn);g.scale(.46,.46)
     paintGuardHand(g,Path2D,turn)
     g.restore()
   }
   if(mode==='command'){
     const shine=(px,py,k,scale)=>{
       if(!k)return
       g.save();g.translate(px,py);g.scale(scale,scale);g.globalAlpha=k
       const grad=g.createRadialGradient(0,0,0,0,0,42)
       grad.addColorStop(0,'#fff7cd');grad.addColorStop(1,'#ffbd5400')
       g.fillStyle=grad;g.fillRect(-43,-43,86,86)
       g.fillStyle='#fffbe6';g.fill(new Path2D('M0 -28 L4 -4 L19 0 L4 4 L0 28 L-4 4 L-19 0 L-4 -4 Z'));g.restore()
     }
     if(t>=.48&&t<.60){
       const [wx,wy]=rig.frames.find(f=>f.mode==='command'&&f.i===14).j.nw
       shine(wx+12,wy-53,curve(t,.48,1,.52,.62,.60,0),.44)
     }
     shine(x,y,curve(t,.46,0,.50,1,.58,.42,.76,0),1.24)
   }
   if(flash){
    const [wx,wy]=j.fw
    g.globalAlpha=flash;g.fillStyle='#fff3b5'
    if(mode==='landing'){glint(x,y,34);for(let z=-1;z<=1;z++)glint(x+z*43,y+31,8)}
    else glint(wx+78,wy-6,16)
   }
   g.restore()
  }
  if(live){if(!clean)saveLive((layers?'fx-':queued?'q':'')+type,i)}
  else if(arena)await arena(cv)
  else fs.writeFileSync(dest+'stage/'+type+i+'.jpg',cv.toBuffer('image/jpeg',94))
 }
}
if(!flow){
fs.writeFileSync(dir+'data.js','const rig='+JSON.stringify(rig))
fs.copyFileSync('tools/rig/c1-study/player.html',dir+'index.html')
}
