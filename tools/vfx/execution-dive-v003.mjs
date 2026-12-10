// Run via execution-landing-v001.mjs --painted-dive to reuse the ground shot.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'

export async function divePoses({C,loadImage,root,S,setArrival}){
 const dir=root+'/dive/v003'
 const air=await loadImage(dir+'/air.png'),land=await loadImage(dir+'/land.png')
 const rad=Math.PI/180
 const frames=[0,791,1450,2172].slice(0,3).map((x,i)=>{
  const a=C([791,659,722][i],724)
  a.getContext('2d').drawImage(air,-x,0);return a
 })
 // The first key has a free arm against transparency. Swing it separately
 // from the mantle so the preceding extended pose can flow into the new key.
 function firstPart(arm){
  const a=C(791,724),b=a.getContext('2d')
  b.beginPath();b.moveTo(448,0);b.lineTo(448,157);b.lineTo(455,195)
  b.lineTo(449,228);b.lineTo(534,308);b.lineTo(534,724)
  b.lineTo(arm?791:0,724);b.lineTo(arm?791:0,0);b.closePath();b.clip()
  b.drawImage(frames[0],0,0);return a
 }
 const body=firstPart(false),arm=firstPart(true)
 // Split at the cuff. Reorient the painted hand independently, and keep
 // the long silhouette already established by the preceding wide shot.
 const hand=C(791,724)
 hand.getContext('2d').drawImage(arm,552,0,239,724,552,0,239,724)
 function stretchTip(ctx,img,x,y,angle,cut,factor){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  for(const tip of [false,true]){
   ctx.save();ctx.beginPath();ctx.rect(tip?cut:-1400,-1400,tip?1400:1400+cut+.7,2800);ctx.clip()
   if(tip){ctx.translate(cut,0);ctx.scale(factor,1);ctx.translate(-cut,0)}
   ctx.rotate(-angle);ctx.drawImage(img,-x,-y);ctx.restore()
  }
  ctx.restore()
 }
 function upright(ctx,img,x,w,cut){
  ctx.drawImage(img,0,0,x,724,0,0,x,724)
  ctx.drawImage(img,x,0,w,cut,x,0,w,cut)
  ctx.drawImage(img,x,cut,w,724-cut,x,cut,w,(724-cut)*1.47)
 }
 function pose(ctx,f,x,y,scale,backlit){
  const up=S(9,31,f),drop=S(33,43,f)
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale)
  ctx.imageSmoothingQuality='high'
  if(backlit)ctx.filter='brightness('+(.52+.13*drop)+') saturate(1.12)'
  if(f<18){
   ctx.scale(.17,.17);ctx.translate(-397,-298)
   ctx.save();ctx.translate(447,201);ctx.rotate(rad*(-7+33*S(6,19,f)))
   ctx.translate(-447,-201);ctx.drawImage(arm,0,0,555,724,0,0,555,724)
   ctx.translate(553,208);ctx.rotate(rad*(-53+72*S(1,18,f)));ctx.translate(-553,-208)
   stretchTip(ctx,hand,580,210,.822,88,1.87)
   ctx.restore()
   ctx.drawImage(body,0,0)
  }else if(f<38){
   ctx.rotate(rad*(-5+5*up+5*drop));ctx.scale(.17,.17)
   ctx.translate(-395,-302);upright(ctx,frames[1],500,159,348)
  }else{
   ctx.rotate(-.055);ctx.scale(.17,.17)
   ctx.translate(-493,-345);upright(ctx,frames[2],565,157,450)
  }
  ctx.restore()
 }
 setArrival((ctx,t,x,y)=>{
  // Match the grip to the contact pose and keep the prop on the landing axis.
  const dy=[-615,-428,-237,-65][t+4]
  ctx.save();ctx.translate(x,y+dy);ctx.scale(.245,.245)
  ctx.imageSmoothingQuality='high';ctx.drawImage(land,-1017,-1304);ctx.restore()
 })
 return {pose,frames,land}
}

