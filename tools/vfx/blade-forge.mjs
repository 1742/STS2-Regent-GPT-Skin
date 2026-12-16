import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas:C,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const original=false;
const root='assets/vfx/sovereign/',dir=root+'orbit/v002/source/',out='build/vfx/sovereign/forge/';
if(!process.argv.includes('--game'))fs.mkdirSync(out,{recursive:true});
const [bg,small,large,...idle]=process.argv.includes('--game')?[null,null,await loadImage(dir+'sprite-large.png')]:await Promise.all(['assets/vfx/shared/arena/v001/export/arena.png',dir+'sprite.png',dir+'sprite-large.png',...Array.from({length:6},(_,i)=>dir+'idle'+i+'.png')].map(x=>loadImage(x)));
const c=C(1280,720),g=c.getContext('2d'),orbit=req('./sovereign/float.js')(g,bg,small,idle);
const tex=req('./sovereign/growth.js')(C,bg,small,large,idle)(g).project(1.6);
const clamp=x=>Math.max(0,Math.min(1,x)),s=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,k)=>a+(b-a)*k;
const gold=original?'#ffd37d':'#fff2d9',white=original?'#fff9da':'#fffffc',violet='#caa2ff';
const tint=original?'255,238,174':'255,250,238';
const sweepEdge=original?'#ffcf7390':'#fff0d490',sweepCore=original?'#ffdf85':'#fff7e6';
function poly(h,p,color){h.beginPath();for(const [x,y] of p)h.lineTo(x,y);h.closePath();h.fillStyle=color;h.fill()}
function star(x,y,r,color,aspect=1){
 g.save();g.translate(x,y);g.scale(r*aspect,r);
 poly(g,[[0,-1],[.105,-.105],[1,0],[.105,.105],[0,1],[-.105,.105],[-1,0],[-.105,-.105]],color);g.restore()
}
function halo(x,y,r,col,a){
 if(a<=0)return;
 g.save();g.globalAlpha*=a;const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,col);grad.addColorStop(.36,col+'65');grad.addColorStop(1,col+'00');
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
// Cut along the two existing diagonal voids. The luminous sweep is masked
// to the artwork so the star aperture and transparent edges stay open.
const cuts=[-100,323,454,720],parts=cuts.slice(0,3).map((l,j)=>{
 const r=cuts[j+1],m=C(612,176),h=m.getContext('2d');
 poly(h,[[l+49,0],[r+49,0],[r-49,176],[l-49,176]],white);
 h.globalCompositeOperation='source-in';h.drawImage(tex,0,0);return m
});
const layer=C(612,176),h=layer.getContext('2d');
function piece(j,x,y,angle,scale,light,sweep){
 h.clearRect(0,0,612,176);h.drawImage(parts[j],0,0);
 h.save();h.globalCompositeOperation='source-atop';
 h.fillStyle='rgba('+tint+','+light+')';h.fillRect(0,0,612,176);
 const b=h.createLinearGradient(sweep-115,0,sweep+60,50);
 for(const [p,col] of [[0,'#cf9aff00'],[.35,sweepEdge],[.58,sweepCore],[.64,'#ffffff'],[.8,white],[1,'#fffaff00']])b.addColorStop(p,col);
 h.fillStyle=b;h.fillRect(0,0,612,176);h.restore();
 const pivot=[124,389,530][j];
 g.save();g.translate((pivot-306)*150/612+x,y);g.rotate(angle);g.scale(scale,scale);
 g.drawImage(layer,-pivot*150/612,-88*150/612,150,176*150/612);g.restore()
}
function motes(t,inward,seed){
 for(let i=0;i<(inward?20:14);i++){
  const k=clamp((t-(i%5)*.012)/(inward ? 0.31:.21+.025*(i%6)));
  if(!k||k===1)continue;
  const a=i*2.4+seed,d=(inward?(1-k)**2:1-(1-k)**3)*(21+i*17%39);
  const x=(inward?-42+i*37%106:i%2?3:35)+Math.cos(a)*d,y=Math.sin(a)*d*.78+(inward?0:9*k*k);
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=Math.sin(Math.PI*k)**.55;
  const r=(inward?5.2:3.6)*(1+i%3*.31)*(1-.55*k);
  if(i%4===0)star(0,0,r*1.6,white);
  else {poly(g,[[-r,0],[0,-r*.48],[r*1.5,0],[0,r*.48]],inward?violet:gold);poly(g,[[-r,0],[0,-r*.48],[r*1.5,0]],white)}
  g.restore()
 }
}
function forge(t,birth,id,count){
 if(t<0)return;
 if(t>(birth ? 0.92:.61)){g.drawImage(tex,-75,-88*150/612,150,176*150/612);return}
 g.shadowColor='rgba(13,5,26,.85)';
 const hit=birth ? 0.43:.13,u=t-hit,flash=s((u+.034)/.034)*(1-s(u/.16)),energy=count>=4 ? 0.72:1;
 const open=birth?1:s(t/.105),close=s((u+.052)/.052);
 const gap=7*open-10*close+4.5*s(u/.085)-1.5*s((u-.085)/.13);
 const glow=open*(1-s(u/.22)),sweep=-160+950*clamp((u+.018)/.22);
 if(birth){
  const a=s(t/.078)*(1-s((t-.14)/.22));
  halo(-45,0,41,gold,a*.72);star(-45,0,29*a,gold,.75);star(-45,0,19*a,white,.75);
  motes(t+.01,true,id)
 }
 for(let j=0;j<3;j++){
  const p=birth?s((t-.065-j*.069)/.205):1;
  if(!p)continue;
  g.save();g.globalAlpha=p;
  piece(j,(j-.5)*gap+[0,17,28][j]*(1-p),[0,-29,28][j]*(1-p),[0,-.45,.37][j]*(1-p),.26+.74*p+.055*flash,Math.min(1,(1-p)*1.6+.49*flash),sweep);
  g.restore()
 }
 g.shadowColor='transparent';g.globalAlpha=energy;
 for(let j=0;j<2;j++){
  const x=[4,36][j]+j*gap,a=glow*(birth?s((t-.22-j*.08)/.1):1);
  halo(x,0,18+flash*14,gold,a*.66);
  g.save();g.translate(x,0);g.transform(1,0,-.55,1,0,0);
  star(0,0,(j?7:11)*a,gold,.26);g.restore();
  star(x,0,(j?13:19)*flash,white,1.62)
 }
 halo(-45,0,18,gold,.58*glow);star(-45,0,13*glow,white,.78);
 if(u>=0&&u<.26){
  const x=Math.min(74,-47+u*670),a=1-s((u-.18)/.08);
  halo(x,0,19,gold,.58*a);star(x,0,7*a,white,2.1)
 }
 motes(u,false,id)
}
// Preserve cyclic order. Insert at the centre of the widest vacant arcs,
// then rotate the evenly spaced layout to minimize travel of existing slots.
const events=[];let sum=0,slots=[];
for(const [time,amount] of [[.55,7],[2.7,7],[4.65,8],[6.9,10],[9.2,40],[12,7]]){
 sum+=amount;const n=[0,15,30,50,70].filter(x=>sum>=x).length;
 const a=slots.map(x=>({from:x.to,fresh:false}));
 while(a.length<n){
  if(!a.length){a.push({from:0,fresh:true});continue}
  const gaps=a.map((v,i)=>(a[i+1]?.from??a[0].from+1)-v.from),i=gaps.indexOf(Math.max(...gaps));
  a.splice(i+1,0,{from:a[i].from+gaps[i]/2,fresh:true})
 }
 const old=a.filter(x=>!x.fresh).length;
 const base=a.reduce((v,x,i)=>v+(x.fresh?0:x.from-i/n),0)/(old||1);
 let j=0;slots=a.map((x,i)=>({...x,to:base+i/n,delay:x.fresh&&old ? 0.15+.12*j++:0}));
 events.push({time,sum,slots})
}
function draw(t){
 const e=events.findLast(x=>x.time<=t),a=e?.slots??[],age=t-(e?.time??0);
 orbit(t,a.length,(.135+t/orbit.period)%1,150,{offsets:a.map(x=>mix(x.from,x.to,s(age/.85))),paint(ctx,w,alpha,i){
  forge(age-a[i].delay,a[i].fresh,i,a.length)
 }})
}
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
if(process.argv.includes('--game')){
 const {writer}=await import('../game/blade-frames.mjs');
 const save=writer(process.argv.at(-1),C,c,true);
 for(let i=0;i<57;i++)save(i,640,360,()=>forge(i/60,true,0,1));
 for(let i=0;i<38;i++)save(100+i,640,360,()=>forge(i/60,false,0,1));
 save(200,640,360,()=>forge(2,false,0,1));process.exit(0)
}
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+'forge.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close');
for(let i=0;i<840;i++){draw(i/60);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
enc.stdin.end();if((await done)[0])throw Error('encode');
