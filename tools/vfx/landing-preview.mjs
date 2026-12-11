import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import './landing-study.js';
import {puppet,joints as blend,original} from './landing-motion.mjs';
const req=createRequire(import.meta.url),{createCanvas,loadImage,Path2D}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const version=['v011','v010','v009','v008','v006','v005'].find(v=>process.argv.includes('--'+v)) || 'v004';
const lowCrouch=version==='v005'||version==='v006',keys=lowCrouch?JSON.parse(fs.readFileSync('tools/vfx/landing-v005.json')):original;
const joints=(a,b,q)=>blend(a,b,q,0,keys);
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',dir='assets/vfx/crash-landing/'+version+'/';
const [bg,human]=await Promise.all(['arena','poses'].map(n=>loadImage('assets/vfx/strike/v007/'+n+'.png')));
const alternate=process.argv.includes('--alternate');
let casterPoses=human;
if(alternate){
 casterPoses=createCanvas(3520,1350);
 const poses=casterPoses.getContext('2d');
 for(let i=0;i<=25;i++){
  const frame=await loadImage('.godot/game-build/alternate-frames/attack/'+(40+i)+'.png');
  poses.drawImage(frame,i%10*352,Math.floor(i/10)*450,352,450);
 }
}
const fissures=version==='v011',varied=fissures||version==='v010',crystals=varied||version==='v009',sourceDir=crystals?dir+'../v008/':dir;
fs.mkdirSync(dir,{recursive:true});
const dragon=await Promise.all((version!=='v004'?['source/03.png','source/04.png','source/06.png']:['../v003/source/03.png','../v003/source/04.png','source/06.png']).map(async(f,i)=>puppet(createCanvas,await loadImage(sourceDir+f),i,keys)));
const c=createCanvas(1280,720),g=c.getContext('2d'),cl=x=>Math.min(1,Math.max(0,x)),r=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-(1-cl(x))**3,S=x=>cl(x)**2*(3-2*cl(x)),rand=i=>(Math.sin(i*31.17+2)*43758.5%1+1)%1;
function at(x,y,a,o,f){if(o<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=cl(o);f();g.restore()}
function path(p){g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath()}
function fill(p,k){path(p);g.fillStyle=k;g.fill()}
const {cloud,ground}=req('./paint-v011.js')({g,at,fill,r,out,rand});
// Use the same wide facets, fracture and bouncing caps as the single meteor.
// Local y=32 is the ground seam. Keep the inner fans low between the two feet.
// The right fan in local space faces the centre for both mirrored contacts.
// Compress it around the ground seam, including the detached caps and chips.
function fanAt(x,y,angle,opacity,draw){
 if(x<=0)return at(x,y,angle,opacity,draw);
 g.save();g.translate(0,32);g.scale(.64,.52);g.translate(0,-32);
 at(x,y,angle,opacity,draw);g.restore()
}
const crystalBurst=crystals && req('./crystal-v016.js')({g,at:fanAt,fill,r,out,rand},true,req('./crush-v019.js')).crystalBurst;
// Local negative X points away from the space between the feet.
// Root, height, lean, width, rise delay, travel multiplier, fracture age.
// Stagger the breaks independently while both ground seams strike together.
const profiles=[
 [
  [-36,219,-74,61,0,.78,164],[-80,135,-42,35,26,.56,148],
  [-15,102,-18,25,14,1.08,102],[-69,124,-118,44,10,.94,123],
  [-108,67,-106,23,49,1.24,98],[-39,83,-73,29,36,.68,133],
  [-94,98,-84,18,59,.91,107],[25,115,62,41,0,.72,115],
  [55,123,106,28,31,.86,141],[81,47,78,18,54,.63,94],
  [16,66,24,20,24,.94,100]
 ],
 [
  [-29,133,-108,49,0,1.22,108],[-54,84,-117,26,20,1.42,94],
  [-18,161,-58,30,34,.63,166],[-74,59,-107,29,12,1.13,118],
  [-44,103,-91,20,47,.74,143],[-92,39,-93,17,58,1.5,83],
  [19,149,34,32,8,.86,141],[48,154,120,42,0,1.12,126],
  [80,87,84,20,34,.91,116],[36,68,49,18,21,1.16,98],
  [101,48,69,17,46,1.06,105]
 ]
];
const sprays=varied && profiles.map((contactPlates,i)=>req('./crystal-v016.js')({
 g,at:fanAt,fill,r,out,contactPlates,chipReach:i?1.19:.88,
 rand:n=>rand(n+137+i*311)
},true,req('./crush-v019.js')).crystalBurst);
function footCrystals(u,x,side){
 if(u<0||u>810)return;
 const sy=side<0 ? .86 : .78;
 at(x,442,0,1,()=>{
  g.scale(side<0?1:-.91,sy);
  g.translate(0,-32);
  const spray=varied?sprays[side<0?0:1]:crystalBurst;
  spray(u*(side<0?1:1.07)+32)
 })
}
function glow(x,y,w,h,k,o){at(x,y,0,o,()=>{g.scale(w,h);let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,k);f.addColorStop(1,k+'00');g.fillStyle=f;g.fillRect(-1,-1,2,2)})}
function star(x,y,s,k='#fff8dd'){fill([[x,y-s],[x+s*.18,y-s*.18],[x+s*.68,y],[x+s*.17,y+s*.15],[x,y+s],[x-s*.17,y+s*.15],[x-s*.68,y],[x-s*.18,y-s*.18]],k)}
function hero(t,liveReturn=false){
 const p=r(t,38,155)*(1-r(t,1250,1490)),i=Math.round(25*r(t,0,88)*(1-r(t,1360,1510)));
 glow(316,394,145,177,'#ad8cff',.55*Math.sin(Math.PI*p));
 // In the game the live Spine rig fades in. The offline preview uses the
 // idle reference at the same anchor because it has no Spine runtime.
 if(fissures && t>=1100){
  if(!liveReturn)at(0,0,0,S(r(t,1250,1490)),()=>g.drawImage(casterPoses,0,0,352,450,226,273,176,225))
 }else at(0,0,0,1,()=>{
  g.beginPath();
  for(let j=0;j<60;j++){const x=226+j*3,y=273+cl(p*1.24-rand(j)*.12-j*.002)*226;g.rect(x,y,3,500-y)}
  g.clip();g.drawImage(casterPoses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225)
 });
 for(let j=0;j<93;j++){
  let q=t<1100?r(t,46+j,290+j*2):1-r(t,1190+j,1420+j*2);
  at(319+(rand(j)-.5)*(92+q*149)+q*95,472-rand(j+131)*145-q*(170+rand(j+390)*240),q*.6,Math.sin(Math.PI*q),()=>star(0,0,2+11*rand(j+42)**4,j%3?'#fff2d6':'#bda1ff'))
 }
}
function burst(t,x,y,size,hit){
 if(t<0||t>925)return;
 at(x,y,0,1,()=>{
  g.scale(size,size);
  const q=out(t/370);
  glow(0,-19,248,172,'#ffddaf',hit*.93*(1-r(t,20,226)));
  for(let d of [-1,1])at(0,0,0,1,()=>{
   g.scale(d,1);
   at(0,0,0,(crystals&&hit ? .42 : 1)*(1-r(t,55,345)),()=>{
    for(let j=0;j<3;j++){
     const w=(395+j*38)*q;
     g.fillStyle=j===0?'#fff5d8':'#dfc9ff99';
     g.fill(new Path2D('M '+w*.32+' '+(18+j*8)+' Q '+w*1.32+' 2 '+w*.75+' '+(-32-j*11)+' Q '+w*1.43+' 8 '+w*.32+' '+(18+j*8)))
    }
   });
   for(let j=0;j<18;j++){
    let i=j+(d+1)*29+x,b=rand(i),u=r(t,12*j,690+j*13);
    if(u>0&&u<1)cloud(20+out(u)*(89+340*b),-8-u*(18+rand(i+70)*90), (17+rand(i+37)*47)*out(u*6),1,u,i,(1-u)**1.4*(lowCrouch ? .67 : crystals&&hit ? .53 : 1));
    if(!hit||crystals)continue;
    let a=r(t,0,165),l=(36+b*215)*out(a*3),h=(18+rand(i+71)**3*175)*out(a*3);
    at(0,0,0,1-a,()=>fill([[l*a,-h*a],[l,-h],[l*a+18,-h*a+6]],j%2?'#fff8df':'#e7c6ff'));
    let v=t/(380+rand(i+35)*490);
    if(v>1)continue;
    at(25+v*(110+410*b),-4*v*(1-v)*(35+rand(i+21)*192),v*(j-8),1-r(v,.65,1),()=>{
     let s=2+rand(i+8)**3*15;g.scale(s,s);
     fill([[-1,0],[-.3,-.85],[.83,-.3],[.56,.6],[-.43,.76]],'#493a50');
     fill([[-1,0],[-.3,-.85],[.83,-.3],[-.13,.1]],'#b397ab');
     fill([[-1,0],[-.3,-.85],[.12,-.63]],'#ffe0ac')
    })
   }
  })
 })
}
// Near wing sweeps down across the change to the extended hind legs.
function wing(t,dy){
 const p=S(r(t,785,929)),y=-465+513*p+dy;
 if(y<-425)return;
 at(856+305*r(t,975,1310)**1.45,y,.16-.38*p,1,()=>{
  const membrane=new Path2D('M25 -80 Q-420 -115 -792 244 Q-652 196 -563 286 Q-452 203 -341 231 Q-228 132 -136 148 Q-74 70 25 0Z');
  g.fillStyle='#493453';g.fill(membrane);g.clip(membrane);
  for(const [x,y] of [[-563,286],[-341,231],[-136,148]]){
   g.fillStyle='#745286';g.fill(new Path2D('M0 -45 Q '+x*.65+' 10 '+x+' '+y+' Q '+x*.58+' -93 0 -45'))
  }
  for(let i=0;i<216;i++){const x=80+590*rand(i),y=260*(x/792)**2+rand(i+91)*Math.min(x*.45,210-x*.22);star(-x,y,1+12*rand(i+55)**12)}
  for(const [x,y] of [[-563,286],[-341,231],[-136,148]]){
   g.fillStyle='#ae92be';g.fill(new Path2D('M0 -45 Q '+x*.65+' 10 '+x+' '+y+' Q '+x*.57+' -54 0 -45'))
  }
  g.fillStyle='#bdabd0';g.fill(new Path2D('M25 -80 Q-420 -115 -792 244 Q-407 -14 25 12'));
  g.fillStyle='#f3e9ef';g.fill(new Path2D('M25 -80 Q-420 -115 -792 244 Q-407 -65 25 -20'))
 })
}
function body(t){
 if(t<115||t>1330)return;
 const fall=r(t,115,300)**1.7,sink=S(r(t,354,535)),jump=S(r(t,795,1000)),fly=r(t,975,1310)**1.45;
 const dx=-176*(1-fall)+305*fly,dy=-428*(1-fall)-28*jump-715*fly;
 let id=sink<.45?0:jump<.48?1:2;
 let pts=jump?joints(1,2,id===1?jump*.76:1-(1-jump)*.67):joints(0,1,id===0?sink*.78:1-(1-sink)*.68);
 if(lowCrouch){
  // Align each drawing before interpolation so the loaded toes stay planted.
  const pose=k=>keys[k].map(([x,y],i)=>{
   if(i<10)return [x,y];
   const toe=14+(i-10)%4,ground=toe<16?(k===0?0:1):(k===2?2:0);
   const [u,v]=original[ground][toe],weight=i<14 ? .76 : 1;
   return [x+(u-keys[k][toe][0])*weight,y+(v+(k===2&&toe<16?16:0)-keys[k][toe][1])*weight]
  });
  const a=pose(jump?1:0),b=pose(jump?2:1),q=jump||sink;
  pts=a.map(([x,y],i)=>{
   const f=i>=14?q:id===(jump?1:0)?q*.8:1-(1-q)*.72;
   return [x+(b[i][0]-x)*f,y+(b[i][1]-y)*f]
  });
 } const breathe=Math.sin(Math.PI*r(t,535,775));
 pts.forEach((p,i)=>{
  if(i<10)p[1]-=breathe*(i<2?17:8);
  if(i<2)p[1]+=fly*(i?65:190)+9*Math.sin(t/72);
  if(id===2&&i<2)p[1]-=(i?28:82)*(1-S(r(t,896,1040)));
  if(i>=16)p[1]-=14*(1-fall);
  if(i===14||i===15)p[1]+=jump*(1-jump)*9;
 });
 dragon[id](g,pts,dx,dy);wing(t,dy)
}
function label(s,x,y,n,k){g.font='bold '+n+'px Georgia';g.textAlign='center';g.strokeStyle='#271727';g.lineWidth=n*.13;g.strokeText(s,x,y);g.fillStyle=k;g.fillText(s,x,y)}
function field(t,night){
 const u=t-300;
 glow(761,425,537,60,'#110818',night*.94);
 // The dragon and enemies are composited separately. Draw the unmasked
 // meteor floor below them, with a longer rock fade but the original light decay.
 if(fissures && u>=0){
  const age=u+22,fadeTime=360+(u-1030)*535/540;
  at(774,438,-.035,1,()=>{g.scale(1.47,1.39);ground(age,false,true,fadeTime)});
  at(1076,442,.046,1,()=>{g.scale(-1.14,1.18);ground(age*.94,true,true,fadeTime+54)})
 }
 if(!fissures)for(let x of [775,1074]){
  at(x,438,0,r(u,0,40)*(1-r(t,1130,1810)),()=>{
   for(let i=0;i<18;i++){
    let a=i*2.4,b=66+133*rand(i),X=Math.cos(a)*b,Y=Math.sin(a)*b*.24;
    fill([[0,-11],[X*.58,Y*.5-5],[X,Y],[X*.55,Y*.5+2],[0,14]],'#22182c');
    fill([[0,0],[X*.58,Y*.5-4],[X,Y],[X*.58,Y*.5-2]],u<115?'#ffe2aa':'#a383ad')
   }
  })
 }
 body(t);
 if(u>=0)burst(u+30,775,438,1,1);if(u>=0)burst(u+30,1074,438,.91,1);
 if(crystals){footCrystals(u,775,-1);footCrystals(u,1074,1)}
 burst(t-493,524,414,.49,0);burst(t-958,620,424,1.33,0);
}
function frame(t){
 let u=t-300,night=S(r(t,0,240))*(1-S(r(t,1050,1590))),shake=(u<0?0:Math.exp(-u/88))+.31*(t<990?0:Math.exp(-(t-990)/76));
 g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,53,1280,486);g.clip();
 g.translate(7*Math.sin(u*.18)*shake,9*Math.cos(u*.124)*shake);
 g.drawImage(bg,0,53,1280,399,0,53,1280,399);
 if(!fissures)glow(670,15,1270,650,'#201335',night*.88);
 hero(t);
 field(t,night);
 const {bugs,intent}=globalThis.landingMasks;
 for(let p of [...bugs,...intent])at(0,0,0,1,()=>{
  path(p.map(([x,y])=>[720+x,295+y]));g.clip();g.drawImage(bg,0,0);
  if(u>=0&&bugs.includes(p)){g.fillStyle='rgba(255,244,215,'+.89*(1-r(u,35,145))+')';g.fillRect(0,0,1280,720)}
 });
 label('15',804,345,14,'#fff5dd');label('7',992,362,14,'#fff5dd');
 g.restore();
 g.drawImage(bg,244,492,153,24,244,492,153,24);
 g.drawImage(bg,747,475,31,26,747,475,31,26);
 if(u>=0)for(let [x,y,h] of [[816,468,47],[1026,486,22]]){
  g.fillStyle='#211f18';g.fillRect(x-23,y-11,46,22);g.fillStyle='#301e29';g.fillRect(x-71,y-4,142,8);
  g.fillStyle='#ef3948';g.fillRect(x-71,y-3,142*(1-21*out(u/280)/h),6);
  label((h-21)+'/'+h,x,y+6,17,'#fff2dd');
  at(x,317-54*out(u/215)+26*r(u,215,750),0,1-r(u,430,745),()=>label('21',0,0,Math.round(48+17*(1-r(u,0,140))),'#ffae75'))
 }
}
// Two independent anchors: battle floor at the enemy formation and the
// caster's feet. No screenshot, HUD, fake damage numbers or camera shake.
const game=process.argv.indexOf('--game');
if(game>=0){
 if(!fissures)throw Error('Game export requires --v011');
 const dest=process.argv[game+1],rows=[];
 for(const caster of [false,true])for(let i=0;i<=114;i++){
  if(alternate&&(!caster||i>10))continue;
  const t=i*1000/60,k=caster?1:.75,dx=caster?0:-50,dy=caster?100:8;
  g.resetTransform();g.clearRect(0,0,1280,720);
  g.save();g.translate(dx,dy);g.scale(k,k);
  if(caster){if(t<510||t>=1180&&t<1600)hero(t,true)}
  else{
   g.beginPath();g.rect(0,0,1750,900);g.clip();
   field(t,S(r(t,0,240))*(1-S(r(t,1050,1590))))
  }
  g.restore();
  const pixels=c.data();let l=1280,top=720,right=-1,bottom=-1;
  for(let y=0;y<720;y++)for(let x=0,j=y*5120+3;x<1280;x++,j+=4){
   if(pixels[j]<3)continue;
   l=Math.min(l,x);top=Math.min(top,y);right=Math.max(right,x);bottom=y
  }
  if(right<0)continue;
  l-=2;top-=2;
  const tile=createCanvas((right-l+6)&~3,(bottom-top+6)&~3),file='landing'+(+caster)+'_'+i+'.sheet';
  tile.getContext('2d').drawImage(c,-l,-top);
  fs.writeFileSync(dest+'/'+file,tile.toBuffer('image/png'));
  rows.push([+caster,i,file,(l-dx)/k-(caster?323:924),(top-dy)/k-(caster?490:443),1/k,0,tile.width,tile.height].join('\t'))
 }
 if(alternate){
  const tile=createCanvas(176,228);
  tile.getContext('2d').drawImage(casterPoses,0,0,352,450,0,0,176,225);
  fs.writeFileSync(dest+'/shadow.sheet',tile.toBuffer('image/png'));
  rows.push([0,302,'shadow.sheet',-84,-217,1,0,176,228].join('\t'));
 }
 fs.writeFileSync(dest+(alternate?'/caster.tsv':'/landing.tsv'),rows.join('\n')+'\n');
 process.exit(0)
}
if(version!=='v004'){frame(535);fs.writeFileSync(dir+'low.png',c.toBuffer('image/png'))}
if(crystals){
 for(const ms of (fissures?[300,400,600,800,1200,1400,1600]:[300,350,400,483,600,800])){
  frame(ms);fs.writeFileSync(dir+ms+'.png',c.toBuffer('image/png'))
 }
}
if(version==='v006'){
 const prev=await loadImage(dir+'../v005/low.png');
 const pair=createCanvas(1080,864),ctx=pair.getContext('2d');
 for(const [i,img] of [prev,c].entries())ctx.drawImage(img,200,54,1080,432,0,i*432,1080,432);
 fs.writeFileSync(dir+'compare.png',pair.toBuffer('image/png'));
}
if(process.argv.includes('--stills')){
 const sheet=createCanvas(1200,1440),s=sheet.getContext('2d');
 [0,245,300,411,450,535,820,890,915,984,1090,1430].forEach((t,i)=>{frame(t);s.drawImage(c,0,50,1280,512,i%2*600,Math.floor(i/2)*240,600,240)});
 fs.writeFileSync('.godot/landing-check.jpg',sheet.toBuffer('image/jpeg'));
}else{
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','pipe:0','-an','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dir+'preview.mp4'],{stdio:['pipe','ignore','inherit']});
 const done=once(enc,'close');
 for(let i=0;i<156;i++){frame((i-18)*1000/60);if(!enc.stdin.write(Buffer.from(c.data())))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error('video encode');
 if(spawnSync(ff,['-loglevel','error','-y','-i',dir+'preview.mp4','-filter_complex','crop=1240:488:20:52,setpts=2*PTS,fps=30,scale=806:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',dir+'preview.gif'],{stdio:'inherit'}).status)throw Error('GIF encode')
 if(crystals){
  // Synchronize by video time, including the identical 300 ms lead-in.
  const crop=fissures?'crop=896:234:384:304':'crop=816:332:464:170';
  const view='[0:v]'+crop+'[a];[1:v]'+crop+'[b];[a][b]vstack,setpts=2*PTS,fps=30,scale=680:-2,split[c][d];[c]palettegen=stats_mode=diff[p];[d][p]paletteuse=dither=bayer';
  const clip=f=>['-ss','0.45','-t',fissures?'1.8':'1.05','-i',f];
  if(spawnSync(ff,['-loglevel','error','-y',...clip(dir+(fissures?'../v010/preview.mp4':varied?'../v009/preview.mp4':'../v008/preview.mp4')),...clip(dir+'preview.mp4'),'-filter_complex',view,'-loop','0',dir+'compare.gif'],{stdio:'inherit'}).status)throw Error('comparison encode')
 }
}
