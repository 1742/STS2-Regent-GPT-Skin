// Joint positions are in shoulder space. The wrist leads, then the four
// outer digits spread. The web and its markings share the moving joints.
const mix=(a,b,k)=>a+(b-a)*k;
const lerp=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
const add=([x,y],dx,dy)=>[x+dx,y+dy];
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function star(g,x,y,r){
 g.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d=i%2?r*.22:r;
  g.lineTo(x+Math.cos(a)*d*.72,y+Math.sin(a)*d);
 }
 g.closePath();g.fill();
}
// The membrane and falling dust sample the same four quadratic curves.
function rim(near,fan,settle){
 const base=[12,90];
 const ends=[[564,5],[454,106],[321,172],[174,205]].map(([a,b],i)=>
  add(lerp([125-i*18,128+i*14],[a,b],fan),0,settle*(27+i*4)+(near?0:13)*fan));
 const edge=i=>add(lerp(ends[i],ends[i+1]??base,.49),-10*fan,-(115-i*9)*fan-12);
 return {base,ends,edge,point(i,u){
  const m=edge(i);
  return lerp(lerp(ends[i],m,u),lerp(m,ends[i+1]??base,u),u)
 }};
}
wing.rim=rim;
export function wing(g,x,y,side,arm,fan,settle,alpha,light,sky=null,pose=null){
 if(alpha<=0)return;
 const near=side<0;
 g.save();g.translate(x,y);g.scale(near?-1:.91,near?1:.94);
 g.globalAlpha=alpha*(near?1:.85);
 const root=[0,12],{base,ends,edge}=pose??rim(near,fan,settle);
 const elbow=pose?.elbow??lerp([49,38],[138,-74],arm);
 const wrist=pose?.wrist??add(lerp([76,-69],[281,-246],arm),0,settle*13+(near?0:-9)*arm);
 const tip=pose?.tip??add(wrist,20+15*fan,-47-12*fan);
 const bend=pose?.bend??[[466,-170],[410,-85],[322,-42],[220,-8]].map(([a,b],i)=>
  lerp(add(wrist,33-i*13,65+i*9),[a,b+settle*16],fan));
 const ridge=add(wrist,42*fan,-6*fan);
 const fill=(color,draw)=>{g.beginPath();draw();g.closePath();g.fillStyle=color;g.fill()};
 function web(){
  g.beginPath();g.moveTo(...root);g.lineTo(...elbow);g.quadraticCurveTo(...add(wrist,-36,7),...wrist);
  g.quadraticCurveTo(...ridge,...bend[0]);g.quadraticCurveTo(...(pose?.outer??add(bend[0],49*fan,56)),...ends[0]);
  for(let i=0;i<4;i++)g.quadraticCurveTo(...edge(i),...(ends[i+1]??base));
  g.closePath();
 }
 g.save();web();g.clip();
 const grad=g.createLinearGradient(...wrist,...ends[2]);
 grad.addColorStop(0,'#b79ccddd');grad.addColorStop(.29,'#75628edb');
 grad.addColorStop(.71,'#443750d2');grad.addColorStop(1,'#987cadb9');
 g.fillStyle=grad;g.fillRect(-20,-400,660,pose?860:730);
 for(let i=0;i<4;i++){
  const end=ends[i],next=ends[i+1]??base;
  fill('#221e3e55',()=>{g.moveTo(...wrist);g.lineTo(...bend[i]);g.lineTo(...end);
   g.lineTo(...lerp(end,next,.5));g.quadraticCurveTo(...lerp(bend[i],next,.31),...wrist)});
  fill('#dfc4f528',()=>{g.moveTo(...wrist);g.lineTo(...lerp(end,next,.67));g.lineTo(...lerp(end,next,.81))});
 }
 const joints={wrist,ends,base,bend,tip,near,lerp,star};
 if(sky)sky.web(g,joints);
 else {
 // Sparse fixed stars and one small constellation per wing.
 g.save();g.globalAlpha*=ease(fan*1.3);
 for(let i=0;i<115;i++){
  const u=((i*73+17)%127)/127,v=((i*31+7)%113)/113;
  const p=lerp(wrist,lerp(base,ends[0],u),v*1.5);
  g.fillStyle=i%4?'#e4d8fb99':'#ffdc9bcc';
  g.beginPath();g.arc(...p,.45+(i%7)*.15,0,Math.PI*2);g.fill();
 }
 const chart=near?[[.30,.62],[.46,.46],[.56,.65],[.72,.58],[.82,.74]]:[[.27,.49],[.41,.68],[.62,.54],[.67,.36],[.81,.63]];
 const points=chart.map(([u,v])=>lerp(wrist,lerp(base,ends[0],u),v));
 g.strokeStyle='#eed2a680';g.lineWidth=1.1;g.beginPath();for(const p of points)g.lineTo(...p);g.stroke();
 g.fillStyle='#ffe7ad';points.forEach((p,i)=>star(g,...p,i===2?8:3.4));
 g.restore();
 }
 g.restore();
 web();g.strokeStyle='#be9fcf';g.lineWidth=1.6;g.stroke();
 // Tapered spars with cel-shaded bevels, swept claws and a hooked carpal spur.
 function spar(a,b,c,w,bright){
  const len=Math.hypot(c[0]-a[0],c[1]-a[1])||1;
  const n=(p,s)=>add(p,-(c[1]-a[1])*s/len,(c[0]-a[0])*s/len);
  for(const [lo,hi,col] of [[-1,1,'#493852'],[-.93,.68,bright?'#b19abd':'#917ca5'],[-.94,-.30,bright?'#efe5f3':'#d5bedd']]){
   const bow=bright?-.58*w:0;
   fill(col,()=>{g.moveTo(...n(a,lo*w));g.quadraticCurveTo(...n(lerp(a,b,.51),bow+lo*w*.82),...n(b,lo*w*.64));g.quadraticCurveTo(...n(lerp(b,c,.47),-w*.52),...c);
    g.quadraticCurveTo(...n(lerp(b,c,.47),-w*.29),...n(b,hi*w*.64));g.quadraticCurveTo(...n(lerp(a,b,.51),bow+hi*w*.82),...n(a,hi*w))});
  }
 }
 for(let i=3;i>0;i--)spar(wrist,bend[i],ends[i],10-i,false);
 spar(wrist,bend[0],ends[0],18,true);
 spar(root,elbow,add(wrist,5,-7),18,true);
 if(pose){
  // The thumb turns inward independently of the forearm on a closing beat.
  spar(add(elbow,-7,4),lerp(elbow,wrist,.64),wrist,14,true);
  spar(add(wrist,0,6),add(lerp(wrist,tip,.43),5,-6),tip,13,true);
 }else{
  spar(add(elbow,-7,4),lerp(elbow,wrist,.64),tip,14,true);
  spar(add(wrist,-6,6),add(wrist,21,-24),tip,12,true);
 }
 const gem=add(wrist,1,3);
 g.fillStyle='#473449';star(g,...gem,13);
 g.fillStyle=light>.4?'#fff6cd':'#f1c983';star(g,...gem,8);
 if(sky)sky.lights(g,joints);
 g.restore();
}
