// From repository root: node tools/execution/astra/fl2va-v006.mjs [output.mp4]
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {closeup,readFrames,frame,encode,light,spark} from './fl2va-closeup.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const W=1280,H=720,canvas=C(W,H),g=canvas.getContext('2d');
const dir='assets/execution/astra/v015/entry/v006';
const [game,slate,basalt]=await Promise.all(['assets/execution/astra/v015/scene/battle.png','assets/execution/astra/v015/scene/ruins.png','assets/execution/astra/v015/entry/v005/basalt.png'].map(p=>loadImage(p)));
let battlefield=game;
export function useBattlefield(source){battlefield=source??game}
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const {cos,sin,PI}=Math;
const rand=n=>{const x=sin(n*42.239+.287)*4786.92;return x-Math.floor(x)};
const ease=(f,a,b)=>smooth((f-a)/(b-a));

// Voronoi cells on a perspective ground grid. Break each common edge in
// exactly the same places from either direction so the initial cracks meet.
function cell(s,seeds){
 const [sx,sy]=s;
 let polygon=[[-90,-60],[1370,-60],[1370,780],[-90,780]];
 for(const [x,y] of seeds){
   const dx=x-sx,dy=(y-sy)*2.65;
   if(!dx&&!dy)continue;
   const side=([u,v])=>(u-(x+sx)*.5)*dx+(v-(y+sy)*.5)*dy;
   const out=[];
   polygon.forEach((a,i)=>{
     const b=polygon[(i+1)%polygon.length],p=side(a),q=side(b);
     if(p<=0)out.push(a);
     if((p>0)!==(q>0))out.push([mix(a[0],b[0],p/(p-q)),mix(a[1],b[1],p/(p-q))]);
   });
   polygon=out;
 }
 return polygon.flatMap((a,i)=>{
   const b=polygon[(i+1)%polygon.length],dx=b[0]-a[0],dy=b[1]-a[1];
   const seed=Math.round(a[0]+b[0]+a[1]+b[1]);
   if(dx*dx+dy*dy<1880)return [a];
   const forward=dx>0;
   const pts=[a];
   const bends=[.24+.14*rand(seed+1),.44+.09*rand(seed+2),.65+.12*rand(seed+3)];
   const offset=(rand(seed)-.5)*.22;
   const notch=rand(seed+527)<.38;
   for(let n=0;n<3;n++){
     const m=forward?n:2-n;
     const u=forward?bends[m]:1-bends[m];
     const k=(forward?1:-1)*(m===1?offset*(notch ? .32 : .72)-.027:offset*(.42+.6*rand(seed+m+56))+(notch ? .052 : .012));
     pts.push([a[0]+dx*u-dy*k,a[1]+dy*u+dx*k]);
   }
   return pts;
 });
}
function outline(ps){
 g.beginPath();for(const [x,y] of ps)g.lineTo(x,y);g.closePath();
}
function fill(ps,color){
 outline(ps);g.fillStyle=color;g.fill();
}
const seeds=[];
for(const [y,n,jitter] of [[47,7,80],[189,8,83],[316,10,49],[390,12,28],[457,10,41],[534,9,37],[619,7,55],[725,6,67]]){
 for(let i=0;i<n;i++){
   const j=seeds.length;
   seeds.push([(i+.13+.72*rand(j+38))*W/n,y+(rand(2*j)-.5)*jitter]);
 }
}
const slabs=seeds.map((s,j)=>{
 const [x,y]=s,ps=cell(s,seeds);
 const near=clamp((y-367)/360);
 const foot=(x>164&&x<434&&y>244&&y<525)||(y>410&&Math.abs(x-320)<110);
 const start=foot?0:1.1+Math.abs(x-336)/204+rand(j+37)*2.7+near;
 return {j,x,y,ps,start,near,foot};
}).sort((a,b)=>a.y-b.y);
// Hide HUD and enemies with the underlying movie before the stone moves.
const ground=C(W,H);
ground.getContext('2d').drawImage(slate,0,0,W,H);
function lift(f,{j,x,y,ps,start,near,foot}){
 const a=f-start,r=rand(43+j),l=rand(99+j);
 const solid=y>389&&!foot;
 const t=clamp((a-1)/(10+7*l));
 const fade=foot?1-ease(a,0,3):solid?1-ease(t,.44,1):
   x>645&&y>245?1-ease(f,1,6):1-ease(a,0,5+2*r);
 if(fade<=0)return;
 const push=solid?t**1.32:0;
 const sign=x<320?-1:1;
 const u=x+sign*(116+185*l+near*167)*push,v=y-(95+r*417+143*near)*push;
 const z=1-.38*ease(t,0,.67)+.22*near*push;
 const roll=(r-.5)*1.4*push,tilt=(.95+l*.56)*push;
 const w=z*cos(roll),h=z*sin(roll),k=cos(tilt);
 const top=ps.map(([px,py])=>[u+w*(px-x)-h*k*(py-y),v+h*(px-x)+w*k*(py-y)]);
 g.save();g.globalAlpha=fade;
 const change=solid?Math.max(ease(a,-1,3),y>514?ease(f,0,4):x>695?ease(f,2,6):0):0;
 if(solid&&push>0){
   const thickness=(43+near*89)*sin(tilt*1.58)*z;
   const bottom=top.map(([px,py],i)=>[px-sin(roll)*thickness+(u-px)*(.07+.11*rand(i+j))*t,py+cos(roll)*thickness*(.74+.44*rand(i+5))]);
   fill(bottom,'#171328');
   top.forEach((p,i)=>{
     const m=(i+1)%top.length,q=top[m];
     if((p[0]-q[0])*w+(p[1]-q[1])*h<0)return;
     fill([p,q,bottom[m],bottom[i]],['#251e3d','#211e32','#342949','#181630'][(i+j)%4]);
     g.save();
     outline([p,q,bottom[m],bottom[i]]);g.clip();
     g.transform(p[0]-q[0],p[1]-q[1],bottom[m][0]-q[0],bottom[m][1]-q[1],q[0],q[1]);
     g.globalAlpha*=.76;
     g.drawImage(basalt,rand(j+i)*700,0,730,680,-.3,0,1.65,1.7);
     g.restore();
     fill([bottom[i],bottom[m],q],'#9762c52e');
   });
 }
 g.save();outline(top);g.clip();g.transform(w,h,-h*k,w*k,u,v);
 if(change<1)g.drawImage(battlefield,-x,-y);
 if(change){
   g.globalAlpha=fade*change;g.drawImage(ground,-x,-y);
   g.fillStyle='rgba(48,32,91,'+(.1+.19*t)+')';g.fillRect(-x,-y,W,H);
 }
 g.restore();
 if(solid){
   outline(top);g.globalAlpha=fade*ease(a,-2,1)*(.58-.53*t);
   if(t<.35){
     g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.42*(1-ease(t,.04,.35));
     g.strokeStyle='#9060ea';g.lineWidth=8;g.stroke();g.restore();
   }
   g.strokeStyle=t>.18?'#ad9cdb':'#ffdea4';g.lineWidth=t>.16?1:.85+r*.95;g.stroke();
 }
 g.restore();
}


