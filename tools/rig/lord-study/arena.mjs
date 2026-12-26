// Offline Lord replay. Use the same empty battle stage as the Astra review.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage,Path2D}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-arena-c1/',source='tools/rig/lord-study/'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const cues={18:'a',43:'c',76:'f',127:'a',151:'f',161:'a',175:'f',187:'a',199:'f'}
const fps=30,ratio=.205/1.5,x0=320,y0=486
const mix=(a,b,t)=>a+(b-a)*t
function ease(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function plays(rapid){
 if(!rapid)return [
  [45,81,'strike'],[104,112,'defend'],[190,226,'venerate'],[252,260,'begone'],
  [283,291,'minionstrike',1],[317,324,'spectrumshift'],[370,378,'sovereignblade'],
  [422,458,'strike',1]]
 return ['strike','venerate'].flatMap((name,k)=>{
  const out=[]
  let held
  for(const [frame,cue] of Object.entries(cues)){
   const f=+frame+k*270
   if(cue==='a')held=f
   else{out.push([held??f-5,f,name,+(!k&&+frame===175),cue==='c']);held=null}
  }
  return out
 })
}
// Render inspect cards as input markers. Only the selected card moves.
// The hand, energy, intents and hit points belong to the static fixture.
const outline=new Path2D('M53 87 L42 79 Q32 66 39 54 Q30 35 51 26 Q70 5 88 25 L101 33 H419 Q445 33 446 61 V109 Q464 119 466 143 L447 134 V560 Q447 590 417 590 H82 Q54 590 54 563 V135 L36 144 Q39 120 53 111 Z')
function card(g,img,play,f){
 const [start,release,id,far,cancel]=play
 const age=f-start,t=f-release
 if(age<0||t>(cancel?11:10))return
 const targeted=['strike','minionstrike','sovereignblade'].includes(id)
 const aim=ease(age/Math.min(7,release-start)),exit=ease(t/(cancel?11:7))
 const lift=cancel?aim*(1-exit):aim
 const x0=id==='strike'?752:id==='defend'?508:640
 const x=mix(x0,606,lift)+(cancel?0:exit*84),y=mix(716,targeted?511:456,lift)-(cancel?0:exit*143)
 const scale=mix(.315,.386,lift)*(cancel?1:1-.55*exit)
 g.save()
 g.globalAlpha=ease(age/2)*(1-(cancel?ease((t-8)/3):exit))
 if(targeted&&t<0&&aim>.25){
  const tx=far?1023:814,ty=far?409:391
  g.save();g.globalAlpha*=aim
  const theta=Math.atan2(ty-254,tx-x-80)
  g.strokeStyle='#341a25';g.lineWidth=7;g.fillStyle='#ff5259'
  for(let i=1;i<11;i++){
   const u=i/12,b=1-u
   g.beginPath();g.arc(x*b*b+2*u*b*(x+80)+tx*u*u,(y-84)*b*b+2*u*b*254+ty*u*u,4+u*2.2,0,2*Math.PI)
   g.stroke();g.fill()
  }
  g.translate(tx,ty);g.rotate(theta);g.beginPath();g.moveTo(0,0);g.lineTo(-32,13);g.lineTo(-24,0);g.lineTo(-32,-13);g.closePath();g.lineJoin='round';g.stroke();g.fill()
  g.restore()
 }
 g.translate(x,y);g.rotate((x0-640)*.0007*(1-lift));g.scale(scale,scale);g.translate(-248,-303)
 g.shadowColor=t>=0&&!cancel?'#ffdc7f':'#4fffe9';g.shadowBlur=12
 g.strokeStyle=t>=0&&!cancel?'#ffe2a2':'#59fce5';g.lineWidth=10;g.stroke(outline);g.shadowBlur=0
 g.clip(outline);g.drawImage(img,0,0);g.restore()
}
export async function battlefield(dir,rapid){
 const arena=await loadImage('assets/vfx/shared/arena/v001/export/arena.png')
 const cv=C(1280,720),g=cv.getContext('2d'),half=C(660,520),h=half.getContext('2d')
 const playsHere=plays(rapid),cards={}
 for(const id of new Set(playsHere.map(p=>p[2])))cards[id]=await loadImage('design/cards/frames/'+id+'.jpg')
 const meteor=require('../../vfx/meteor/meteor.js')(g,null,null,require('../../vfx/meteor/orbit.js').orbitGeometry,
  ctx=>require('../../vfx/meteor/crystal.js')(ctx,true,require('../../vfx/meteor/shatter.js')),
  {clock:t=>t,illuminate:require('../../vfx/meteor/light.js')},true)
 g.imageSmoothingQuality='high';h.imageSmoothingQuality='high'
 return (f,actor,X,Y,s)=>{
  g.drawImage(arena,0,0)
  const t=rapid?0:(f-539)/fps
  const lift=ease((t-.26)/1.76)
  g.save();g.globalAlpha=(1-lift*.52)*(1-ease((t-2.98)/.94))
  g.fillStyle='rgba(0,0,0,.29)';g.beginPath();g.ellipse(x0-11/1.5,y0,(48-14*lift)/1.5,4,0,0,Math.PI*2);g.fill();g.restore()
  h.clearRect(0,0,660,520);h.drawImage(actor,0,0,660,520)
  const z=ratio/s
  g.drawImage(half,x0-X*z,y0-Y*z,actor.width*z,actor.height*z)
  for(const [,fire,name,far,cancel] of playsHere){
   const age=(f-fire)*1000/fps
   if(name!=='strike'||cancel||age<110||age>1220)continue
   g.save();g.beginPath();g.rect(0,54,1280,492);g.clip()
   meteor(age,!!far,false,false,false,true);g.restore()
  }
  for(const [x,y] of [[817,467],[1026,485]]){
   g.save();g.beginPath();g.rect(x-72,y-4,144,9);g.rect(x-23,y-9,46,19);g.clip()
   g.drawImage(arena,0,0);g.restore()
  }
  for(const play of playsHere)card(g,cards[play[2]],play,f)
  fs.writeFileSync(dir+'frames/'+String(f).padStart(3,'0')+'.jpg',cv.toBuffer('image/jpeg',96))
 }
}

const modes=[['rapid',510],['mixed',701]]
function prepare(){
 fs.mkdirSync(root,{recursive:true})
 fs.writeFileSync(root+'cues.json',JSON.stringify(cues))
 for(const extra of [[],['--skill']]){
  execFileSync('dotnet',['run','--project',source+'Score.csproj','--artifacts-path',root+'dotnet','-c','Release','--','--rapid',...extra],{stdio:'inherit'})
  execFileSync(process.execPath,[source+'attack.mjs','rapid',...extra],{stdio:'inherit'})
 }
}
async function drawAll(permanent=false){
 const tasks=[]
 for(const [id,n] of modes){
  if(permanent&&id==='rapid')continue
  const args=id==='rapid'?['--rapid']:[],last=id==='rapid'?n:539
  fs.mkdirSync(root+(permanent?'void':id)+'/frames',{recursive:true})
  if(permanent)args.push('--void')
  else execFileSync(process.execPath,[source+'flow.mjs','arena','check',...args],{stdio:'inherit'})
  for(let i=0;i<last;i+=90)tasks.push([i,Math.min(last,i+90),...args])
 }
 if(!permanent)tasks.unshift(['death'])
 await Promise.all(Array.from({length:5},async()=>{
  while(tasks.length){
   const child=spawn(process.execPath,[source+'flow.mjs','arena',...tasks.shift()],{stdio:'inherit'})
   assert.equal((await once(child,'close'))[0],0)
  }
 }))
}
function encode(permanent=false){
 const run=args=>execFileSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'})
 const h264=['-an','-c:v','libx264','-crf','15','-g','10','-pix_fmt','yuv420p','-movflags','+faststart']
 for(const [id,n] of permanent?[['void',539]]:modes){
  const frames=root+id+'/frames/%03d.jpg'
  run(['-framerate','30','-i',frames,'-frames:v',String(n),...h264,root+id+'.mp4'])
  run(['-framerate','15','-i',frames,'-frames:v',String(n),'-vf','crop=448:368:90:166,scale=896:736:flags=lanczos',...h264,root+id+'-close.mp4'])
 }
 if(permanent)return
 run(['-framerate','30','-start_number','120','-i',root+'rapid/frames/%03d.jpg','-filter_complex',
  'trim=end_frame=120,fps=15,scale=864:486:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-frames:v','60','-loop','0',root+'triple.gif'])
}
function pages(){
 const template=fs.readFileSync(new URL('./flow.html',import.meta.url),'utf8')
 for(const [id,n] of modes){
  const clip=read(root+id+'/track.json'),rapid=id==='rapid'
  assert.equal(clip.tracks.length,n)
  clip.battle={x0,y0,scale:ratio/.5}
  let html=template
  if(rapid){
   const ranges=[[10,64,'攻击取消'],[68,116,'直接攻击'],[119,238,'攻击三连'],[280,332,'施法取消'],[338,386,'直接施法'],[389,506,'施法三连']]
   const loop=ranges.map(([a,b,l])=>'<button data-range="'+a+','+b+'">'+l+'</button>').join('')
   html=html.replace(/<section id="joins">.*?<\/section>/,'<section id="joins"><b>局部循环</b>'+loop+'<button data-range="">整段</button></section>')
   clip.events=['打击','崇拜'].flatMap((name,k)=>{
    const offset=270*k
    return [[18,42,name+'拖牌'],[43,56,'取消'],[76,108,'直接出牌'],[127,150,name+'蓄势'],[151,174,'第一张'],[175,198,'第二张'],[199,232,'第三张']]
     .map(([a,b,label])=>({at:a+offset,end:b+offset,label}))
   })
  }
  html=html.replaceAll('连续动作衔接',rapid?'连续出牌':'混合动作')
   .replace('src="flow.mp4"','src="'+id+'.mp4"')
   .replace('>全身<','>战场<').replace('>腰胯与双腿<','>人物近景<').replace('>尾巴<','>腿与尾巴<')
   .replace('</strong>','</strong><a style="color:#ffda9e" href="'+(rapid?'mixed.html':'index.html')+'">'+(rapid?'看混合动作':'看连续出牌')+' ↗</a>')
   .replace('青色为尾骨，金色为双腿','离线预览 · 手牌和数值固定')
   .replace('max-width:1200px','max-width:1312px')
   .replace('{{DATA}}',JSON.stringify(clip))
  fs.writeFileSync(root+(rapid?'index':'mixed')+'.html',html)
 }
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2]||'video'
 if(mode==='void'){await drawAll(true);encode(true);process.exit(0)}
 if(mode==='video')prepare()
 if(['video','render'].includes(mode))await drawAll()
 if(['video','render','encode'].includes(mode))encode()
 pages()
}
