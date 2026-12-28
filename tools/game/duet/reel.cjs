// Use the original post-draw wall clock, including stalls. Never interpolate the action.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const root=path.resolve(__dirname,'../../..'),dir=path.join(root,'design/character/void-lord/duet-live-v001')
const exe=path.join(root,'.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const [, ,tag,control,old]=process.argv
function load(t){
 if(!/^[A-Za-z0-9-]+$/.test(t||''))throw Error('Expected take name')
 const folder=path.join(root,'build/duet-test',t)
 const file=n=>path.join(folder,n)
 const read=n=>fs.readFileSync(file(n),'utf8').trim()
 const csv=n=>{let [h,...v]=read(n).split(/\r?\n/);return v.map(line=>Object.fromEntries(line.split(',').map((x,i)=>[h.split(',')[i],isNaN(+x)?x:+x])))}
 return {read,file,csv}
}
const data=load(tag),shots=data.csv('frames.csv'),events=data.csv('timeline.csv')
fs.mkdirSync(dir,{recursive:true})
const save=(n,s)=>fs.writeFileSync(path.join(dir,n),s+'\n')
if(!data.read('game.log').includes('[duet] PASS'))throw Error('Failed take')
for(const n of ['results.txt','timeline.csv'])save(n,data.read(n))
if(control){
 const c=load(control)
 if(!c.read('game.log').includes('[duet] PASS')||c.read('results.txt')!==data.read('results.txt'))throw Error('Control differs')
 save('control.csv',c.read('timeline.csv'))
}
const start=shots[0].ms
const clips=events.filter(e=>e.event.startsWith('case-')&&e.event!=='case-gap').map(e=>{
 const name=e.event.slice(5),a=shots.filter(f=>f.tag===name)
 return {name,start:(a[0].ms-start)/1000,end:(a.at(-1).ms-start)/1000,
  events:events.filter(p=>p.ms>=e.ms&&p.ms<=a.at(-1).ms&&!p.event.startsWith('case-')).map(p=>[p.ms-start,p.event,p.stage])}
})
save('clips.js','const clips='+JSON.stringify(clips))
async function movie(name,input,parts){
 const child=spawn(exe,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,name+'.mp4')],{stdio:['pipe','ignore','inherit']})
 const done=once(child,'exit')
 let length=0
 for(const a of parts){
  let j=0
  for(let i=0;i*1000/60<=a.at(-1).ms-a[0].ms;i++){
   const t=a[0].ms+i*1000/60
   while(j+1<a.length&&a[j+1].ms<=t)j++
   const jpg=input.file('f'+String(a[j].frame).padStart(5,'0')+'.jpg')
   if(!child.stdin.write(fs.readFileSync(jpg)))await once(child.stdin,'drain')
   length++
  }
 }
 child.stdin.end()
 if((await done)[0])throw Error(name)
 console.log(name,length,length/60)
}
async function run(){
 await movie('combo',data,['triple','guard','guard2','resume','late','switch','fast','queue'].map(k=>shots.filter(f=>f.tag===k)))
 await movie('live',data,[shots])
 if(old){
  const prev=load(old)
  await movie('center',prev,[prev.csv('frames.csv').filter(f=>f.tag==='triple')])
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
