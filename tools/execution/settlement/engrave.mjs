// Fixed ink and metallic plates. Card art and the foil's highlights are live.
import {createRequire} from 'node:module';
import fs from 'node:fs';
const {createCanvas}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/character/execution/settlement/v001';
fs.mkdirSync(out,{recursive:true});
const ivory='#fff9e9',indigo='#211940',gold='#d59c48',lav='#7462ac',tau=2*Math.PI;
const c=createCanvas(720,1000),g=c.getContext('2d');
const save=name=>fs.writeFileSync(out+'/'+name+'.png',c.toBuffer('image/png'));
function shape(fill,stroke,w){
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function poly(pts,fill,s,w=1){
 g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();shape(fill,s,w)
}
function arc(x,y,r,f,s,w=1,ry=r,angle=0){
 g.beginPath();g.ellipse(x,y,r,ry,angle,0,tau);shape(f,s,w)
}
function rule(x,y,u,v,s,w=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);shape(null,s,w)
}
function star(x,y,r,f,s,rot=0){
 const points=Array.from({length:8},(_,i)=>{
  const t=i*tau/8+rot,d=i%2?r*.235:r;
  return [x+Math.cos(t)*d,y+Math.sin(t)*d]
 });
 poly(points,f,s,1.4)
}
function box(x,y,r,b,bevel,fill,s,w){
 const d=bevel;
 poly([[x+d,y],[r-d,y],[r,y+d],[r,b-d],[r-d,b],[x+d,b],[x,b-d],[x,y+d]],fill,s,w)
}
function type(label,y,size,color,face='Georgia'){
 g.font='bold '+size+'px '+face;g.fillStyle=color;g.textAlign='center';g.fillText(label,360,y)
}
function plate(metal){
 g.clearRect(0,0,720,1000);
 const paper=metal?'#000':ivory,ink=metal?'#101010':indigo,brass=metal?'#fff':gold,sub=metal?'#969696':lav;
 g.fillStyle=paper;g.fillRect(0,0,720,1000);
 box(8,8,712,992,24,null,brass,9);
 box(18,18,702,982,17,null,ink,3);
 box(25,25,695,975,14,null,brass,2);
 for(const x of [33,687]){
  for(const y of [33,967])star(x,y,16,brass);
  rule(x,52,x,944,brass,1.7);
 }
 rule(55,60,665,60,brass,2);
 for(const x of [81,639])star(x,60,16,ink,brass);
 poly([[179,58],[201,31],[519,31],[541,58],[519,84],[201,84]],ink,brass,3);
 type('A S T R A           R E G E N T',66,21,paper);
 star(348,58,12,brass);
 box(39,92,681,575,28,ink,brass,5);
 box(46,99,674,568,24,null,paper,2);
 g.save();box(50,103,670,564,22);g.clip();g.clearRect(0,0,720,1000);g.restore();
 for(const x of [60,660])for(const y of [113,554])star(x,y,15,brass);
 // Eight inclined orbits over a fine wave engraving.
 g.save();box(42,584,678,930,22);g.clip();
 for(let j=0;j<38;j++){
  g.beginPath();
  for(let x=36;x<686;x+=2){
   const y=751+60*Math.sin((x-360)*.015+j*.057)+(j-19)*4.1;
   g.lineTo(x,y);
  }
  g.globalAlpha=.41;shape(null,j%4?sub:brass,1.4);
 }
 g.restore();
 box(42,584,678,930,22,null,brass,2.2);
 for(let i=0;i<8;i++)arc(360,751,308-i*22,null,i%3?brass:sub,2,44+i*9,Math.sin(i*2.6)*.4);
 for(const x of [83,637]){
  for(const y of [625,886])star(x,y,19,brass);
  star(x,751,37,ink,brass);star(x,751,13,paper);
 }
 arc(360,751,147,paper,brass,3);
 arc(360,751,135,null,ink,2);
 for(let i=0;i<120;i++){
  const a=i*tau/120,d=i%5?128:118;
  rule(360+d*Math.cos(a),751+d*Math.sin(a),360+135*Math.cos(a),751+135*Math.sin(a),brass,i%5?2:4)
 }
 arc(360,751,108,brass,ink,2);
 arc(372,746,101,ink,paper,2);
 star(360,751,95,brass,null,tau/8);star(360,751,137,paper,brass);
 star(360,751,73,brass);arc(360,751,10,ink);
 for(let i=-3;i<=3;i++){
  const x=360+55*i;arc(x,951,12,i?ink:brass);
  if(i)arc(x+i*3,951,11,paper);else star(x,951,9,paper)
 }
 rule(67,951,158,951,brass,2);rule(562,951,653,951,brass,2);
 save(metal?'foil':'frame')
}
plate(false);plate(true);
