const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const path=require('node:path')
const {pose,hits,end,sub,mul,sat,pulse}=require('./motion.cjs')
const {createCanvas}=require('./ink.cjs')
const {render}=require('./stage.cjs')
const ff=path.resolve(__dirname,'../../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const out=path.join(__dirname,'film')
fs.mkdirSync(out,{recursive:true})
const modes={triple:{},clean:{clean:true,fixed:true},slow:{subframes:4},body:{fixed:true,clean:true,nosword:true}}
async function encode(name){
 const cfg=modes[name]
 if(!cfg)throw Error(name)
 const n=cfg.subframes||1,W=n===1?1920:1280,H=W*9/16
 const canvas=createCanvas(W,H),g=canvas.getContext('2d')
 const enc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate','60','-i','pipe:0','-an','-c:v','libx264','-threads','5','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,name+'.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const exit=once(enc,'exit')
 for(let i=0;i<end*n;i++){
  render(g,i/n,cfg)
  if(!enc.stdin.write(Buffer.from(canvas.data())))await once(enc.stdin,'drain')
 }
 enc.stdin.end()
 if((await exit)[0])throw Error(name+' ffmpeg failed')
 console.log(name,end*n,'frames')
}
function poses(){
 const sheet=createCanvas(1920,1080),ctx=sheet.getContext('2d')
 const frame=createCanvas(960,540),g=frame.getContext('2d')
 for(let [i,t] of [15,...hits].entries()){
  render(g,t);ctx.drawImage(frame,i%2*960,Math.floor(i/2)*540)
 }
 fs.writeFileSync(path.join(out,'poses.png'),sheet.toBuffer('image/png'))
}
function check(){
 const events=[]
 for(let t=0;t<end;t+=.25){
  const p=pose(t)
  for(let l of p.limbs){
   if(![...l.tip,...l.hand,...l.elbow,...l.foot,...l.knee].every(Number.isFinite)||l.tip[1]>0)throw Error('pose at '+t)
   const focus=pulse(t,43,79,175,215),rise=pulse(t,94,119,143,159)
   const zoom=1+.16*focus-.25*rise-.10*pulse(t,48,68,75,91)
   if(900*(.785+.036*focus+.04*rise)+l.tip[1]*zoom<30)throw Error('tip near crop '+t)
   if(!hits.includes(t)||t===76&&!l.i||t===105&&l.i)continue
   const v=sub(l.tip,l.hand),q=sub([1110,-242+5*Math.sin(t*.087)],l.hand)
   const frac=sat((q[0]*v[0]+q[1]*v[1])/(v[0]**2+v[1]**2))
   const distance=Math.hypot(...sub(q,mul(v,frac)))
   if(distance>6||frac<.16)throw Error('miss '+t)
   events.push({frame:t,hand:l.i?'right':'left',distance:+distance.toFixed(2)})
  }
 }
 console.log(events)
}
;(async()=>{
 check()
 const names=process.argv.slice(2)
 for(const name of names.length?names:['poses','triple','clean','slow'])if(name==='poses')poses();else if(name!=='check')await encode(name)
})().catch(e=>{console.error(e);process.exitCode=1})
