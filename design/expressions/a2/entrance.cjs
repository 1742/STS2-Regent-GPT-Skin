const {createCanvas,loadImage,GlobalFonts}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {spawn}=require('node:child_process'),{once}=require('node:events'),path=require('node:path')
const deps=path.resolve(__dirname,'../../../.godot/rig-analysis/node_modules')
const img=p=>loadImage(path.resolve(__dirname,'../../../assets/expressions/'+p+'.png'))
const sat=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-sat(x))**3
async function main(){
 const [bg,face,orbit]=await Promise.all([img('hp/v003/source/hand'),img('hand/v004/export/smug'),img('hp/v003/export/galaxy')])
 GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','ya')
 const c=createCanvas(1536,392),g=c.getContext('2d')
 const enc=spawn(deps+'/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1536x392','-r','60','-i','-','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','entrance.mp4'],{cwd:__dirname,stdio:['pipe','ignore','inherit']})
 const done=once(enc,'close')
 g.imageSmoothingQuality='high'
 g.fillStyle='#151523';g.fillRect(0,0,c.width,c.height)
 g.textAlign='center'
 const times=[.14,.16,.18]
 function draw(k,t,rotation){
  if(t<=0)return
  const u=sat(t/times[k])
  g.save()
  g.translate(142,51)
  g.scale(.4725,.4725)
  g.globalAlpha=1-sat((t-1.04)/.08)
  if(k===0){
   g.globalAlpha*=out(u)
   g.translate(0,25*(1-out(u)))
  }else if(k===1){
   const p=1-(1-u)**1.65
   const edge=-42+820*p
   g.save()
   g.beginPath();g.moveTo(-10,-5);g.lineTo(edge+42,-5);g.lineTo(edge-42,405);g.lineTo(-10,405);g.closePath();g.clip()
   g.drawImage(face,0,0)
   g.restore()
   if(u<1){
    g.save();g.globalAlpha*=Math.sin(u*Math.PI)
    const x=52+604*p,y=343-283*p
    g.translate(x,y)
    const glow=g.createRadialGradient(0,0,0,0,0,45)
    glow.addColorStop(0,'#ffefa8');glow.addColorStop(1,'#ffd66b00')
    g.fillStyle=glow;g.fillRect(-45,-45,90,90)
    g.fillStyle='#fff4d6';g.beginPath()
    for(let n=0;n<8;n++){const r=n%2?6:30;g.lineTo(Math.cos(n*Math.PI/4)*r,Math.sin(n*Math.PI/4)*r)}
    g.closePath();g.fill();g.restore()
   }
   g.globalAlpha*=out((p-.82)/.18)
  }else{
   const s=u<.68?.81+.22*out(u/.68):1+.03*(1-sat((u-.68)/.32))**2
   g.translate(52,343);g.scale(s,s);g.translate(-52,-343)
   g.globalAlpha*=out(u*2)
  }
  if(k!==1)g.drawImage(face,0,0)
  g.translate(656,60);g.rotate(rotation);g.drawImage(orbit,-60,-60)
  g.restore()
 }
 for(let f=0;f<480;f++){
  const clock=f/60,slow=clock>=4
  const t=slow?(clock-4.45)/4:(clock%2)-.35
  for(let k=0;k<3;k++){
   g.save();g.translate(1+k*512,0)
   g.fillStyle='#ffe2ac';g.font='24px ya'
   g.fillText(['A   上浮淡入   140 ms','B   星光斜切   160 ms','C   微弹展开   180 ms'][k],255,37)
   g.translate(0,55);g.drawImage(bg,222,111,510,290,0,0,510,290)
   draw(k,t,(slow?4+(clock-4)/4:clock)*Math.PI/4)
   g.restore()
  }
  g.fillStyle='#151523';g.fillRect(0,346,1536,46)
  g.font='21px ya';g.fillStyle='#ddd6f4'
  g.fillText(slow?'四分之一速   /   入场细节':'正常速度   /   手牌悬停',768,377)
  if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end()
 if((await done)[0])throw Error('video encoding failed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
