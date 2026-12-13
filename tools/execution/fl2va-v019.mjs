// From the project root: node tools/execution/fl2va-v019.mjs [fresh-directory]
import {light} from './fl2va-closeup.mjs';
import {renderEnding} from './fl2va-ending.mjs';
import {createCanvas,W,H,g,PI,cos,sin,tau,ease,rand,xy,poly,line,oval,star,clear} from './fl2va-impact.mjs';
const cream='#fff1bf',honey='#ebb455',lavender='#bfa8ff',indigo='#211747';
const tone=createCanvas(W,H),tc=tone.getContext('2d');
tc.beginPath();tc.fillStyle='#9461cc';
for(let i=-48;i<48;i++)for(let j=-65;j<=65;j++){
 const x=12*j+6*i+640,y=12*i-6*j+360;
 const r=Math.max(0,4.8*(1-ease(Math.hypot(x-1250,y-776),75,499)));
 if(r<.5)continue;
 tc.moveTo(x+r,y);tc.arc(x,y,r,0,tau);
}
tc.fill();
function lunarScale(phase){
 g.save();g.translate(1510,4);g.rotate(.12);
 oval(0,0,374,374,'#c4a2ed70',1.4);
 oval(0,0,405,405,'#e6c68d70',1.4);
 for(let i=0;i<80;i++){
   const a=PI-i*.022;
   line([xy(a,387),xy(a,i%5?394:404)],i%5?'#a48aca70':cream,i%5?1.1:1.8);
 }
 g.restore();
 g.save();g.translate(1510,4);g.rotate(.12);
 for(let i=0;i<=7;i++){
   const a=PI-.17*i;
   const [x,y]=xy(a,374);
   g.save();g.translate(x,y);g.rotate(-.12+.1*sin(phase));
   oval(0,0,15,15,indigo);
   oval(0,0,10,10,cream,1.3);
   oval(0,0,8,8,honey);
   if(i!==4){g.clip();oval((i-4)*3.5,0,8.3,8.3,indigo)}
   g.restore()
 }
 g.restore()
}
function printSky(k,phase){
 const settle=ease(k,0,22);
 const bg=g.createLinearGradient(80,0,911,842);
 bg.addColorStop(0,'#150e36');bg.addColorStop(.46,'#372362');
 bg.addColorStop(.81,'#1e1746');bg.addColorStop(1,'#504296');
 clear(bg);
 g.save();g.translate(0,70*(1-settle));
 poly([[0,596],[1280,300],[1280,554],[0,730]],'#201644');
 poly([[0,720],[1280,580],[1280,720]],'#110c32');
 poly([[843,720],[1280,510],[1280,539]],'#a386e42b');
 g.globalAlpha=.38;g.drawImage(tone,0,0);g.restore();
 for(let i=0;i<285;i++){
   const u=rand(i+533),v=rand(i+73);
   const x=u*W,y=v*H+(1-settle)*198*(.26+u);
   const a=(phase*(1+i%3)+i),r=1+.56*cos(a);
   if(i%16)oval(x,y,.52+r*.4,.52+r*.4,'#f1d9fa94');
   else star(x,y,2+r*2,3+r*3,i%3?cream:lavender)
 }
 // A solar plate comes to rest behind her hair. The outer scale
 // rotates by one major division per period, with no reset at the loop seam.
 g.save();g.translate(446-102*(1-settle),255-134*(1-settle));
 const r=303+119*(1-settle);
 const sunInk=g.createLinearGradient(-124,-r,102,r);
 sunInk.addColorStop(0,'#ffe7ad');sunInk.addColorStop(.52,'#ecb765');sunInk.addColorStop(1,'#ed9865');
 oval(0,0,r,r,sunInk);
 g.save();g.clip();
 for(let i=0;i<1060;i++){
   const a=rand(i)*tau,d=r*Math.sqrt(rand(i+32));
   oval(d*cos(a),d*sin(a),rand(i+48)*1.55,1,'#aa603326');
 }
 for(let j=0;j<5;j++)oval(102,-112,r+j*19,r+j*19,'#fff6d497',j?1.4:6);
 g.restore();
 oval(0,0,r+8,r+8,cream,2);oval(0,0,r+42,r+42,honey,1.35);
 g.rotate(phase/24-.74*(1-settle));
 for(let i=0;i<192;i++){
   const a=i*tau/192;
   line([xy(a,r+13),xy(a,r+(i%8?20:36))],cream,i%8?1.28:3);
   if(i%8===0){const [x,y]=xy(a,r+42);oval(x,y,3.25,3.25,cream)}
 }
 g.restore();
 // Concentric arcs with a moving point.
 for(let i=0;i<5;i++){
   const a=[-.29,-.31,.37,-.62,.18][i]+.021*sin(phase+i);
   const cx=522,cy=247+73*(1-settle),rx=924-i*37,ry=[274,286,465,333,563][i];
   oval(cx,cy,rx,ry,i===0?cream:i===3?honey:'#f6e1ff77',i===0?2.7:1.25,a);
   for(let j=0;j<6;j++){
     const u=(j*tau+phase)/6+i,d=rx*cos(u),h=ry*sin(u);
     const x=cx+d*cos(a)-h*sin(a),y=cy+d*sin(a)+h*cos(a);
     if(i===1)continue;
     light(g,x,y,40,1,.59);star(x,y,8,12,cream);
   }
 }
 g.save();g.translate(231*(1-ease(k,1,19)),0);lunarScale(phase);g.restore()
}

const eyes=[[0,536,341,194,111],[7,539,366,201,115],
   [11,536,355,158,104],[15,535,214,133,79],[19,554,153,108,66],[25,559,124,110,65]];
const hand=[[0,259,97,32],[5,258,92,31],[8,234,77,28],[11,220,66,27],
 [13,213,57,26],[15,218,48,24],[17,221,47,23],[19,233,48,22],
 [21,242,51,21],[23,247,55,21],[26,248,56,21],[38,248,56,21]];
const rest=[[0,248,56,21],[38,248,56,21]];
await renderEnding({dir:'assets/character/execution/fl2va/v019',eyes,hand,rest,background:printSky},process.argv[2]);