function fracture(f){
 if(f<=0){g.drawImage(battlefield,0,0);return}
 if(f>26)return;
 // Fissures cast a cool light up through the widening gaps.
 const a=ease(f,0,6)*(1-ease(f,6,17));
 if(a){
   light(g,480,535,572,.32,.52*a,'#9263ef');
   light(g,1013,480,506,.42,.42*a,'#996bf7');
 }
 for(const slab of slabs)lift(f,slab);
 // Specks and smaller loose stones follow the large slabs.
 for(let i=1;i<163;i++){
   const px=rand(i*2)*W,py=432+rand(i+33)*288;
   const t=clamp((f-2-Math.abs(px-315)/185-3*rand(i))/(9+10*rand(7*i)));
   if(!t||t>=1)continue;
   const x=px+(px>314?1:-1)*t**2*(66+150*rand(i+99)),y=py-(152+345*rand(i*67))*t**1.45;
   const s=rand(i*97),r=s>.8?6+s*11:1+3*s;
   if(x>205&&x<405&&y<490)continue;
   g.save();g.globalAlpha=Math.sin(t*PI)*.87;
   if(s>.8){
     g.translate(x,y);g.rotate(i+t*3.6);g.scale(r,.66*r);
     fill([[-1,0],[0,-.72],[.88,-.6],[1,.19],[-.35,.82]],'#1c172e');
     fill([[-1,0],[0,-.72],[.88,-.6],[.2,-.1]],'#6b5576');
     fill([[1,.19],[-.35,.82],[.2,-.1]],'#423760');
   }else{
     if(i%5===0)light(g,x,y,r*10,.82,.59);
     spark(g,x,y,r,i+t*4);
   }
   g.restore();
 }
}


// The movie is rolling underneath the very first fracture. Skip a two-frame
// occlusion on the dive, then shorten the almost motionless hold at the shoes.
const dive=readFrames('dive',56,dir);
const source=[...Array.from({length:26},(_,i)=>i),
              ...Array.from({length:16},(_,i)=>i+28),45,48,52];
const join=source.length; // F45, the shared shoe drawing, is rise F0.
export {canvas,fracture};
export function drawEntry(f,spin){
 if(f<join){
   frame(g,dive,source[f]);
   fracture(f);
 }
 closeup(g,f-join,spin);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await encode(process.argv[2]??dir+'/joined.mp4',canvas,join+77,drawEntry);
}
