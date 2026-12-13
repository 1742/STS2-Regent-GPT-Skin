// From repository root: node tools/execution/fl2va-v005.mjs [output.mp4]
import fs from 'node:fs';
import {closeup,encode} from './fl2va-closeup.mjs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {renderer} from '../rig/raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/execution/fl2va';
const base='assets/character/rig/v040/export/regent-study',read=ext=>fs.readFileSync(base+ext,'utf8');
const skeleton=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(read('.atlas')))).readSkeletonData(JSON.parse(read('.json'))));
const idle=skeleton.data.findAnimation('idle_loop'),bone=n=>skeleton.findBone(n);
const {raster}=await renderer(base,skeleton,C,loadImage,1,true,[1280,720,0,0]);
const W=1280,H=720,canvas=C(W,H),g=canvas.getContext('2d'),tau=Math.PI*2;
const dir=root+'/v005',sc='assets/character/execution/scene/v001/';
const [game,A,B,Csky]=await Promise.all(['assets/game/0.2.52/battle.png',sc+'ruins.png',sc+'collapse.png',sc+'starfall.png'].map(p=>loadImage(p)));
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
function glow(x,y,r,aspect,opacity,color='#ffbf69'){
 g.save();g.translate(x,y);g.scale(1,aspect);g.globalAlpha*=opacity;g.globalCompositeOperation='lighter';
 const a=g.createRadialGradient(0,0,0,0,0,r);
 a.addColorStop(0,color);a.addColorStop(.24,color+'65');a.addColorStop(1,color+'00');
 g.fillStyle=a;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function star(x,y,r,angle=0){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(.72*r,r);
 g.beginPath();g.moveTo(0,-1);for(let i=0;i<4;i++){g.quadraticCurveTo(.04,-.06,1,0);g.rotate(Math.PI/2)}
 g.closePath();g.fillStyle='#fff6ce';g.fill();g.restore();
}
function reveal(f){
 const t=clamp((f-6)/14),r=19+1150*t**1.61,angle=-.48+.24*t;
 if(t>=1)return;
 if(f<=6){g.drawImage(game,0,0);return}
 g.save();
 g.beginPath();g.rect(0,0,W,H);g.ellipse(352,329,r,.72*r,angle,0,tau);
 g.clip('evenodd');g.drawImage(game,0,0);g.fillStyle='rgba(17,8,52,'+(.47*smooth(t*2))+')';g.fillRect(0,0,W,H);g.restore();
 g.save();g.translate(352,329);g.rotate(angle);g.scale(1,.72);
 function rim(rad,width,col,a=0,b=tau){
  g.beginPath();g.arc(0,0,rad,a,b);g.lineWidth=width;g.strokeStyle=col;g.stroke();
 }
 rim(r+5,16,'#1b113d');rim(r+16,1,'#fff7cb');rim(r,4,'#ffdc87');rim(r-2,1.4,'#fffff1');
 for(let i=0;i<12;i++){
  const a=i*tau/12+t*.55;
  rim(r+9,3,i%3?'#a994ed':'#f7ce78',a+.018,a+.43);
  g.save();g.rotate(a);star(r+9,0,9+i%3*2);g.restore();
 }
 for(let i=0;i<120;i++){
  const a=i*tau/120-.38*t;
  rim(r+23,i%5?4:12,'#fbe1aa',a,a+1.8/r);
 }
 for(let i=0;i<4;i++){
  const a=t*1.9+tau*i/4;
  rim(.90*r,2,'#fff4c3',a,a+.78);
  glow(.9*r*Math.cos(a),.9*r*Math.sin(a),60,1,.55);
  star(.9*r*Math.cos(a),.9*r*Math.sin(a),16,a);
 }
 g.restore();
}


const basalt=await loadImage(dir+'/basalt.png');

const {cos,sin,atan2,hypot,PI}=Math;
const rand=n=>{const x=sin(n*42.239+.287)*4786.92;return x-Math.floor(x)};
const ease=(f,a,b)=>smooth((f-a)/(b-a));
function path(rows,f){
 let j=rows.findIndex(a=>a[0]>=f);
 if(j===-1)return rows.at(-1).slice(1);
 if(!j)return rows[0].slice(1);
 const a=rows[j-1],b=rows[j],v=clamp((f-a[0])/(b[0]-a[0]));
 return a.slice(1).map((x,i)=>mix(x,b[i+1],v));
}
// Time, radius, elevation, azimuth, roll, off-axis projection of the foot.
// The platform is y=0 and the standing height is about 2 world units.
const move=[
 [0,8.46,1.42,0,0,314,489],[19,8.46,1.42,0,0,314,489],
 [23,8.27,1.36,.022,.008,318,487],[27,7.66,1.10,.08,.024,334,473],
 [30,6.94,.72,.15,.04,356,447],[33,6.16,.13,.24,.04,381,404],
 [36,5.70,-.43,.31,.012,409,353],[39,5.25,-.78,.34,-.03,435,314],
 [41,4.91,-.84,.33,-.064,457,311],[43,4.45,-.77,.29,-.10,480,323],
 [45,3.8,-.6,.22,-.145,508,350],[47,2.96,-.39,.13,-.18,545,391],
 [48,2.42,-.28,.08,-.19,566,419],[49,1.87,-.15,.04,-.20,587,452],
 [50,1.35,.027,.02,-.21,609,496],[51,.88,.105,.01,-.215,634,548]
];
function camera(f){
 const [d,h,yaw,roll,cx,cy]=path(move,f),D=hypot(d,h);
 function P(x,y,z){
   const front=x*sin(yaw)+z*cos(yaw);
   const depth=D-(front*d+h*y)/D;
   const k=(850+480*ease(f,49,52))/Math.max(.07,depth);
   const u=(x*cos(yaw)-z*sin(yaw))*k,v=-(y*d-front*h)*k/D;
   return [cx+u*cos(roll)-v*sin(roll),cy+u*sin(roll)+v*cos(roll),k,depth];
 }
 return {P,h,d,roll,cx,cy};
}
function poly(points,col,outline=null,width=1){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 if(col){g.closePath();g.fillStyle=col;g.fill()}
 if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke()}
}
function sky(f,cam){
 const a=ease(f,18,27),b=ease(f,26,36);
 g.fillStyle='#0e0d20';g.fillRect(0,0,W,H);
 // Far painted backdrops are stationary. The edge of the fracture reveals B.
 if(b<1){
   g.drawImage(A,0,0,W,H);
   if(a>0){
     g.save();
     const edge=1450-1640*a,line=[];
     for(let j=0;j<19;j++)line.push([edge+115*sin(j*.46)+48*(rand(j)-.5),j*40]);
     g.beginPath();g.moveTo(W,0);for(const point of line)g.lineTo(...point);g.lineTo(W,H);g.closePath();g.clip();
     g.drawImage(B,0,0,W,H);g.restore();
     g.globalAlpha=.28*sin(a*PI);poly(line,null,'#bd9aff',2);g.globalAlpha=1;
   }
 }
 if(b>0){
   g.save();g.globalAlpha=b;
   g.drawImage(Csky,0,0,Csky.width,Csky.height*.56,0,0,W,H);g.restore();
   glow(740,820,790,.74,b*.32,'#8154f4');
   // Points at different distances. Close dust catches the rising light.
   for(let j=1;j<186;j++){
     const p=cam.P((rand(j*3)-.37)*23,(rand(j*3+1)-.6)*14+(f-32)*.008,-rand(j*3+2)*10-1);
     const r=Math.min(3,p[2]*.012);
     g.globalAlpha=b*(.18+.54*rand(j+5));star(p[0],p[1],r);g.globalAlpha=1;
   }
 }
}
function actor(f,{P}){
 const t=8+(f-8)/24,p=ease(f,19,45);
 skeleton.setToSetupPose();idle.apply(skeleton,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 for(const [name,v] of Object.entries({far_upper:10,far_elbow:-4,far_hand:-5,head:2,hair1:-9,hair2:-13,hair3:-8,tail1:-10,left_panel:-6,lock:-5}))bone(name).rotation+=p*v;
 skeleton.updateWorldTransform(S.Physics.update);
 const a=bone('orb_anchor'),[x,y,k]=P(a.worldX/740,(a.worldY+155)/740,0);
 const body=raster(false,(_,vs)=>{
   for(let j=0;j<vs.length;j+=2){
     const q=P(vs[j]/740,vs[j+1]/740,0);
     vs[j]=q[0];vs[j+1]=-q[1];
   }
 });
 g.drawImage(body,0,0);
 if(y>-k*.2)disc(x,y,k*.156,t);
}
function disc(x,y,r,t,turn=0){
 const d=r*72/25;
 g.drawImage(orb(t,8,2,0,null,turn),x-d/2,y-d/2,d,d);
}

// Texture each face in triangles. Clip to the silhouette at the actual rim.
function facet(a,b,c,u,w,lower){
 const h=basalt.height;
 g.save();g.beginPath();for(const p of [a,b,c])g.lineTo(p[0],p[1]);
 g.closePath();g.clip();
 const v=lower?-h:h;
 g.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(c[0]-a[0])/v,(c[1]-a[1])/v,a[0],a[1]);
 g.drawImage(basalt,-u,lower?-h:0);
 g.restore();
}