export async function renderDive({C,loadImage,root,tmp,normal,c,ff,enc,S,setArrival}){
 const dir=root+'/dive/v003',source=root+'/ending/v003/full.mp4'
 const sky='.godot/execution-dive-sky/rift.mp4'
 if(!fs.existsSync(sky))execFileSync(process.execPath,['tools/vfx/execution-rift-v005.mjs','--dive-tail'])
 const {pose,frames,land}=await divePoses({C,loadImage,root,S,setArrival})
 const g=c.getContext('2d')
 const sheet=C(1440,1040),b=sheet.getContext('2d')
 const q=b.createLinearGradient(0,1040,500,0)
 q.addColorStop(0,'#302342');q.addColorStop(1,'#846080')
 b.fillStyle=q;b.fillRect(0,0,1440,1040)
 b.font='24px Microsoft YaHei';b.fillStyle='#fff0d1'
 for(const [i,label] of ['收剑转势','上提屈膝','垂直俯冲','触地前'].entries()){
  const x=i%2*720,y=Math.floor(i/2)*520
  b.fillText(label,x+28,y+40)
  if(i<3){
   const a=frames[i];b.drawImage(a,x+360-a.width*.32,y+40,a.width*.64,724*.64)
  }else b.drawImage(land,x+148,y+32,land.width*.36,land.height*.36)
 }
 fs.writeFileSync(dir+'/poses.jpg',sheet.toBuffer('image/jpeg',97))
 ff('-i',sky,'-frames:v','46','-vf','scale=1280:720','-start_number','0','-q:v','1',tmp+'/sky%d.jpg')
 const detail=C(1200,1200),v=detail.getContext('2d')
 g.imageSmoothingQuality='high'
 for(let f=0;f<50;f++){
  if(f<46){
   g.drawImage(await loadImage(tmp+'/sky'+f+'.jpg'),0,0)
   const fall=Math.max(0,(f-38)/9)**2,y=345-48*S(9,33,f)+520*fall
   if(f>38){
    const light=g.createLinearGradient(0,285,0,y)
    light.addColorStop(0,'#ffbf6500');light.addColorStop(1,'#fff7c9')
    g.fillStyle=light
    for(let j=-12;j<=12;j++){
     const x=j*3+Math.sin(j*13)*5
     g.beginPath();g.moveTo(656+x*.4,285);g.lineTo(656+x,y)
     g.lineTo(656+x+(j%4?1:6),y);g.fill()
    }
   }
   v.clearRect(0,0,1200,1200)
   pose(v,f,600,600,4,true)
   g.drawImage(detail,506,y-150,300,300)
  }else normal(f-50)
  fs.writeFileSync(tmp+'/new'+f+'.jpg',c.toBuffer('image/jpeg',99))
 }
 // Preserve the approved edit before the turn and from the first impact frame.
 ff('-i',source,'-framerate','30','-i',tmp+'/new%d.jpg','-filter_complex',
  '[0:v]split=2[a][b];[a]trim=end_frame=354,setpts=PTS-STARTPTS[first];[b]trim=start_frame=404,setpts=PTS-STARTPTS[last];[1:v]setsar=1[mid];[first][mid][last]concat=n=3:v=1:a=0',...enc,dir+'/full.mp4')
 for(const [name,start,end,speed] of [['dive',316,425,1],['slow',348,405,4]]){
  ff('-i',dir+'/full.mp4','-vf','trim=start_frame='+start+':end_frame='+end+',setpts='+speed+'*(PTS-STARTPTS)','-r','30',...enc,dir+'/'+name+'.mp4')
 }
 ff('-i',dir+'/full.mp4','-vf','select='+[353,354,368,373,391,394,399,403,404].map(i=>'eq(n\\,'+i+')').join('+')+',scale=480:270,tile=3x3','-frames:v','1','-q:v','2',dir+'/beats.jpg')
}
