import fs from 'node:fs';
import assert from 'node:assert/strict';
const compact=process.argv.includes('--v025');
const {character,pose,canvas,g,C,orb,W,H,X,Y,tmp,clamp,mix,ease}=
 await import(compact?'./kneel-v025.mjs':'./kneel-v024.mjs');
const out=C(W,H),ctx=out.getContext('2d'),tau=2*Math.PI;
let seed=51423;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function spark(x,y,r,a,c='#fff'){
 if(a<=0||r<=0)return;
 ctx.globalAlpha=clamp(a);ctx.fillStyle=c;ctx.beginPath();
 if(r<2)ctx.arc(x,y,r,0,tau);
 else for(let i=0;i<8;i++){
  const angle=i*tau/8,d=i%2?r*.18:r;
  ctx.lineTo(x+.72*d*Math.cos(angle),y+d*Math.sin(angle));
 }
 ctx.fill();
}
const clouds=Array.from({length:128*128},rand);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),at=(a,b)=>clouds[(a&127)+128*(b&127)];
 return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j);
}
// Freeze the final supported pose before erosion. Birth times for the dust
// come from the exact same contour field as the disappearing pixels.
character(3.12);
const frozen=g.getImageData(0,0,W,H),pixels=[],dust=[],ringBits=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=4*(x+y*W);
 if(!frozen.data[i+3])continue;
 const grain=.29*(noise(x/38,y/38)-.5)+.14*(noise(x/10,y/10)-.5)+.09*(rand()-.5);
 const birth=3.12+1.04*clamp((830-y)/410+grain);
 pixels.push([i,birth]);
 if(rand()<.058)dust.push({x,y,birth:birth-.035,life:.46+.48*rand(),rise:70+200*rand(),
  drift:(rand()-.43)*150,phase:rand()*tau,r:rand()<.045?2.6+rand()*4:.45+rand()*1.25});
}
assert(dust.length>1000);
const held=pose(2.44).anchor;
for(let i=0;i<290;i++){
 const a=rand()*tau,r=18+rand()*40;
 ringBits.push({x:held[0]+X+Math.cos(a)*r,y:held[1]+Y-79+Math.sin(a)*r*.7,
  birth:1.78+rand()*.77,life:.23+.36*rand(),dx:Math.cos(a)*29,dy:-18-rand()*46,r:.4+rand()*1.6});
}
const fading=g.createImageData(W,H);
function dissolve(t){
 for(const [i,birth] of pixels){
  const flash=ease(birth-.115,birth-.012,t),a=1-ease(birth-.022,birth+.032,t);
  for(let j=0;j<3;j++)fading.data[i+j]=mix(frozen.data[i+j],255,flash);
  fading.data[i+3]=a*frozen.data[i+3];
 }
 g.putImageData(fading,0,0);
}
function sphere(t){
 if(t<2.61){
  const [x,y]=pose(t-.09).anchor;
  const loss=ease(1.74,2.46,t),fade=1-ease(2.42,2.61,t);
  const size=168*fade*(1+.09*Math.sin(Math.PI*ease(2.32,2.51,t)));
  const cx=x+X,cy=y+Y-79+3.15*Math.sin((8+t)*tau/4);
  ctx.globalAlpha=fade;ctx.imageSmoothingQuality='high';
  ctx.drawImage(orb(8+Math.min(t,1.85)+Math.max(0,t-1.85)*.22,8,2,loss),cx-size/2,cy-size/2,size,size);
 }
 for(const b of ringBits){
  const u=(t-b.birth)/b.life;if(u<0||u>=1)continue;
  spark(b.x+b.dx*u,b.y+b.dy*u,b.r*(1-.65*u),Math.sin(Math.PI*u),'#fff6df');
 }
 ctx.globalAlpha=1;
}
function frame(t){
 ctx.fillStyle='#343d42';ctx.fillRect(0,0,W,H);
 const k=ease(.26,1.51,t);
 ctx.globalAlpha=1-ease(3.12,3.66,t);ctx.fillStyle='#232c31';
 ctx.beginPath();ctx.ellipse(X+295-(compact?36:65)*k,Y+784,116+(compact?82:130)*k,10+3*k,0,0,tau);ctx.fill();ctx.globalAlpha=1;
 if(t<3.12)character(t);else dissolve(t);
 ctx.drawImage(canvas,0,0);sphere(t);
 for(const b of dust){
  const u=(t-b.birth)/b.life;if(u<0||u>=1)continue;
  const x=b.x+b.drift*u+12*u*Math.sin(7*u+b.phase),y=b.y-b.rise*u*(1.26-.26*u);
  const pulse=.75+.25*Math.sin(12*u+b.phase),a=(1-ease(.36,1,u))*pulse;
  spark(x,y,b.r*(1-.65*u)*pulse,a);
 }
 ctx.globalAlpha=1;
}
const sample=process.argv.includes('--sample');
for(let i=0;i<=180;i++){
 if(sample&&![0,24,38,46,57,64,76,87,96,108,122,132,143,153,163,180].includes(i))continue;
 frame(i/30-.6);
 fs.writeFileSync(tmp+'f'+i+'.png',out.toBuffer('image/png'));
}
console.log('White dust particles:',dust.length);
