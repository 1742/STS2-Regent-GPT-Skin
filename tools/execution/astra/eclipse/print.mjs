// A matching moving, two-colour print for the exit. The horizon is behind the actor.
import {C,W,H,clamp,mix,ease,bell,rand,poly,disk,spark,light,wash} from './cine.mjs';
const {PI,sin,cos}=Math,tau=PI*2;
const paper='#fff9ec',ash='#fff0ce',sun='#ffc05c',ochre='#c97453',ink='#110d28',violet='#4436af',
 blue='#282059',lavender='#bea7e3';
function line(g,x,y,u,v,c,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke();
}
function ellipse(g,x,y,rx,ry,c,w=1,a=0){
 g.beginPath();g.ellipse(x,y,rx,ry,a,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function type(g,str,x,y,face,size,c){
 g.font='bold '+size+'px '+face;g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(str,x,y);
}
function star(g,x,y,r,c,s,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);
 for(let i=0;i<4;i++){
   g.rotate(PI/2);
   poly(g,[[0,0],[-.196*r,-.196*r],[0,-r],[.196*r,-.196*r]],c);
   if(s)poly(g,[[0,0],[.196*r,-.196*r],[0,-r]],s);
 }
 g.restore();
}
function compass(g,x,y,r,main,alt,angle){
 g.save();g.translate(x,y);g.rotate(angle);
 ellipse(g,0,0,.69*r,.69*r,main,1.3);
 star(g,0,0,r*.7,alt,main,PI*.25);star(g,0,0,r*1.14,main,alt);
 disk(g,0,0,r*.136,alt);disk(g,0,0,r*.08,main);
 g.restore();
}
// The upper masthead passes behind both horns. No writing through the head.
function header(g,k,p){
 const a=ease(k,10,22);
 if(a<=0)return;
 g.save();g.translate(0,-91*(1-a));
 g.fillStyle=paper;g.fillRect(0,0,W,75);
 line(g,0,74,W,74,ink,2);line(g,0,79,W,79,sun,4);
 for(const [x,w,c] of [[0,13,ink],[15,4,sun],[23,2,ink]]){
    g.fillStyle=c;g.fillRect(x,0,w,75);
 }
 compass(g,68,36,29,ink,violet,p*.25);
 type(g,'ASTRA',113,41,'Georgia',37,ink);
 type(g,'T H E    R E G E N T',115,59,'Arial',11,violet);
 line(g,273,17,258,57,violet,2);
 for(let i=-3;i<=3;i++){
   g.save();g.translate(386+i*29,37);
   disk(g,0,0,i?10:13,ink);
   if(i){
     g.clip();disk(g,i*4.6,0,10,paper)
   }else{
     ellipse(g,0,0,11,11,sun,1.8);star(g,0,0,8,paper,sun);
   }
   g.restore();
 }
 for(const x of [513,942])star(g,x,37,6,violet,ink);
 line(g,513,37,942,37,'#d0bdd9',1.2);
 line(g,966,17,951,57,violet,2);
 type(g,'ECLIPSE',980,40,'Georgia',32,ink);
 type(g,'F I N I S H I N G    B L O W',982,58,'Arial',10,violet);
 for(let i=0;i<7;i++){
   const x=1158+i*21;
   poly(g,[[x,73],[x+36,0],[x+44,0],[x+8,73]],i===0?sun:i%2?ink:violet);
 }
 g.restore();
}
function label(g,k,p){
 const u=ease(k,17,31);
 if(!u)return;
 g.save();g.translate(-508*(1-u),645+124*(1-u));g.rotate(-.253);
 const shape=(w,h,c)=>poly(g,[[-75,-h],[w,-h],[w-68,h],[-75,h]],c);
 shape(433,60,violet);shape(422,53,paper);shape(416,48,ink);
 poly(g,[[72,-48],[101,-85],[216,-85],[188,-48]],sun);
 type(g,'斩   杀',115,-56,'"Microsoft YaHei"',24,ink);
 for(let i=0;i<7;i++){
   const x=209+18*i;
   poly(g,[[x,-58],[x+15,-78],[x+23,-78],[x+8,-58]],i===6?sun:paper);
 }
 compass(g,54,0,35,paper,sun,p*.25);
 line(g,100,-26,100,26,sun,1.45);
 type(g,'执 月 遮 日',119,19,'"Microsoft YaHei"',47,paper);
 star(g,377,-30,9,sun);
 line(g,203,65,333,65,ink,4);line(g,203,65,333,65,sun,1.8);
 star(g,336,65,10,paper,sun);g.restore()
}
function riser(g,k,p){
 // An oblique stripe in the same direction as the outgoing sleeve.
 g.save();g.translate(645,689+345*(1-ease(k,8,22)));g.rotate(-.255);
 for(const [y,h,c] of [[-91,1.2,sun],[-83,4,paper],[-78,120,ink],[-76,66,violet],[-66,44,blue],
   [-5,32,paper],[32,3,sun],[47,1.5,paper]]){
   g.fillStyle=c;g.fillRect(-990,y,1920,h)
 }
 for(let i=-9;i<10;i++){
   const x=i*102+p/tau*102;
   star(g,x,-44,18,paper,sun,PI/4);
   line(g,x+21,-44,x+81,-44,lavender,1);
   for(let j=0;j<6;j++)poly(g,[[x+j*17,27],[x+j*17+16,-5],[x+j*17+19,-5],[x+j*17+3,27]],j===0?ochre:violet);
 }
 g.restore();
}
const halftone=C(W,H),dots=halftone.getContext('2d');
for(let j=0;j<69;j++)for(let i=0;i<121;i++){
 const x=i*11+5*(j%2),y=j*11,s=3.65*ease(y-.25*x,60,568);
 if(s>.07)disk(dots,x,y,s,'#7057bd80')
}
const dial=C(800,800),b=dial.getContext('2d');
b.translate(400,400);
disk(b,0,0,315,sun);
b.save();b.clip();
for(let j=-31;j<=31;j++)for(let i=-31;i<=31;i++){
 const x=i*11+5*(j&1),y=j*11,s=5*ease(-x*.37+y,31,320);
 if(s>.1)disk(b,x,y,s,ochre)
}
disk(b,105,-32,286,ink);
b.clip();
ellipse(b,116,-39,278,278,'#ffd78997',1.8);
ellipse(b,127,-46,267,267,'#efd39057',1);
b.restore();
ellipse(b,0,0,316,316,ash,3.1);
ellipse(b,0,0,325,325,sun,1.8);
ellipse(b,0,0,362,362,sun,1.6);
function chart(g,k,p){
 const a=ease(k,0,24),z=1+.48*(1-a);
 g.save();g.translate(572-145*(1-a),333-144*(1-a));g.scale(z,z);
 g.drawImage(dial,-400,-400,800,800);
 g.rotate(-.69*(1-a)+p/24);
 for(let i=0;i<192;i++){
   g.rotate(tau/192);
   line(g,0,332,0,i%8?341:357,i%8?ash:sun,i%8?1.4:3.5);
   if(i%8===0)disk(g,0,362,3.2,paper)
 }
 g.restore();
}
export function backdrop(g,k,phase,{graphics=true}={}){
 g.fillStyle=blue;g.fillRect(0,0,W,H);
 g.drawImage(halftone,0,0,W,H);
 const fly=1-ease(k,1,20);
 for(let i=0;i<126;i++){
   const x=rand(i)*W,y=rand(i+32)*H+115*fly;
   const r=1.1+.7*sin(phase+i);
   if(i%13===1)star(g,x,y,4*r,paper,sun);
   else disk(g,x,y,r,i%3?lavender:paper);
 }
 chart(g,k,phase);
 for(let i=0;i<3;i++){
   const x=638,y=346+179*fly,w=853+52*i,h=265+37*i,a=[-.478,-.435,.328][i]+.019*sin(phase+i);
   ellipse(g,x,y,w,h,i===1?sun:'#faedfff2',i===1?1.8:1,a);
   for(let j=0;j<8;j++){
     const t=(tau*j+phase)/8-i*.2,u=w*cos(t),v=h*sin(t);
     if(i===1)star(g,x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,11,paper,sun,a);
     else disk(g,x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v,3,ash)
   }
 }
 riser(g,k,phase);if(graphics)header(g,k,phase)
}
export function caption(g,k,p){label(g,k,p)}
