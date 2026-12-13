// Run from the repository root. Frame indices are zero-based at 60 fps.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const folder='assets/character/execution/v001',temp='.godot/astra-shot',base='assets/character/rig/v040/export/regent-study';
fs.mkdirSync(temp,{recursive:true});
const read=ext=>fs.readFileSync(base+ext,'utf8');
const skeleton=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json'))));
const idle=skeleton.data.findAnimation('idle_loop'),bone=n=>skeleton.findBone(n);
const {raster}=await renderer(base,skeleton,C,loadImage,1,true,[1320,1660,690,1584]);
const [city,closed,mid,open,end,hands]=await Promise.all(['design/select/background/v020/terrace.png',...['closed','mid','portrait','end','hands'].map(n=>folder+'/art/'+n+'.png')].map(f=>loadImage(f)));
const canvas=C(1920,1080),g=canvas.getContext('2d');
const {sin,cos,PI,pow,exp}=Math,TAU=PI*2,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
const ease=(a,b,t)=>1-(1-clamp((t-a)/(b-a)))**3;
const rand=n=>((sin(n*61.384+1.6)*33478.46)%1+1)%1;
function poly(points,c){g.beginPath();for(const p of points)g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
function stroke(points,c,w){g.beginPath();for(const p of points)g.lineTo(...p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function light(x,y,r,c,a=1,sy=1,roll=0){
 if(r<=0||a<.001)return;
 g.save();g.translate(x,y);g.rotate(roll);g.scale(1,sy);g.globalCompositeOperation='lighter';g.globalAlpha*=clamp(a);
 let f=g.createRadialGradient(0,0,0,0,0,r);
 for(const [u,b] of [[0,'ff'],[.18,'a0'],[.54,'30'],[1,'00']])f.addColorStop(u,c+b);
 g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function star(x,y,r,c='#fffbe8',rot=0,ratio=.74){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(r*ratio,r);
 g.fillStyle=c;g.fill(new Path2D('M0 -1 Q.055 -.12 .18 -.08 L1 0 Q.12 .05 .08 .18 L0 1 Q-.055 .12 -.18 .08 L-1 0 Q-.12 -.05 -.08 -.18 Z'));
 g.restore();
}
function spark(x,y,r,rot=0){
 light(x,y,r*2.2,'#ff9a36',.56);
 star(x,y,r*1.4,'#ffab39',rot);
 star(x,y,r,'#fffef5',rot);
 light(x,y,r*3.7,'#fff1bb',.65,.026,rot);
}
function flecks(t,amount,wind=0){
 g.save();
 for(let i=1;i<=170;i++){
  let z=rand(i*3),x=(rand(i)*1800+1750-wind*(45+340*z))%1800-220,y=(rand(i*7)*1050+1090-(20+164*z)*t)%1050-140;
  g.globalAlpha=amount*(.23+.7*sin(t*4+i)**2);
  const r=.6+4.8*z**4;
  if(i%6===1)star(x,y,r*2.7,'#fff6ce',t*.4+i);
  else {g.beginPath();g.ellipse(x,y,r*.76,r*(.9+wind),.4+i,0,TAU);g.fillStyle=i%3===0?'#d7c1ff':'#ffda8b';g.fill()}
 }
 g.restore()
}
function vignette(strength){
 let grad=g.createRadialGradient(640,360,220,640,360,790);
 grad.addColorStop(0,'#07042800');grad.addColorStop(1,'#020422ff');
 g.save();g.globalAlpha=strength;g.fillStyle=grad;g.fillRect(0,0,1280,720);g.restore()
}
// Small rings and the fly-through use one pinhole camera. Project a circular
// ribbon with its own tilted plane, spin, radius and engraved divisions.
function armillary(x,y,r,t,drive,alpha=1,flight=false){
 const queue=[],focal=715;
 for(let i=0;i<8;i++){
  // The outer orbits rise away from the core into the camera's path.
  const launch=flight?clamp((t-.25)/.74)**2:0;
  const dist=focal/(r+launch*[1100,680,940,350,60,550,160,0][i]);
  const major=i<2,rad=[1,.82,.98,.72,.57,.89,.65,.48][i];
  const a=[-.8,.72,1.89,1.32,3.71,2.62,-1.69,.05][i]+sin(3*t+i)*.32+drive*(i%2?-1:1)*(.54+.15*i);
  const tilt=[1.12,.88,.71,1.26,.66,1.5,1.12,1.35][i]+.34*sin(t*4+i)+.49*drive-(i<3?.64:0)*smooth(0,.56,launch);
  const spin=i*1.34+(i%2?1:-1)*(t*1.25+drive*(1.6+i*.23));
  const ca=cos(a),sa=sin(a),ct=cos(tilt),st=sin(tilt);
  function project(u,R){
   const X=R*cos(u),Y=R*sin(u)*ct,Z=R*sin(u)*st,scale=focal/Math.max(.06,dist-Z);
   return [x+(X*ca-Y*sa)*scale,y+(X*sa+Y*ca)*scale]
  }
  let w=major?.029+.016*drive:.009;
  const n=major?240:132;
  for(let j=0;j<n;j++){
   if(!major&&(j+i*9)%66>43)continue;
   let p=spin+TAU*j/n,q=p+TAU/n,m=(p+q)/2,z=sin(m)*st*rad;
   if(z>dist-.04)continue;
   const P=project(m,rad);
   if(P[0]<-280||P[0]>1560||P[1]<-280||P[1]>1000)continue;
   let h=focal/(dist-z),glint=pow(Math.abs(sin(2*m+spin*.42)),8);
   queue.push([z,()=>{
    const color=i===3||i===6?'#d6c8ff':z<-.18?'#c69459':glint>.55?'#fffbd9':'#ffdf92';
    const edge=project(p,rad),end=project(q,rad);
    if(major){
     const w1=w*(i===0?1:.68);
     poly([project(p-.001,rad-w1),project(q+.001,rad-w1),project(q+.001,rad+w1),project(p-.001,rad+w1)],z<0?'#603c34':'#a96d3f');
     stroke([edge,end],color,Math.max(1.2,h*.018));
     stroke([project(p,rad+w1),project(q,rad+w1)],'#fff3ba',Math.max(.8,h*.009));
     if(h>90&&j%2===0)stroke([project(p,rad-w1),project(p,rad-w1*(j%10===0?3:1.68))],color,Math.max(.9,.006*h));
     if(j%60===0) {star(...P,.099*h,'#a55c35',m);star(...P,.077*h,'#ffffe2',m);light(...P,h*.155,'#ffba61',.76)}
    }else stroke([edge,end],color,Math.max(.78,h*.006));
   }])
  }
 }
 queue.sort((a,b)=>a[0]-b[0]);g.save();g.lineCap='round';g.globalAlpha*=alpha;
 for(const [,paint] of queue)paint();g.restore();
}
function ground(x,y,t){
 const k=ease(0,.41,t),r=510*k;
 if(r<1)return;
 g.save();g.translate(x,y);g.scale(1,.198);g.rotate(-.32+t*.51);
 g.globalAlpha=.83*(1-smooth(.43,.68,t));g.globalCompositeOperation='lighter';
 light(0,0,r*1.23,'#8f59ed',.56);
 for(const s of [1,.98,.865,.68,.63,.41]){
  g.beginPath();g.arc(0,0,r*s,0,TAU);g.strokeStyle=s<.9?'#876ddc':'#faba69';g.lineWidth=s===1?5:2;g.stroke()
 }
 for(let i=0;i<144;i++){
  const f=i*TAU/144,l=i%12===0?.865:i%3===0?.91:.955;
  const p=s=>[cos(f)*s*r,sin(f)*s*r];
  stroke([p(l),p(.984)],'#ffd075',2);
  if(i%12===0){star(...p(.86),30,'#ffcd89',f);stroke([p(.86),[r*.86*cos(f+PI*2/3),r*.86*sin(f+PI*2/3)]],'#a386ca',1.4)}
 }
 g.restore()
}
function actor(t){
 skeleton.setToSetupPose();
 idle.apply(skeleton,-1,8+t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 const lift=smooth(.11,.63,t)-.13*smooth(0,.11,t),wind=smooth(.21,.81,t);
 for(const [name,d] of Object.entries({far_upper:lift*10,far_elbow:lift*12,far_hand:-lift*18,head:-lift*6,neck:-lift*2,chest:lift*2,hair1:-wind*5,hair2:-wind*8,hair3:-wind*5,tail1:-wind*4,left_panel:-wind*6,lock:-wind*4}))bone(name).rotation+=d;
 const lids=skeleton.findSlot('lids');
 if(t>.39)lids.setAttachment(skeleton.getAttachment(lids.data.index,t>.45?'closed':'half'));
 skeleton.updateWorldTransform(S.Physics.update);
 const anchor=bone('orb_anchor');
 return [raster(),anchor.worldX,-anchor.worldY-145];
}
function stage(t){
 const push=clamp((t-.22)/.8),drive=smooth(.14,.98,t),swivel=smooth(.29,.98,t);
 const roll=-.215*swivel+.045*sin(PI*swivel),z=.337/(1-.78*push**2);
 const [body,ox,oy]=actor(t);
 const x=340+ox*.337+406*push**1.75,y=622+oy*.337+158*swivel;
 const r=(40+22*drive)/(1-.92*push**2.5);
 g.fillStyle='#100b2b';g.fillRect(0,0,1280,720);
 g.save();g.translate(640,360);g.rotate(roll*.43);
 let cityZoom=1.015+push**2*.34;
 g.scale(-cityZoom,cityZoom);g.drawImage(city,-640,-360,1280,720);g.restore();
 g.fillStyle='rgba(12,6,43,'+(.26+.65*drive)+')';g.fillRect(0,0,1280,720);
 light(375,340,500,'#9251dc',.37+.18*drive);
 g.save();g.translate(x,y);g.rotate(roll);g.translate(-ox*z,-oy*z);
 ground(0,0,t);
 g.fillStyle='#150932ae';g.beginPath();g.ellipse(0,1,145,13,0,0,TAU);g.fill();
 g.scale(z,z);g.drawImage(body,-690,-1584);g.restore();
 flecks(t,.7,drive*.64);
 const bursts=smooth(.26,.88,t);
 for(let i=0;i<114;i++){
  const a=i*2.4-t*.3,d=(rand(i)*920+900-t*120-440*push**3)%930;
  const L=2+(.012+.16*push**3)*d;
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=clamp(d/126)*(.22+.52*rand(i+3))*bursts;
  poly([[d,0],[d+L,rand(i)*2+.3],[d+L*1.6,0]],i%4===0?'#b88fff':'#ffe2a4');g.restore()
 }
 light(x,y,r*3.1,'#ff9534',.38);
 light(x,y,r*1.74,'#ffba40',.41);
 armillary(x,y,r,t,drive,1,true);
 const size=(.46+.09*sin(t*17))*Math.min(r,214);
 star(x,y,size*1.3,'#f6a242',t*.5);
 spark(x,y,size,t*.5);light(x,y,145+380*drive,'#ffd172',.65,.016,-.15);
 vignette(.56)
}

// Wrist registration and palm-space center of the shrinking star for each cel.
const wrist=[[99,388],[100,388],[113,393],[140,386],[138,386],[137,387]];
function close(t){
 const u=clamp((t-.95)/.65),f=Math.round(t*60),grasp=smooth(1.11,1.35,t),pulse=exp(-(((t-1.397)/.055)**2));
 const index=[69,72,74,76,78].filter(n=>f>=n).length;
 const frame=f<78?closed:f<81?mid:f<86?open:end;
 g.save();g.translate(640-24*ease(.98,1.24,t)+10*pulse,360+13*(1-u)-5*pulse);
 const z=1.055+.16*(1-ease(.94,1.18,t))+.067*smooth(1.33,1.6,t);
 g.rotate(.044*(1-ease(.95,1.3,t))-.027*u);g.scale(z*1280/1672,z*1280/1672);
 g.translate(-836,-470);g.drawImage(frame,0,0,1672,941);
 const power=smooth(1.32,1.387,t);
 if(power>0){
  for(const [ex,ey,k] of [[626,316,1],[857,396,.82]]){
   const size=k*power*(20+pulse*44+6*sin(t*21));
   light(ex,ey,98*k,'#ff9751',power*(.66+.27*pulse));
   star(ex,ey,size*1.54,'#ff9e21',.24);
   spark(ex,ey,size,.24);
   light(ex,ey,390*k,'#ffd675',power*(.37+.55*pulse),.012,.24)
  }
 }
 g.restore();
 const wx=805+38*grasp-34*ease(.95,1.24,t),wy=684-53*ease(1,1.24,t)+28*grasp+22*u;
 const ang=-.064-.18*grasp,scale=1.18+.13*(1-ease(.94,1.23,t))+.05*grasp;
 const xx=1012-60*grasp,yy=268+138*grasp-11*ease(.95,1.19,t),r=85*(1-grasp);
 g.save();g.translate(wx,wy);g.rotate(ang);g.scale(scale,scale);
 g.drawImage(hands,index%3*512,Math.floor(index/3)*512,512,512,-wrist[index][0],-wrist[index][1],512,512);g.restore();
 if(r>1){
  light(xx,yy,320,'#ff9e44',.58);
  armillary(xx,yy,r,t+1.7,.38+grasp,.98);
  spark(xx,yy,36+25*grasp,t*2)
 }
 const impact=exp(-(((t-1.308)/.054)**2));
 light(xx,yy,310,'#ffaf45',impact*.97);
 light(xx,yy,550,'#fff3ba',impact,.02,.08);
 for(let i=0;i<87;i++){
  const a=i*2.39996+.83*t,m=rand(300+i);
  const u=clamp((t-1.29)/(.12+.37*m)),d=20+(1-(1-u)**3)*(80+340*rand(i));
  if(!u||u===1)continue;
  g.save();g.translate(952,397);g.rotate(a);g.globalAlpha=1-u;
  const w=1+3*m;
  if(i%4===0)star(d,0,12*m,'#fff6b5',i+7*u);
  else poly([[d-w,0],[d,w],[d+44*(1-u)*m,0],[d,-w]],i%3===1?'#d3afff':'#ffdf97');
  g.restore()
 }
 flecks(t,.74,1.35*u);vignette(.4);
}
// A near section of the outer ring wipes the mid-shot on its dark face.
function transit(t){
 const u=(t-.883)/.204;
 if(u<0||u>1)return;
 const x=mix(2090,-900,u);
 g.save();g.translate(x,360);g.rotate(.34);
 const path=offset=>Array.from({length:33},(_,j)=>{const y=j*64-1024;return [offset+y*y*.00021,y]});
 const band=(a,b,c)=>poly([...path(a),...path(b).reverse()],c);
 const grad=g.createLinearGradient(-334,0,334,0);
 for(const [q,c] of [[0,'#ffdb89'],[.03,'#ac6538'],[.08,'#392137'],[.22,'#1a0f30'],[.61,'#412640'],[.81,'#734543'],[1,'#f4a556']])grad.addColorStop(q,c);
 band(-330,330,grad);
 for(const [pos,w,c] of [[-345,28,'#ffcb76'],[-357,6,'#fffbd7'],[-276,4,'#ffe8b1'],[-239,2,'#ffd585'],[187,7,'#ffbe69'],[228,3,'#fce6be'],[294,35,'#ffbd62'],[313,11,'#fff1bb']])stroke(path(pos),c,w);
 for(let i=-9;i<10;i++){
  let y=i*99+u*366-230;g.save();g.translate(y*y*.00021,y);g.rotate(-y*.00042);
  stroke([[-275,0],[i%4===0?-91:-210,0]],'#ffcf76',7);
  if(i%4===0){star(0,0,115,'#a77957',.25);star(0,0,75,'#39213d',.25)}
  g.restore()
 }
 light(-340,0,320,'#ffb94d',.85,4);light(318,0,165,'#ff9639',.58,6);g.restore();
}
function paint(i){
 const t=i/60;g.save();g.scale(1.5,1.5);
 if(i<63)stage(t);
 if(i>=56&&i<63){
  // Swap only pixels which the leading rim has crossed.
  const u=(t-.883)/.204;
  g.save();g.translate(mix(2090,-900,u),360);g.rotate(.34);
  g.beginPath();g.rect(0,-1600,3400,3200);g.clip();
  g.setTransform(1.5,0,0,1.5,0,0);close(t);g.restore();
 }else if(i>=63)close(t);
 transit(t);g.restore();
 fs.writeFileSync(temp+'/shot-'+String(i).padStart(3,'0')+'.png',canvas.toBuffer('image/png'));
}
for(const i of process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:96},(_,i)=>i))paint(i);