// Jagged, tapered basalt prisms. The camera can pass below the top face.
function rock(P,seed,point,rx,rz,height,rot,tilt,hero=false){
 const n=hero?26:7;
 function local(x,y,z){
   const v=y*cos(tilt)+x*sin(tilt),u=x*cos(tilt)-y*sin(tilt);
   return P(point[0]+u*cos(rot)-z*sin(rot),point[1]+v,point[2]+u*sin(rot)+z*cos(rot));
 }
 const rings=[[],[],[]];
 for(let i=0;i<n;i++){
   const a=tau*i/n,rad=.83+.17*rand(seed+i),x=cos(a)*rx*rad,z=sin(a)*rz*rad;
   rings[0].push(local(x,hero?-.003-.034*rand(i+91)**4:0,z));
   rings[1].push(local(x*(hero?.73+.38*rand(i+16):.97),-height*(.14+.38*rand(i+seed*4)),z*(hero?.8+.23*rand(i+9):1.04)));
   rings[2].push(local(x*.66,-height*(.86+.35*rand(i*5+seed)),z*.61));
 }
 if(rings.flat().some(p=>p[3]<.05))return;
 const [top,mid,base]=rings;
 const surfaces=[];
 for(let i=0;i<n;i++){
   const j=(i+1)%n,a=top[i],b=top[j],u=mid[i],v=mid[j],c=base[i],d=base[j];
   const light=rand(seed+i*3),k=Math.floor(light*4),color=['#19172b','#24213d','#302551','#201c35'][k];
   const depth=(a[3]+b[3])/2;
   surfaces.push([depth,()=>{
    poly(hero?[a,b,d,c]:[a,b,v,d,c,u],color,'#161325',.9);
    if(!hero)poly([a,v,u],['#302543','#3d2c58','#332957','#292442'][k]);
    if(!hero)poly([c,d,v],['#5e3988','#362467','#432c78','#372868'][k]);
    if(hero){
      const start=basalt.width*2*Math.min(i,n-i)/n;
      const span=basalt.width*2/n*(i<n/2?1:-1);
      facet(a,b,c,start,span,false);
      facet(d,c,b,start+span,-span,true);
      poly([a,b],null,'#b29ccb',1.65);
    }else poly([a,b],null,'#8166a6',.8);
   }]);
 }
 for(const [,paint] of surfaces.sort((a,b)=>b[0]-a[0]))paint();
 if(local(0,.1,0)[3]<local(0,0,0)[3]){
   poly(top,hero?'#453a53':'#453d58','#9176a7',1.3);
   const center=local(0,0,0);
   for(let j=0;j<n;j++){
     const a=top[j],b=top[(j+1)%n],v=[mix(a[0],center[0],.31),mix(a[1],center[1],.31)];
     poly([center,a,b],['#544761','#463c58','#3e334f','#332e45'][j%4]);
     poly([v,a,b],'#7b637c62');
   }
 }
}
function fragments(f,{P,d},near){
 const amount=ease(f,20,31)*(1-ease(f,44,51));
 if(!amount)return;
 g.save();g.globalAlpha=amount*.72;
 for(let j=0;j<44;j++){
   const z=(j<14?1:-1)*(.2+3.3*rand(j+2));
   if(near!==(z>0)||d-z<.75)continue;
   const sign=j%3===0?-1:1;
   const x=sign*(.84+rand(j*91+1)*5.3)+.28;
   const v=(f-21)/26,sz=.05+.22*rand(j*7+3)**2;
   const y=-.4-rand(j+12)*1.2+v*(.5+rand(j*23)*4);
   rock(P,37*j+17,[x,y,z],sz*1.4,sz,sz*1.6,.25*j+v,sign*(j+1.6*v));
 }
 g.restore();
}
function world(f){
 const cam=camera(f),{P,h,cx,cy}=cam,fade=ease(f,25,32);
 sky(f,cam);fragments(f,cam,false);
 if(h<0)actor(f,cam);
 if(fade){
   g.save();g.globalAlpha=fade;
   rock(P,70,[0,0,0],2.77,.79,2.95,0,0,true);
   g.restore();
 }
 if(h>=0){
   if(f>=50){
     const p=P(0,0,0);
     g.save();g.translate(cx,cy);g.rotate(cam.roll);g.scale(1,.055);
     g.fillStyle="#180e3090";g.beginPath();g.ellipse(0,0,p[2]*.34,p[2]*.27,0,0,tau);g.fill();g.restore();
   }
   g.save();g.translate(cx,cy);g.rotate(cam.roll);g.scale(1,.12);
   glow(0,0,cam.P(0,0,0)[2]*.9,1,.14,'#efa56f');g.restore();
   actor(f,cam);
 }
 // A star crosses the top edge and dives off it. Its return marks the cut.
 for(let j=0;j<3;j++){
   const pts=[],phase=(f-24)*.105+j*tau/3;
   for(let i=0;i<=60;i++){
     const a=phase-i*.033;
     const q=P((2.65+j*.12)*cos(a),.15+.48*sin(a+.6),(.88+j*.04)*sin(a));
     if(q[3]>.3)pts.push(q);
   }
   const opacity=ease(f,21,32)*(1-ease(f,43,50));
   if(pts.length&&opacity){
    g.save();g.globalAlpha=opacity;
    poly(pts,null,j===1?'#ceb1ff88':'#e5c489aa',1.4);
    const [x,y,k]=pts[0];glow(x,y,.18*k,1,.6);star(x,y,.058*k);
    g.restore();
   }
 }
 fragments(f,cam,true);
 if(h<0)glow(W*.54,H+30,810,.51,.44*ease(f,34,40),'#7739ce');
 reveal(f);
}

await encode(process.argv[2]??dir+'/joined.mp4',canvas,129,f=>{
 if(f<52)world(f);
 closeup(g,f-52);
});
