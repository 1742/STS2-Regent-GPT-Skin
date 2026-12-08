// Seven Stars v001–v006. Preview timings only. Every contact represents one area hit.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const game=process.argv.indexOf('--game'),shortFinish=game>=0||process.argv.includes('--v006');
const chain=shortFinish||process.argv.includes('--v005'),linger=chain||process.argv.includes('--v004'),largeImpact=linger||process.argv.includes('--v003'),compact=largeImpact||process.argv.includes('--v002');
const out='assets/vfx/seven-stars/'+(shortFinish?'v006':chain?'v005':linger?'v004':largeImpact?'v003':compact?'v002':'v001')+'/',base='assets/vfx/strike/v007/';
if(game<0)fs.mkdirSync(out,{recursive:true});
const bg=game<0&&await loadImage(base+'arena.png'),poses=game<0&&await loadImage(base+'poses.png');
const c=game<0?createCanvas(1280,720):createCanvas(2048,1152),g=c.getContext('2d'),tau=2*Math.PI,C=Math.cos,S=Math.sin;
const r=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
function at(x,y,a,alpha,fn){
 if(alpha<=0)return;
 g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=alpha;fn();g.restore();
}
function glint(x,y,s){
 g.beginPath();g.moveTo(x-s,y);g.lineTo(x-s*.19,y-s*.19);g.lineTo(x,y-s*1.4);
 g.lineTo(x+s*.19,y-s*.19);g.lineTo(x+s,y);g.lineTo(x+s*.19,y+s*.19);
 g.lineTo(x,y+s*1.4);g.lineTo(x-s*.19,y+s*.19);g.closePath();g.fill();
}
const plates=[];
function clusterSpace(i){
 g.translate(0,34);g.scale(i%2?-2.05:2.05,2.35);g.translate(0,-34);
}
// Resolve the next landing in the previous cluster's mirrored local space.
// The nearest edge breaks first, then the impulse travels across the roots.
function release(i,root,dx,j,rand){
 const here=paths[i],next=paths[i+1],mirror=i%2?-1:1;
 const scale=paths.at(-1).size*2.05*mirror;
 const delta=here.x+(root+.35*dx)*scale-next.x;
 const direction=Math.sign(delta*mirror)||1;
 const time=(next.hit-here.hit+Math.min(48,Math.abs(delta)*.10))*1.48;
 return {time,direction,splinters(age,x,y){
  for(let k=0;k<3;k++){
   const seed=i*101+j*7+k,p=r(age,0,180+rand(seed)*126);
   if(p>=1)continue;
   const d=(110+rand(seed+1)*235)*p;
   const lift=40+rand(seed+2)*105;
   at(x+direction*d,y*(1-p)-4*lift*p*(1-p),direction*(.4+p*5),1-r(p,.48,1),()=>{
    const h=(6+rand(seed+3)*12)*(1-.6*p);
    g.beginPath();g.moveTo(0,-h);g.lineTo(h*.42,0);g.lineTo(0,h*.65);g.lineTo(-h*.38,0);g.closePath();
    g.fillStyle=k?'#d2bdd6':'#fff4cf';g.fill();g.strokeStyle='#43334e';g.lineWidth=1.3;g.stroke();
   });
  }
 }};
}
function impactArt(ctx,i){
 const crystal=req('./crystal-v016.js'),crush=req('./crush-v019.js');
 if(!largeImpact)return crystal(ctx,true,crush);
 const {rand,out:ease}=ctx;
 // Pivot on the ground seam. The incoming body, wake and collapsing rock keep
 // their v002 dimensions, even on the larger final hit.
 if(linger){
  // Give rooted facets their own clock. Dust, flying chips and the flash
  // still run at full speed and expire independently.
  const plateImpulse=chain&&i<6?(root,dx,j)=>release(i,root,dx,j,rand):undefined;
  plates[i]=crystal({...ctx,platesOnly:true,plateImpulse},true,crush).crystalBurst;
 }
 const art=crystal(linger?{...ctx,contactPlates:[]}:ctx,true,(context,burst)=>crush(context,(u,flight)=>{
  g.save();clusterSpace(i);
  burst(u,flight);g.restore();
 }));
 art.plumes=u=>{
  for(const side of [-1,1])for(let j=0;j<9;j++){
   const seed=100+i*43+side*12+j;
   const age=r(u,8+j*8,510+rand(seed)*240);
   if(age<=0||age>=1)continue;
   const p=ease(age),outer=j%2===0;
   const reach=(outer?455:225)+rand(seed+21)*165;
   const size=(52+132*p)*(1-.44*age)*(.72+.56*rand(seed+12));
   const height=15+p*(outer?57:103)+p*rand(seed+62)*66;
   art.cloud(side*(46+p*reach),-height,size,side,age,seed,
    r(age,0,.07)*(1-r(age,.32,.94)));
  }
 };
 return art;
}
// Solve each ellipse through its own landing point. The scaled coordinates feed
// the original v021 renderer, so the fire and fragments follow the same curve.
function orbit([x,y,deg,q,size],i){
 const angle=deg*Math.PI/180,h=C(angle),v=S(angle),dx=x-320,dy=y-385;
 const u=dx*h+dy*v,w=(-dx*v+dy*h)/q,a=Math.hypot(u,w),b=a*q,end=Math.atan2(w,u);
 const point=t=>[320+a*h*C(t)-b*v*S(t),385+a*v*C(t)+b*h*S(t)];
 const tangent=t=>Math.atan2(-a*v*S(t)+b*h*C(t),-a*h*S(t)-b*v*C(t));
 if(compact)size*=.65;
 const speed=390*size/Math.hypot(a*S(end),b*C(end));
 // Only v001 starts at a visible seed. In v002 follow the orbit in from above.
 const entry=end-[1.00,.20,.73,.205,1.12,.89,.52][i];
 const offset=compact?0:point(entry)[1]-20*size;
 const local={x:x/size,y:(y-offset)/size,a:a/size,end:0,
  point:t=>{const [x,y]=point(end+t*speed);return [x/size,(y-offset)/size]},tangent:t=>tangent(end+t*speed)};
 const draw=req('./meteor-v010.js')(g,null,null,()=>local,
  ctx=>impactArt(ctx,i),
  {clock:t=>t,illuminate:req('./light-v015.js')},true);
 return {x,y,angle,a,b,end,point,tangent,size,draw,entry,offset,hit:470+205*i};
}
const paths=[
 [795,424,27,.45,.54],[1052,444,-32,.38,.52],[891,436,6,.62,.49],
 [1110,428,42,.32,.51],[754,440,-17,.29,.50],[993,419,15,.38,.56],[924,448,-5,.72,.76]
].map(orbit);
function rail(o,i,t){
 const u=t-o.hit,appear=r(t,68+i*9,126+i*9),hot=r(u,-300,-115)*(1-r(u,0,95));
 const alpha=appear*(1-r(u,0,220));
 at(0,0,0,alpha,()=>{
  g.beginPath();g.ellipse(320,385,o.a,o.b,o.angle,0,tau);
  g.lineWidth=1.15+hot*.95;g.strokeStyle='rgba(241,237,255,'+(.46+.52*hot)+')';g.stroke();
  const n=240;
  for(let k=0;k<n;k++){
   const a=tau*k/n,[x,y]=o.point(a);
   if(game<0&&(x<0||x>1280||y<55||y>535))continue;
   at(x,y,o.tangent(a),.37+.63*hot,()=>{
    g.fillStyle=k%6?'#ece5ff':'#fff0bd';
    if(k%24===0)glint(0,0,4+hot*3);
    else g.fillRect(0,3,1,k%6?2:6+hot*3);
   });
  }
  if(compact)return;
  // A moving point lights each orbit before its meteor enters.
  const a=o.entry-.04*(1-r(t,105,o.hit-245));
  at(...o.point(a),0,1-r(u,-228,-183),()=>{
   const radius=12+3*C(t*.01+i)+9*hot;
   const halo=g.createRadialGradient(0,0,0,0,0,43);
   halo.addColorStop(0,'#ffe5a3bb');halo.addColorStop(1,'#e3a4ff00');
   g.fillStyle=halo;g.fillRect(-44,-44,88,88);
   g.beginPath();g.arc(0,0,radius*.77,0,tau);g.strokeStyle='#ffe5ad';g.lineWidth=1.4;g.stroke();
   g.fillStyle='#fff6d0';glint(0,0,radius);
  });
 });
}
function wave(o,u){
 if(u<0||u>340)return;
 const p=1-(1-u/340)**3;
 at(o.x,o.y+16,0,(1-r(u,55,340))*.86,()=>{
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   const w=(side===1?1260-o.x:o.x-578)*p;
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*.92,12,w,-19);
   g.quadraticCurveTo(w*.89,17,0,4);g.fillStyle='#fff3cc';g.fill();
   g.restore();
  }
 });
}
function frame(t){
 g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,54,1280,495);g.clip();
 const night=r(t,25,160)*(1-r(t,1740,2280));
 at(0,0,0,night,()=>{
  const sky=g.createLinearGradient(0,54,0,542);
  sky.addColorStop(0,'#130e2df5');sky.addColorStop(.46,'#282043bf');sky.addColorStop(1,'#1b162400');
  g.fillStyle=sky;g.fillRect(0,54,1280,490);
  for(let i=1;i<=92;i++){g.fillStyle=i%4?'#c7bddc':'#fff0ba';glint((i*487)%1280,59+(i*i*31)%243,i%13?1.1:3)}
 });
 paths.forEach((o,i)=>rail(o,i,t));
 const f=Math.min(68,Math.round(10*r(t,0,15)+8*r(t,15,45)+7*r(t,45,70)+7*r(t,70,270)+Math.max(0,t-270)/20));
 g.drawImage(poses,f%10*352,Math.floor(f/10)*450,352,450,226,273,176,225);
 for(const [i,o] of paths.entries()){
  const u=t-o.hit;if(u< -245||u>(linger?1540:960))continue;
  wave(o,u);
  g.save();g.translate(0,o.offset);g.scale(o.size,o.size);
  const speed=i===6?1:1.48;
  if(linger&&u>=0){
   // Rise at the original speed, settle slowly, then fracture in landing order.
   const hold=shortFinish&&i===6?120:560,age=u*speed,elapsed=Math.min(hold,Math.max(0,u-115/speed));
   const clock=chain&&i<6?age:age-elapsed*speed+18*elapsed/hold;
   g.save();g.translate(o.x/o.size,(o.y-o.offset)/o.size);
   if(chain){
    const k=paths.at(-1).size/o.size;
    g.translate(0,34);g.scale(k,k);g.translate(0,-34);
   }
   clusterSpace(i);
   plates[i](clock);g.restore();
  }
  if(u<=960)o.draw(270+(u<0?u*160/245:u*speed),false,false,false,false,true);
  g.restore();
 }
 g.restore();
 for(const [x,y] of [[814,444],[1023,464]]){
  g.save();g.beginPath();g.roundRect(x-71,y+16,142,11,5);g.rect(x-19,y+12,38,19);g.clip();g.drawImage(bg,0,0);g.restore();
 }
}
// Game sprites use caster-relative coordinates. Split the crystal clock from
// dust so a standing cluster can wait for the next real hit at any game speed.
if(game>=0){
 const dir=process.argv[game+1],rows=[];
 function save(id,paint,scale=.69){
  g.resetTransform();g.clearRect(0,0,c.width,c.height);g.save();
  g.translate(500,720);g.scale(scale,scale);g.translate(-310,-490);paint();g.restore();
  const pixels=c.data(),w=c.width,h=c.height;
  let l=w,r=-1,t=h,b=-1;
  for(let y=0;y<h;y++)for(let x=0,j=y*w*4+3;x<w;x++,j+=4){
   if(pixels[j]<4)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=y;
  }
  if(r<0)l=r=t=b=0;
  l-=2;t-=2;
  const tile=createCanvas((r-l+6)&~3,(b-t+6)&~3);
  tile.getContext('2d').drawImage(c,-l,-t);
  const file='seven-'+id+'.sheet';
  fs.writeFileSync(dir+'/'+file,tile.toBuffer('image/png'));
  rows.push([0,id,file,(l-500)/scale,(t-720)/scale,1/scale,0,tile.width,tile.height].join('\t'));
 }
 for(const [i,o] of paths.entries()){
  const base=1000*i,speed=i===6?1:1.48;
  save(base,()=>{
   rail(o,i,o.hit-70);
   g.globalCompositeOperation='destination-in';
   const f=g.createLinearGradient(0,460,0,570);
   f.addColorStop(0,'white');f.addColorStop(1,'transparent');
   g.fillStyle=f;g.fillRect(-800,-700,3200,2000);
  },1);
  for(let j=0;j<18;j++)save(base+10+j,()=>{
   g.scale(o.size,o.size);o.draw(112+157*j/17,false,false,false,false,true);
  });
  for(let j=0;j<=36;j++)save(base+100+j,()=>{
   const u=j*25;
   wave(o,u);g.scale(o.size,o.size);
   o.draw(270+u*speed,false,false,false,false,true);
  });
  function facets(clock){
   g.translate(o.x,o.y+34*o.size);g.scale(paths[6].size,paths[6].size);
   g.translate(0,-34);clusterSpace(i);plates[i](clock);
  }
  for(let j=0;j<=10;j++)save(base+200+j,()=>facets(i===6?Math.min(j*20.5,115)+18*Math.max(0,j*20.5-115)/120:j*20.5*speed));
  for(let j=0;j<=24;j++)save(base+300+j,()=>{
   const u=j*25;
   facets(i===6?133+u:(205+u)*speed);
  });
 }
 fs.writeFileSync(dir+'/seven.tsv',rows.join('\n')+'\n');
 console.log('Seven Stars frames',rows.length);
 process.exit(0);
}
for(const t of [180,380,610,835,1120,1510,1640,1760,...(linger?[1900,2150,2470,2870]:[]),...(chain?[670,715,765]:[]),...(shortFinish?[1960,2050,2270]:[])]){
 frame(t);fs.writeFileSync(out+t+'.jpg',c.toBuffer('image/jpeg',94));
}
if(process.argv.includes('--still'))process.exit(0);
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out+'combat.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close');
for(let i=-24;i<(shortFinish?184:linger?208:184);i++){
 frame(i*1000/60);
 if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain');
}
enc.stdin.end();if((await done)[0])throw Error('video');
if(spawnSync(ff,['-loglevel','error','-y','-i',out+'combat.mp4','-filter_complex','crop=1280:496:0:54,setpts=2*PTS,fps=30,scale=800:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'slow.gif'],{stdio:'inherit'}).status)throw Error('gif');
