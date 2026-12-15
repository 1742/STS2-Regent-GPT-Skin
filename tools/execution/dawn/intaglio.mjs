// Master dies for the Lord edition. Art is sampled at runtime, here it is a transparent cutout.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const {createCanvas}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const folder=process.argv[2];
const strike=process.argv.includes('--strike');
if(!folder||fs.existsSync(folder))throw Error("Pass a fresh output directory");
fs.mkdirSync(folder,{recursive:true});
const tau=Math.PI*2;
for(const foil of [false,true]){
 const c=createCanvas(1440,2000);
 const g=c.getContext('2d');
 g.scale(2,2);
 const [black,blue,fog,burnished,brass,chalk,pearl]=foil?
 ['#080808','#151515','#525252','#dadada','#ffffff','#666666','#202020']:
 ['#130e28','#251947','#665391','#ce853d','#ffd780','#fff3ce','#fff7e9'];
 const metal=g.createLinearGradient(0,0,720,520);
 for(const [p,v] of [[0,brass],[.146,burnished],[.28,brass],[.47,chalk],[.54,brass],[.762,burnished],[1,brass]])metal.addColorStop(p,v);
 function paint(fill,edge,width){
   if(fill){g.fillStyle=fill;g.fill();}
   if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
 }
 function poly(vertices,fill=null,edge=null,w=1){
   g.beginPath();vertices.forEach(([x,y])=>g.lineTo(x,y));g.closePath();paint(fill,edge,w)
 }
 function line(x1,y1,x2,y2,ink,w=1){
   g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);paint(null,ink,w);
 }
 function box(l,t,r,b,d,fill=null,edge=null,w=1){
   poly([[l,t+d],[l+d,t],[r-d,t],[r,t+d],[r,b-d],[r-d,b],[l+d,b],[l,b-d]],fill,edge,w);
 }
 function star(x,y,a,b,ink,r=.143,outline=null,w=1){
   poly([[x-a,y],[x-a*r,y-b*r],[x,y-b],[x+a*r,y-b*r],[x+a,y],[x+a*r,y+b*r],[x,y+b],[x-a*r,y+b*r]],ink,outline,w)
 }
 function arc(x,y,r,f,s,w=1,ry=r,angle=0,lo=0,hi=tau){
   g.beginPath();g.ellipse(x,y,r,ry,angle,lo,hi);paint(f,s,w);
 }
 function halves(fn){for(const side of [1,-1]){g.save();g.translate(360,0);g.scale(side,1);fn(side);g.restore()}}
 function title(txt,x,y,size,kern){
    g.font='bold '+size+'px Georgia';g.textBaseline='middle';g.textAlign='center';g.fillStyle=chalk;
    const n=txt.length;
    for(let i=0;i<n;i++)g.fillText(txt[i],x+(i+.5-.5*n)*kern,y);
 }
 g.fillStyle=black;g.fillRect(0,0,720,1000);
 box(5,5,715,995,28,null,metal,8);
 box(14,14,706,986,23,null,blue,4);
 box(18,18,702,982,21,null,metal,2);
 box(32,32,688,968,17,null,burnished,1.7);
 halves(()=>{
    for(const j of [0,1]){
        g.save();
        g.translate(324,j?965:35);if(j)g.scale(1,-1);
        poly([[0,69],[0,0],[-62,0],[-20,13]],black,brass,2.4);
        star(-7,7,18,18,brass);
        g.restore();
    }
    for(let j=0;j<15;j++){const y=128+j*53;poly([[333,y],[338,y+19],[333,y+38],[328,y+19]],j%3?brass:fog)}
    line(55,58,290,58,brass,2.3);
    star(273,58,16,14,brass);
 });
 box(169,31,551,84,24,blue,metal,3);
 title('LORD',282,60,25,26);title('REGENT',438,60,24,23.5);
 star(344,59,16,23,brass);
 box(38,91,682,577,26,black,metal,5);
 box(44,97,676,571,23,null,pearl,1.7);
 g.save();box(48,101,672,567,24);g.clip();g.clearRect(0,0,720,576);g.restore();
 for(const x of [62,658])for(const y of [115,553])star(x,y,12,17,metal,.162,black,1.8);
 box(40,586,680,959,24,blue,metal,2.8);
 g.save();box(42,588,678,957,22);g.clip();
 // The smaller gate is a reflection in the surface, it does not touch the sill.
 const paper=g.createLinearGradient(0,582,0,957);
 paper.addColorStop(0,black);paper.addColorStop(.64,blue);paper.addColorStop(1,fog);
 g.fillStyle=paper;g.fillRect(39,584,642,377);
 for(let j=0;j<5;j++)arc(360,799,154+j*27,null,j===0?brass:fog,j===0?3:1.2);
 arc(360,799,145,black,burnished,2.1);
 for(let j=0;j<108;j++){
    const theta=tau*j/108;
    const d=j%3?132:125;
    line(360+d*Math.cos(theta),799+d*Math.sin(theta),360+142*Math.cos(theta),799+142*Math.sin(theta),metal,j%3?1.27:3.);
 }
 arc(360,799,116,blue,brass,1.8);
 for(let j=0;j<126;j++){
   const a=j*tau/126,dir=i=>[Math.cos(a)*i+360,Math.sin(a)*i+799];
   const adj=(i,d)=>[Math.cos(a+d)*i+360,Math.sin(a+d)*i+799];
   poly([dir(38),adj(119,-.013),dir(j%7===0?242:(j%3===0?196:110)),adj(119,.013)],j%3?burnished:brass);
 }
 for(let i=0;i<9;i++)arc(360,797,116-i*4.4,null,i%3===0?brass:burnished,1.5,36+i*3,(i-4)*.318);
 arc(360,799,62,metal,brass,3);
 arc(360,799,56,null,black,1.5);
 // Vertical aperture and the gold guard, with the two unmistakable diagonal breaks.
 poly([[360,940],[342,758],[335,705],[360,693],[385,705],[378,758]],chalk,black,4);
 star(360,694,83,31,black,.158,brass,4);
 star(360,694,59,18,brass);
 star(360,723,25,19,black,.15);
 for(const [y,w] of [[770,14],[827,10]])line(360-w,y+6,360+w,y-6,black,5);
 poly([[360,620],[367,631],[365,682],[355,682],[353,631]],metal,black,2.4);
 star(360,629,15,18,brass,.192,black,2.1);
 halves(()=>{
    for(let j=0;j<3;j++){
       const x=233+j*36;
       line(x,588,x,971,j===0?brass:burnished,1.5);
       star(x,648+j*32,18,25,j===1?chalk:metal,.17,black,1.6);
    }
    for(let i=0;i<5;i++){
      const x=106+i*47,h=762+23*Math.sin(.7*i)-33*i;
      poly([[x-19,912],[x-16,h],[x-6,h-12],[x,h-45],[x+7,h-12],[x+16,h],[x+20,912]],black,metal,2.1);
      line(x,h-28,x,914,burnished,1.3);
      for(let k=0;k<4;k++)line(x-8,h+7+k*13,x-8,h+11+k*13,brass,2.7);
    }
    for(let i=0;i<4;i++){
       const x=102+i*63;
       arc(x,912,28,null,brass,3.,72,0,Math.PI,2*Math.PI);
    }
    for(let i=0;i<6;i++){
       let x=14+i*53;
       poly([[x,912],[x+57,834+6*i],[x+124,806+6*i],[x+168,810+6*i],[x+221,766+6*i],[x+248,786+6*i],[x+316,730+6*i],[x+337,895]],i%2?blue:black,metal,1.9);
    }
    star(171,705,21,33,brass);
    star(128,669,8,10,chalk);
    star(196,640,9,14,metal);
 });
 for(let j=0;j<17;j++){
   g.beginPath();for(let x=39;x<681;x+=2){
       let y=844+j*6.3+21*Math.sin((x+j*4)*.019+j*.031);
       if(x<41)g.moveTo(x,y);else g.lineTo(x,y);
   }g.lineTo(681,959);g.lineTo(39,959);g.closePath();paint(black,j%4?fog:brass,1.9);
 }
 if(strike){
   // Let the pommel float in a quiet patch of sky. The rays stop just short of the guard.
   arc(360,673,87,black,null,0,38);
   arc(360,673,80,null,burnished,2,31);
   poly([[342,627],[360,602],[378,627],[373,659],[347,659]],black);
   poly([[360,612],[371,626],[366,632],[367,675],[353,675],[354,632],[349,626]],metal,black,2.7);
   star(360,623,14,19,pearl,.212,black,2.6);
   for(let j=0;j<3;j++)line(355,638+8*j,365,644+8*j,black,2.2);
   poly([[360,895],[351,839],[342,751],[338,735],[333,720],[341,691],[360,680],
         [379,691],[387,720],[382,735],[378,751],[369,839]],metal,black,5.7);
   poly([[360,881],[360,689],[377,705],[383,720],[375,750]],pearl);
   star(360,676,101,32,black,.189,black,12);
   star(360,676,101,30,metal,.153,brass,2);
   star(360,676,78,23,blue,.164);
   star(360,676,35,12,pearl,.22);
   star(360,716,19,31,black,.198);
   for(const [y,w] of [[765,17],[820,12]])line(360-w,y+8,360+w,y-8,black,6.5);
 }
 for(let j=0;j<4;j++)arc(360,897,37+j*17,null,j%2?brass:burnished,2.7,9+j*3);
 star(360,891,64,64,chalk,.098,black,1.5);
 star(360,891,36,34,burnished);
 line(53,938,301,938,metal,1.8);line(419,938,667,938,metal,1.8);
 g.restore();
 const label=foil?'leaf':'die';
 fs.writeFileSync(path.join(folder,label+'.png'),c.toBuffer('image/png'));
}
