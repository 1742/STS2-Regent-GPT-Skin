// node tools/game/wing-review.mjs <Astra capture> <Lord capture>
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const req=createRequire(import.meta.url)
const ff=req.resolve('../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const {createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const out='build/void-wings/'
fs.mkdirSync(out,{recursive:true})
const sources=process.argv.slice(2).map(dir=>{
 const frames=fs.readFileSync(path.join(dir,'motions.csv'),'utf8').trim().split(/\r?\n/).slice(1)
  .map((line,i)=>{const [time,,,name]=line.split(',');return {t:+time,name,i}})
 const cues=frames.filter(({name},i)=>name!==frames[i-1]?.name)
 return (id,n,offset)=>{
  const cue=cues.filter(c=>c.name===id).at(n)
  assert(cue,id)
  const t=cue.t+offset
  const frame=frames.find(v=>v.t>=t-.0125)
  return path.join(dir,'f'+String(frame.i).padStart(5,'0')+'.jpg')
 }
})
assert.equal(sources.length,2)
const cv=createCanvas(1280,528),g=cv.getContext('2d')
const fps=30
const ffmpeg=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x528','-r',String(fps),'-i','-',
 '-an','-c:v','libx264','-g','12','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+'battle.mp4'],{stdio:['pipe','inherit','inherit']})
const done=once(ffmpeg,'close')
g.imageSmoothingQuality='high'
g.textBaseline='middle'
for(const [id,n,start,len,label] of [
 ['powerBody',0,-.25,2.46,'虚空形态'],['powerBody',1,-1.3,3.4,'待机与展翼'],
 ['guard',0,-.22,1.94,'防御'],['landing',0,-.46,2.75,'白龙迫降'],
 ['strike',0,-.21,2.12,'打击'],['skill',0,-.21,2.12,'崇拜'],['hurt',-1,-.23,1.8,'受击与回位']
]){
 for(let f=0;f<Math.round(len*fps);f++){
  g.fillStyle='#121421';g.fillRect(0,0,1280,528)
  const pair=await Promise.all(sources.map(source=>loadImage(source(id,n,start+f/fps))))
  pair.forEach((img,k)=>{
   const x=k*642
   g.drawImage(img,108,208,406,300,x,56,638,472)
   g.font='bold 23px Microsoft YaHei';g.fillStyle='#f1d7a7'
   g.fillText(k?'Lord':'Astra',x+23,28)
   g.font='20px Microsoft YaHei';g.fillStyle='#ebedff'
   g.fillText(label,x+435,28)
  })
  if(id==='strike'&&f===19)fs.writeFileSync(out+'strike.jpg',cv.toBuffer('image/jpeg',96))
  if(!ffmpeg.stdin.write(cv.data()))await once(ffmpeg.stdin,'drain')
 }
}
ffmpeg.stdin.end()
assert.equal((await done)[0],0)
