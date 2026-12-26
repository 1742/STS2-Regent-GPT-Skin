// v042 erosion and particles, sampled on the moving C1 silhouette.
import {orb} from '../../vfx/orrery-orb.mjs'
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,tau=2*Math.PI
function e(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export function deathPass(g,C,frames,exportMask){
const W=832,H=896,body=C(W,H),h=body.getContext('2d'),dust=[],bits=[]
function lift(t){return 114*e(.26,2.02,t)+19*e(2,4.6,t)+4*Math.sin((t-1.4)*2.6)*e(.64,2.4,t)}
function anchor(t){
 const hand=frames[Math.max(0,Math.round(Math.min(t-.09,.42)*30))].j.fw
 const release=e(.26,.79,t)
 return [mix(160+hand[0]+30,652-32*e(.48,2.78,t),release),
         mix(96+hand[1]-95+3.15*Math.sin(t*Math.PI/2),183-91*e(.26,2.13,t)-9*e(2.63,4,t),release)]
}
let seed=2607;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const cells=Array.from({length:16384},rand);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),at=(a,b)=>cells[(a&127)+128*(b&127)];
 return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j);
}
const birth=new Float32Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const grain=.24*(noise(x/40,y/40)-.5)+.105*(noise(x/10,y/10)-.5)+.07*(rand()-.5);
 birth[x+y*W]=2.96+1.19*clamp((738-y)/750+grain);
}
if(exportMask){
 const mask=h.createImageData(W,H)
 for(let j=0;j<birth.length;j++){
  mask.data[j*4]=Math.round((birth[j]-2.96)*255/1.19)
  mask.data[j*4+3]=255
 }
 h.putImageData(mask,0,0);exportMask(body)
}
function spark(x,y,r,alpha,color='#fff'){
 if(alpha<=0)return;
 g.globalAlpha=clamp(alpha);g.fillStyle=color;g.beginPath();
 if(r<2)g.arc(x,y,r,0,tau);
 else for(let i=0;i<8;i++){const a=i*tau/8,d=i%2?r*.17:r;g.lineTo(x+.73*d*Math.cos(a),y+d*Math.sin(a))}
 g.fill();
}
function emit(x,y,t){
 dust.push({x,y,t,life:.42+.5*rand(),rise:(65+rand()*185)*Math.min(1,(y-12)/250),
  dx:(rand()-.5)*143,phase:rand()*tau,r:rand()<.046?2.8+rand()*4:.48+1.24*rand()});
}
function erode(image,t){
 const v=image.data;
 for(let j=0;j<birth.length;j++){
  const i=j*4;if(!v[i+3])continue;
  const age=t-birth[j];
  if(age>=0&&age<1/30&&rand()<.055)emit(j%W,Math.floor(j/W),t);
  const flash=e(-.12,-.015,age);
  for(let k=0;k<3;k++)v[i+k]=mix(v[i+k],255,flash);
  v[i+3]*=1-e(-.018,.03,age);
 }
}
for(let i=0;i<520;i++){
 const t=2+rand()*.98,[x,y]=anchor(t),a=rand()*tau,r=15+44*rand();
 bits.push({t,x:x+r*Math.cos(a),y:y+.75*r*Math.sin(a),life:.27+.47*rand(),dx:34*Math.cos(a),dy:-24-rand()*53,r:.42+rand()*1.6});
}
for(let i=0;i<120;i++){
 const t=3.67+rand()*.39,[x,y]=anchor(t);
 emit(x+rand()*24-12,y+rand()*24-12,t);
}

return (t,im,clean)=>{
 const rise=e(.26,2.02,t)
 g.save()
 if(exportMask)g.translate(150,-6)
 else{
 g.translate(246,122);g.scale(.8,.8)
 g.globalAlpha=(1-.52*rise)*(1-e(2.98,3.92,t))
 g.fillStyle='#19192f99';g.beginPath();g.ellipse(450-8*rise,855,137-37*rise,11-3*rise,0,0,tau);g.fill()
 }
 g.globalAlpha=1
 if(clean||t<4.21){
  h.clearRect(0,0,W,H);h.drawImage(im,0,-lift(t))
  if(t>2.8&&!clean){
   const pixels=h.getImageData(0,0,W,H)
   erode(pixels,t);h.putImageData(pixels,0,0)
  }
  if(!exportMask)g.drawImage(body,0,0)
 }
 if(clean){g.restore();return}
 if(t<4.06){
  const [x,y]=anchor(t),loss=e(1.95,3.03,t),fade=1-e(3.66,4.06,t);
  const size=168*fade*(1-.27*e(3,3.67,t));
  g.globalAlpha=fade;g.imageSmoothingQuality='high';
  g.drawImage(orb(8+t,8,2,loss),x-size/2,y-size/2,size,size);
 }
 for(const p of bits){
  const u=(t-p.t)/p.life;if(u<0||u>=1)continue;
  spark(p.x+p.dx*u,p.y+p.dy*u,p.r*(1-.65*u),Math.sin(Math.PI*u),'#fff4db');
 }
 for(const p of dust){
  const u=(t-p.t)/p.life;if(u<0||u>=1)continue;
  const pulse=.76+.24*Math.sin(12*u+p.phase);
  spark(p.x+p.dx*u+11*u*Math.sin(7*u+p.phase),p.y-p.rise*u*(1.26-.26*u),
   p.r*(1-.65*u)*pulse,(1-e(.35,1,u))*pulse);
 }

 g.restore()
}
}
