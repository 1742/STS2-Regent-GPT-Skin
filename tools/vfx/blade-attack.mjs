import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const legacy=process.argv.includes('--v001'),cut=!legacy&&!process.argv.includes('--plain');
const fine=cut&&!process.argv.includes('--v002');
const silver=fine&&!process.argv.includes('--v003');
const aoe=process.argv.includes('--aoe');
const firstArea=process.argv.includes('--aoe-v001');
const areaVersion=firstArea?'v001':process.argv.includes('--aoe-v002')?'v002':'v003';
const root='assets/vfx/sovereign/',dir=root+'orbit/v001/',out=aoe?root+'aoe/'+areaVersion+'/':root+'attack/'+(legacy?'v001/':silver?'v004/':fine?'v003/':'v002/');
fs.mkdirSync(out,{recursive:true});
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const [bg,small,large,idle,...frames]=process.argv.includes('--game')?[null,null,await loadImage(dir+'sprite-large.png'),null]:await Promise.all(['assets/vfx/strike/v007/arena.png',dir+'sprite.png',dir+'sprite-large.png',dir+'idle0.png',...list(45,i=>'.godot/game-build/motion-frames/sweep/'+(28+i)+'.png')].map(x=>loadImage(x)));
const c=C(1280,720),g=c.getContext('2d'),orbit=req('./blade-float.js')(g,bg,small,[idle]);
const rift=cut&&!process.argv.includes('--game')?req('./rift-v001.js')(g,bg,null,C,true):null;
const tex=req('./blade-growth.js')(C,bg,small,large,[idle])(g).project(1.6);
const sat=x=>Math.max(0,Math.min(1,x)),s=x=>sat(x)**2*(3-2*sat(x)),lerp=(a,b,u)=>a+(b-a)*u;
const W='#fffffc',L='#d2b5ff',P='#9260db',G='#fff2d9',X=803,Y=406;
function poly(p,col,h=g){h.beginPath();for(const [x,y] of p)h.lineTo(x,y);h.closePath();h.fillStyle=col;h.fill()}
function at(x,y,r,a,fn){if(a<=0)return;g.save();g.translate(x,y);g.rotate(r);g.globalAlpha*=sat(a);fn();g.restore()}
function glow(x,y,w,h,col,a){
 if(a<=0||w<=0||h<=0)return;
 at(x,y,0,a,()=>{g.scale(w,h);const b=g.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,col);b.addColorStop(.35,col+'66');b.addColorStop(1,col+'00');g.fillStyle=b;g.fillRect(-1,-1,2,2)})
}
function star(x,y,w,h,col=W){poly([[x-w,y],[x-w*.09,y-h*.09],[x,y-h],[x+w*.09,y-h*.09],[x+w,y],[x+w*.09,y+h*.09],[x,y+h],[x-w*.09,y+h*.09]],col)}
// The two oblique masks pass through the existing crystal gaps.
const cuts=[-100,323,454,720],pieces=list(3,i=>{
 const a=cuts[i],b=cuts[i+1],m=C(612,176),h=m.getContext('2d');
 poly([[a+49,0],[b+49,0],[b-49,176],[a-49,176]],W,h);
 h.globalCompositeOperation='source-in';h.drawImage(tex,0,0);
 const lit=C(612,176),l=lit.getContext('2d');l.drawImage(m,0,0);l.globalCompositeOperation='source-in';l.fillStyle=W;l.fillRect(0,0,612,176);
 return [m,lit]
});
function sword(lock,light,form=1,flying=false){
 glow(5,0,109,24,flying&&silver?'#f4f7ff':L,(flying&&silver ? 0.25:.34)*light);
 for(let j=0;j<3;j++){
  const p=s((form-.12*j)/.76),x=-75-2.8*j*lock+(1-p)*j*9;
  at(x,(1-p)*[0,-15,17][j],0,p,()=>{
   g.drawImage(pieces[j][0],0,-21.57,150,43.14);
   g.globalAlpha*=sat(.46*light+1-p);g.drawImage(pieces[j][1],0,-21.57,150,43.14)
  })
 }
 at(0,0,0,light,()=>{for(const x of [-45,3,33]){glow(x,0,18,18,flying&&silver?W:G,.77);star(x,0,12,10)}})
}
function shard(x,y,r,w,h,col,shade=P){
 at(x,y,r,1,()=>{poly([[-w,0],[0,-h],[w*.72,0],[-w*.3,h*.65]],col);poly([[-w,0],[0,-h],[w*.72,0]],W);poly([[-w,0],[0,0],[-w*.3,h*.65]],shade)})
}
function dust(age,inward,seed){
 for(let i=0;i<18;i++){
  const u=sat((age-i%4*.012)/(.23+i%5*.029)),a=i*2.4+seed,d=(inward?(1-u)**2:1-(1-u)**3)*(17+i*13%54);
  at((i*37%118)-56+d*Math.cos(a),d*Math.sin(a),a,Math.sin(Math.PI*u),()=>{
   if(i%4)shard(0,0,u*2,4,2,L);else star(0,0,6,3,G)
  })
 }
}
const rim=silver?'#edf1f8':L,shine=silver?'#ffffff':G;
function trail(start,end,k,wide){
 if(end<=start||k<=0)return;
 at(end,0,0,k,()=>{
  const d=end-start,w=wide;
  glow(-d*.36,0,d*.66,w*3.5,silver?'#f5f7ff':P,silver ? 0.21:.43);
  poly([[-d,0],[-d*.19,-w],[0,0],[-d*.26,w*.85]],silver?'#e3e9f66b':'#9461e19a');
  poly([[-d*.92,0],[-d*.12,-w*.55],[0,0],[-d*.23,w*.35]],rim);
  poly([[-d*.85,0],[-d*.09,-w*.23],[0,0],[-d*.16,w*.18]],W);
  poly([[-d*.75,-w*.9],[-d*.27,-w*.69],[-d*.09,-w*.55]],W);
  poly([[-d*.47,w*.98],[-d*.21,w*.69],[-d*.04,w*.48]],rim)
 })
}
function impact(u,n){
 if(u<0||u>.72)return;
 const big=n===5?1.13:1,flash=1-s(u/.15),p=1-(1-sat(u/.32))**3;
 at(X,Y,0,1,()=>{
  g.scale(big,big);
  glow(0,0,183,152,rim,(silver ? 0.55:.72)*(1-s(u/.39)));glow(0,0,100,87,W,flash);
  // A broken, expanding ellipse normal to the incoming streaks.
  at(0,0,.18,1-s(u/.29),()=>{
   g.scale(.44,1);const r=24+83*p;
   for(let i=0;i<8;i++){
    const a=i*.785+.13;g.beginPath();g.arc(0,0,r,a,a+.49);g.arc(0,0,r-(1-p)*12-1,a+.49,a,true);g.closePath();g.fillStyle=i%3?W:rim;g.fill()
   }
  });
  at(0,0,.16,flash,()=>{star(0,0,178,65,rim);star(0,0,149,56,W);star(0,0,55,89,W)});
  for(let i=0;i<44;i++){
   const v=sat((u-i%4*.009)/(.29+i%8*.047)),a=i*2.4,d=1-(1-v)**3;
   const x=(38+Math.cos(a)*(52+i*23%117))*d,y=Math.sin(a)*(34+i*31%93)*d+58*v*v;
   at(x,y,0,s(v/.068)*(1-s((v-.4)/.6)),()=>{
    const size=(1-v*.75)*(3+i*7%12);
    if(i%5===0)star(0,0,size,size*.7,shine);
    else shard(0,0,a+v*(i%2?4:-4),size,size*.42,i%3?rim:shine,silver?'#a5acc0':P)
   })
  }
  glow(0,0,32,25,W,flash);
 })
}
function actor(t,clock){
 const i=Math.floor(clock*20)%80,f=Math.round(t*50)+2;
 const blend=s((t+.04)/.07)*(1-s((t-.71)/.12));
 g.fillStyle='#0c081957';g.beginPath();g.ellipse(309,488,54,6,0,0,Math.PI*2);g.fill();
 at(0,0,0,1-blend,()=>g.drawImage(idle,i%10*192,Math.floor(i/10)*225,192,225,215,275,192,225));
 at(0,0,0,blend,()=>g.drawImage(frames[Math.max(0,Math.min(44,f))],216,275.7,174.93,223.04))
}
// A hairline follows the same axis as the displacement. No bloom or debris.
function seam(ms){
 const reveal=1-(1-sat((ms+47)/76))**3,close=s((ms-205)/375);
 const span=reveal*(1-.42*close);
 at(0,0,0,reveal*(1-close),()=>{
  const line=w=>[[-625*span,0],[0,-w],[294*span,0],[0,w]];
  poly(line(.96),'#17151c99');
  poly(line(.52),'#ffffff')
 })
}
function draw(clock,n){
 // Brief visual hold on contact. Only the animation clock is retimed.
 const raw=clock-.8,t=raw-.047*sat((raw-.329)/.053),u=t-.31;
 const phaseTime=Math.min(t,0)+Math.max(0,t-.64);
 const turn=s(t/.15),pull=34*s(t/.19),release=s((t-.14)/.06);
 const shake=u<0?0:(1-s((raw-.31)/.24))*(n===5?6:4);
 g.save();g.imageSmoothingQuality='high';
 g.drawImage(bg,0,0);
 g.translate(shake*Math.cos((raw-.31)*109),shake*.61*Math.sin((raw-.31)*159));
 g.drawImage(rift?.plate??bg,0,0);
 const dim=.13*turn*(1-s((u-.04)/.37));
 const items=list(n,i=>{
  const f=(1+(n===1 ? .32 : .068)+phaseTime/orbit.period+i/n)%1,[px,py]=orbit.point(f);
  const x=310+(.92*(87.7143+px*2.14732)+16)/1.5,y=529.015+py*.998972/1.5+2*Math.sin(2*Math.PI*(phaseTime/4+i/n));
  const angle=Math.atan2(Y-y,X-x),d=Math.hypot(X-x,Y-y);
  const lag=n===1?0:[.012,0,.022,.008,.017][i],launch=.199+lag,hit=.31+lag*.43;
  return {i,x,y,angle,d,launch,hit,back:f>.25&&f<.78}
 });
 // One cut follows an actual blade even when five arrive together.
 const axis=items[n===1?0:1].angle,ms=(u-.047)*1000;
 if(cut)rift.displace(X,Y,19*(1-(1-sat((ms+8)/53))**3)*(1-s((ms-139)/163)),axis);
 g.fillStyle='rgba(19,13,39,'+dim+')';g.fillRect(0,0,1280,720);
 function fly({i,x,y,angle,d,launch,hit}){
  const age=t-hit,home=t-.68-i*.022;
  if(home>=0){
   const p=s(home/.32),light=4*p*(1-p);
   at(x,y,0,1,()=>{dust(home,true,i);glow(-45,0,27,27,G,light*.7);star(-45,0,15*light,19*light);sword(0,light,p)});
   return
  }
  at(x,y,angle*turn,1,()=>{
   if(t<launch){at(-pull,0,0,1,()=>sword(release,.55*turn+.45*release));return}
   const v=sat((t-launch)/(hit-launch)),post=sat(age/.16);
   if(!legacy){
    // Keep moving until the entire sprite clears the viewport. The trace
    // stays anchored in world space as its trailing edge catches up.
    const edge=Math.min((1280-X)/Math.cos(angle),Math.sin(angle)>0?(720-Y)/Math.sin(angle):-Y/Math.sin(angle));
    const speed=Math.max(4200,(d-14)*1.45/(hit-launch));
    const head=age<0?lerp(-34,d-48,v**1.45):d-48+speed*age;
    const end=Math.min(head+45,d+edge+115);
    trail(lerp(-75,d+edge+115,s((age-.018)/.32)),end,1-s((age-.04)/.27),n===1?15:10);
    if(head<d+edge+100)at(head,0,0,1,()=>sword(1,.86,1,true));
    return
   }
   const head=age<0?lerp(-34,d-48,v**1.45):d-48+158*(1-(1-post)**3);
   const fade=1-s((age-.035)/.26),tail=lerp(-75,d+110,s((age-.014)/.29));
   trail(tail,head+45,fade,n===1?15:10);
   at(head,0,0,1-s((age-.035)/.105),()=>sword(1,.86,1,true));
   if(age>.036)at(head,0,0,1,()=>dust(age-.036,false,i))
  })
 }
 items.filter(b=>b.back).forEach(fly);actor(t,clock);items.filter(b=>!b.back).forEach(fly);
 if(u>=0){
  g.save();g.globalCompositeOperation='screen';
  glow(X,Y,310,245,rim,(silver ? 0.29:.39)*(1-s(u/.27)));glow(351,363,134,162,shine,.19*(1-s(u/.16)));g.restore()
 }
 impact(u,n);
 if(cut){
  if(ms>=-60&&ms<670)at(X,Y,axis,1,()=>{
   if(fine)seam(ms);
   else {g.scale(.67,.72);rift.cut(ms)}
  });
  g.drawImage(rift.labels,0,0)
 }
 g.restore()
}
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const area=aoe?req('./blade-aoe.js')({C,g,bg,rift,orbit,actor,sword,dust,at,poly,glow,star,shard,s,sat,list,firstArea,contact:areaVersion==='v002'}):null;
const name=aoe?'dimension':legacy?'attack':cut?'rift':'plain';
if(process.argv.includes('--game')){
 const {writer}=await import('../game/blade-frames.mjs');
 const dir=process.argv.at(-1),save=writer(dir,C,c,false);
 const art=req('./blade-aoe.js')({C,g,at,poly,glow,star,s,sat,artOnly:true});
 for(let i=0;i<=56;i++)save(500+i,0,0,()=>art.draw(.2+i/60));
 save(600,0,0,()=>g.drawImage(art.veil,0,0));
 for(let i=0;i<=43;i++)save(300+i,0,0,()=>impact(i/60,1),X,Y);
 for(let i=0;i<=20;i++)save(400+i,640,360,()=>{
  const t=i/60,p=s(t/.32),light=4*p*(1-p);
  dust(t,true,0);glow(-45,0,27,27,W,light*.7);star(-45,0,15*light,19*light);sword(0,light,p)
 });
 for(let i=0;i<=12;i++)save(210+i,640,360,()=>sword(i/12,i/12,1,true));
 save(230,640,360,()=>sword(1,.86,1,true));
 save(231,80,360,()=>trail(0,800,1,15));
 save(232,640,360,()=>seam(80));
 save(233,640,360,()=>{glow(0,0,110,19,W,.45);star(0,0,104,2)});
 const path=list(256,i=>{const [x,y]=orbit.point(i/256);return [64.47+x*1.317,39.015+y*.66598]});
 fs.writeFileSync(dir+'/blade-path.tsv',[...path,...art.strokes.map(q=>[q.x,q.y,q.a,q.time,q.k])].map(r=>r.join('\t')).join('\n'));
 process.exit(0)
}
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close');
for(const n of (aoe?[5]:[1,5]))for(let i=0;i<180;i++){
 if(aoe)area(i/60,n);else draw(i/60,n);
 if(n===5&&(aoe?[69,82,94]:legacy?[59,65,68,76,96]:[74,79]).includes(i))fs.writeFileSync(out+(legacy?'':name)+i+'.png',c.toBuffer('image/png'));
 if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
}
enc.stdin.end();if((await done)[0])throw Error('encode');
