'use strict'
const {fs,here,art,sha,dir,json,pixels,load,bounds,execFileSync}=require('./base.cjs')
const cap=n=>art('stage',n)
async function main(){
 const source={},measurements={}
 for(const name of ['astra.png','lord.png','duet.jpg','empty.jpg']){
  const f=here('assets/character/lord/void/v003/captures',name)
  if(!fs.existsSync(cap(name)))fs.copyFileSync(f,dir(cap(name)),fs.constants.COPYFILE_EXCL)
  if(sha(f)!==sha(cap(name)))throw Error('Capture mismatch '+name)
  source[name]=sha(f)
 }
 const ff=here('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
 for(const [key,sec] of [['center',.5],['live',14.9]]){
  const n='card-'+(key==='live'?'shift':key)+'.png'
  const f=here('design/character/void-lord/duet-live-v001',key+'.mp4')
  if(!fs.existsSync(cap(n)))execFileSync(ff,['-loglevel','error','-ss',String(sec),'-i',f,'-frames:v','1',dir(cap(n))],{windowsHide:true})
  source[n]=sha(cap(n))
 }
 for(const n of ['astra.png','lord.png','duet.jpg','empty.jpg']){
  const g=await load(cap(n)),a=pixels(g)
  const b=(r,test)=>bounds(a,1280,r,test)
  const bright=(r,g,b)=>Math.max(r,b)>100
  const m=measurements[n]={subject:b([230,258,397,494],bright), feet:b([265,484,357,494],(r,g,b)=>Math.max(r,b)>75),
    bar:b([220,494,418,517],(r,g,b)=>r>95&&r>1.45*g&&r>1.45*b)}
  if(n==='astra.png')Object.assign(m,{
   cards:b([300,536,993,720],(r,g,b)=>r>124||b>110||g>112),
   firstEnemy:b([738,310,912,493],bright),secondEnemy:b([942,328,1110,507],bright)})
  console.log(n,m)
 }
 const ref='references/game-assets/scenes/creature_visuals/regent.tscn'
 const txt=fs.readFileSync(here(ref),'utf8').split('[node name="Regent"')[1]
 const numbers=(node,key)=>{
   const text=txt.split('[node name="'+node+'"')[1].split('[node')[0]
   const l=text.split('\n').find(k=>k.startsWith(key+' = '))
   return l?l.split(' = ')[1].trim().replace(/Vector2\(|\)/g,'').split(',').map(Number):[0]
 }
 const stock={offset:['offset_left','offset_top','offset_right','offset_bottom'].map(k=>numbers('Bounds',k)[0]),
   visual:numbers('Visuals','position'),scale:numbers('Visuals','scale'),intent:numbers('IntentPos','position'),center:numbers('CenterPos','position')}
 const W=stock.offset[2]-stock.offset[0], position=[960-(960-W)/2-W/2,540+200]
 console.log(stock,position)
 const r={measurements,source,stock,position720:position.map(v=>v*2/3),anchor:[320,489],target:205}
 json(art('stage/measure.json'),r)
}
main().catch(e=>{console.error(e);process.exitCode=1})
