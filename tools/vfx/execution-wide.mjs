// node tools/vfx/execution-opening-v001.mjs --wide
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {swordPose} from './execution-sword-pose.mjs'
import {divePoses} from './execution-dive-v003.mjs'

export async function renderWide({root,tmp,ff,enc,g,c,C,loadImage,sk,idle,S,raster,orb,mix,smooth:s,breakAway,glow}){
 const dir=root+'/wide/v001',cache='.godot/execution-wide-sky'
 const draft=process.argv.includes('--boards')
 const picks=[12,35,85,94,98,110,140,165,190,212,216,224,236,255,299]
 const frames=Array.from({length:300},(_,i)=>i)
 if((draft?picks:frames).some(i=>!fs.existsSync(cache+'/'+i+'.jpg')))
  execFileSync(process.execPath,['tools/vfx/execution-rift-v005.mjs','--wide-sky'],{stdio:'inherit'})
 fs.mkdirSync(dir,{recursive:true})
 const {pose}=swordPose(C,await loadImage(root+'/pose/v001/poses.png'),1.35)
 let arrival
 const dive=await divePoses({C,loadImage,root,S:s,setArrival:f=>arrival=f})
 const kneel=await loadImage(root+'/ending/v001/kneel.png')
 const mask=C(400,400),m=mask.getContext('2d'),board=C(1440,1350),b=board.getContext('2d')
 const X=656,Y=296,H=491,floor=562,ink='#0b0718'
 const {sin,cos,PI,exp}=Math
 const rand=i=>{let v=sin(i*47.131+5)*68731;return v-Math.floor(v)}
 const bell=t=>exp(-t*t)
 function line(x,y,u,v,w,col,a=1){
  g.globalAlpha=Math.max(0,Math.min(1,a));g.strokeStyle=col;g.lineWidth=w
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.globalAlpha=1
 }
 function ground(sky,f){
  const heat=s(98,174,f)
  g.fillStyle='#0c0a1e';g.fillRect(0,H,1280,720-H)
  // Broken reflection in shallow water. The horizon and landing point never move.
  for(let y=H;y<720;y+=2){
   const d=(y-H)/229,n=rand(y),v=1-d
   const offset=(n-.5)*(16+85*d)+6*sin(y+f*.045)
   g.globalAlpha=.22+.15*n
   g.drawImage(sky,0,Math.max(0,536-490*d+(rand(y+8)-.5)*85),1280,3,offset-60,y,1400,2)
   if(y%4===1)line(0,y,1280,y,1,'#16112a',v*.26)
  }
  g.globalAlpha=1
  for(let j=0;j<1800;j++){
   const d=rand(j)**1.7,x=rand(j+95)*1360-40,y=H+229*d
   const a=(.18+.38*rand(j+82))*(.84+.16*sin(f*.08+j))
   line(x,y,x+2+rand(j+45)**3*(8+d*95),y+d*(rand(j+56)-.5)*3,.45+d,heat>rand(j+6)?'#ffce80':'#aaa5ed',a)
  }
  glow(X,H,810,13,'#a89cff',.15)
  glow(X+100,H,600,72,'#ff9b42',heat*.25)
 }
 function actor(f){
  const fall=Math.max(0,Math.min(1,(f-198)/18))**2
  let y=Y+3*sin(f*.1)-24*s(172,196,f)
  // Align the vertical blade across the differently anchored falling drawings.
  const x=f<214?X-22*s(172,198,f):f<216?X+6:X
  y=mix(y,floor-50,fall)
  m.clearRect(0,0,400,400)
  if(f<157){
   const t=.48*s(32,76,f)+.13*s(76,87,f)+.41*s(87,96,f)+.4*s(96,119,f)
   pose(m,t,200,200,.34,2.17-.74*s(95,157,f))
  }else if(f<214){
   dive.pose(m,Math.min(45,(f-157)*.87),200,200,.91,false)
  }else if(f<216){
   y=floor-(216-f)*29
   m.save();m.translate(200,200);m.scale(.38,.38);arrival(m,-1,0,65);m.restore()
  }else{
   y=floor
   m.save();m.translate(200,200);m.scale(.096,.096);m.drawImage(kneel,-1215,-998);m.restore()
  }
  m.globalCompositeOperation='source-in';m.fillStyle=ink;m.fillRect(0,0,400,400);m.globalCompositeOperation='source-over'
  if(f<216)glow(X,y,95,102,'#cec5ff',.23*(1-s(97,134,f)))
  if(f>=199&&f<216){
   glow(X,(y+264)/2,9,Math.max(5,y-258),'#ffbf55',fall)
   line(X,262,X,y,1.4,'#ffe09b',fall)
  }
  g.save();g.shadowColor=f<98?'#cdc4ff':'#ffda89';g.shadowBlur=2.6
  g.drawImage(mask,x-200,y-200)
  g.shadowBlur=0
  g.drawImage(mask,x-200,y-199.35);g.restore()
 }
 function impact(t){
  if(t<0)return
  const power=s(0,8,t)*(1-s(29,73,t)),burst=bell((t-20)/9)
  const width=1.3+39*power**2
  glow(X,floor,660,142,'#ff7625',power*.62)
  glow(X,425,width*4,260,'#ff9e22',power)
  const fade=1-s(44,78,t)
  glow(X,294,102,90,'#ffec98',power)
  for(let i=-36;i<=36;i++){
   const q=i/36,x=X+q*width*1.55
   const beam=g.createLinearGradient(0,240,0,floor)
   const color=Math.abs(q)<.11?'#fffde0':Math.abs(q)<.32?'#ffd74b':'#ff8817'
   beam.addColorStop(0,color+'00');beam.addColorStop(.25,color)
   beam.addColorStop(1,'#fff2a6')
   line(x,226+rand(i)*53,x+q*width*.28,floor,1+width*.064,beam,fade*bell(q*2.5))
  }
  for(let i=0;i<46;i++){
   const q=rand(i+410)-.5,x=X+q*width*2,v=((rand(i+81)+t*.047)%1)
   line(x,312+v*240,x,341+v*240,1+rand(i)*2,'#fff8c4',power*sin(v*PI)*.65)
  }
  // Each fissure lights outward first. The columns rise behind the moving front.
  for(let j=0;j<17;j++){
   const a=j*2*PI/17+.13*rand(j),length=450+360*rand(j+8)
   let x=X,y=floor
   for(let k=1;k<=30;k++){
    const r=k/30,id=j*100+k,age=t-4-r*14
    if(age<0)break
    const u=X+length*r*cos(a)+(rand(id)-.5)*27,v=floor+r*151*sin(a)+r*55+(rand(id+3)-.5)*7
    const hot=s(0,3,age)*(1-s(6,32,age))
    line(x,y,u,v,1+hot*6,'#ff6816',hot*.67)
    line(x,y,u,v,.6+hot*2,'#ffe18a',1-s(14,65,age))
    if(rand(id+74)<.36){
     const p=bell((age-5-6*rand(id+76))/7),h=(26+rand(id+5)**2*165)*p
     if(p>.015){
      glow(u,v-h*.24,26+h*.25,h+8,'#ff7f16',p)
      for(let l=0;l<22;l++){
       const seed=id*79+l,dx=(rand(seed)-.5)*37,dy=h*(.11+.88*rand(seed+5)**2)
       const px=u+dx+(u-X)*dy*.00032,py=v-dy
       const plume=g.createLinearGradient(0,py,0,v)
       plume.addColorStop(0,'#ff821200');plume.addColorStop(.65,'#ffcb55');plume.addColorStop(1,'#fffde7')
       line(u+dx*.55,v,px,py,2+rand(seed+8)*14,plume,p*.84)
       line(px,py,px+1,py-3,1.6,'#ffe077',p)
      }
     }
    }
    x=u;y=v
   }
  }
  glow(X,floor,660,54,'#ffbd42',burst)
  glow(X,floor,155,118,'#fffbc4',power)
  for(let j=0;j<480;j++){
   const age=t-6-rand(j)*19
   if(age<0||age>49)continue
   const x=X+(rand(j+11)-.5)*(220+age*23),y=floor+52*rand(j+2)-age*(2+rand(j+5)*11)+age*age*.17
   if(y>665)continue
   line(x,y,x+(x-X)*.009,y+age*.21-4,1+rand(j+7)**5*3,j%4?'#ffd06b':ink,1-s(23,49,age))
  }
 }
 for(const f of draft?picks:frames){
  const sky=await loadImage(cache+'/'+f+'.jpg')
  g.drawImage(sky,0,-45);ground(sky,f)
  if(f>=93&&f<101){
   const p=s(92,95,f),a=1-s(96,101,f)
   line(X-438*p,Y+192*p,X+750*p,Y-330*p,4,ink,a)
  }
  actor(f);impact(f-216)
  if(f<30){
   breakAway(8+f*1.4,365,352)
   if(f<16){
    sk.setToSetupPose();idle.apply(sk,-1,f/30,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
    sk.updateWorldTransform(S.Physics.update)
    const hand=sk.findBone('far_hand'),z=.137,x=320-620*z,y=498-1572*z
    const u=x+(648+hand.worldX+60*hand.a+38*hand.b)*z,v=y+(1414-hand.worldY-60*hand.c-38*hand.d)*z
    g.globalAlpha=1-s(5,11,f);g.drawImage(raster(),x,y,1120*z,1632*z)
    g.drawImage(orb(f/30,8,2),u-23,v-23,46,46);g.globalAlpha=1
    glow(u,v,108,46,'#ffd583',bell((f-10)/3))
   }
  }
  const j=picks.indexOf(f)
  if(j>=0)b.drawImage(c,j%3*480,Math.floor(j/3)*270,480,270)
  if(!draft)fs.writeFileSync(tmp+'/f'+f+'.jpg',c.toBuffer('image/jpeg',97))
 }
 fs.writeFileSync(dir+'/story.jpg',board.toBuffer('image/jpeg',95))
 if(!draft){
  ff('-framerate','30','-i',tmp+'/f%d.jpg',...enc,dir+'/wide.mp4')
  ff('-i',dir+'/wide.mp4','-vf','trim=start_frame=85:end_frame=250,setpts=3*(PTS-STARTPTS),fps=30',...enc,dir+'/slow.mp4')
  for(const f of frames)fs.unlinkSync(tmp+'/f'+f+'.jpg')
 }
 fs.rmdirSync(tmp)
}
