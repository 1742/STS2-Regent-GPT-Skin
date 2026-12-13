import {createRequire} from 'node:module';
const {createCanvas:C}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const tau=2*Math.PI;
function star(g,x,y,r,color){
 g.beginPath();for(let i=0;i<8;i++){const a=i*tau/8,s=i%2?.29:1;g.lineTo(x+Math.cos(a)*s*r*.78,y+Math.sin(a)*s*r)}
 g.closePath();g.fillStyle=color;g.fill();
}
export function orb(t,count,primary=count,breakup=0,alignment=null,turn=0,expansion=1){
 const quiet=primary<count;
 // Expand orbital radii independently of the star, glow and metal thickness.
 const half=Math.max(36,Math.ceil(28*expansion+4));
 const c=C(8*half,8*half),g=c.getContext('2d');g.scale(4,4);g.translate(half,half);
 const u=t*tau/24,items=[];
 const glow=g.createRadialGradient(0,0,0,0,0,21);glow.addColorStop(0,'#ffdb8699');glow.addColorStop(1,'#ffcf6500');g.fillStyle=glow;g.fillRect(-22,-22,44,44);
 // The two basis vectors span a circular orbit. Its normal precesses;
 // an asymmetric gap and a bead show rotation about that normal.
 const rings=[
  [25,-.54+.63*Math.sin(2*u),1.19+.59*Math.sin(2*u+.2),2*u,'#ffdb89','#ab815e'],
  [20,.78+.73*Math.sin(2*u+2),1.12+.69*Math.sin(2*u+2.8),-3*u+2,'#fff1c6','#bb997c'],
  [15,1.52+.62*Math.sin(3*u+1),1.21+.61*Math.sin(3*u+4),4*u+4,'#e2ccff','#9479ae']
 ];
 // Insert intermediate radii so existing orbits retain their exact paths.
 for(const [i,r] of [22.5,17.5,13,23.75,18.75,16.25,21.25].entries()){
  const phase=(i+1)*2.399963,rate=2+i%3;
  rings.push([r,phase+.46*Math.sin(rate*u+phase),1.08+.56*Math.cos(rate*u-phase),
   (i%2?1:-1)*(2+i%4)*u+phase,i%3===1?'#e2ccff':'#ffdf9e',i%3===1?'#9479ae':'#ab815e']);
 }
 for(const [index,ring] of rings.slice(0,count).entries()){
  let [r,a,b,spin,lit,dim]=ring;
  // One complete turn per orbit rejoins the live idle phase on release.
  if(turn>0&&turn<1){
   const v=Math.max(0,Math.min(1,(turn-index*.015)/.895));
   const swing=Math.sin(Math.PI*v),dir=index%2?-1:1;
   spin+=dir*tau*v;
   a+=dir*.72*swing;b+=.42*Math.sin(tau*v+index)*swing;
   r*=1+.12*swing;
  }
  // Shield pose. Keep the same eight orbits, gaps and beads through the turn.
  // Fixed angle branches avoid a half-turn jump as the idle phase advances.
  const lock=alignment?.[index]??0;
  if(lock){
   const order=[0,3,6,2,5,7,1,4][index];
   r+=(25-2.48*order-r)*lock;
   a+=(([-.5,.5,.5,.5,1.5,2.5,3.5,3.5][index]*Math.PI)-a)*lock;
   b+=(Math.acos(.52)-b)*lock;
  }
  r*=expansion;
  const fine=index>=primary;
  const loss=Math.min(1,Math.max(0,breakup*2.5-(count-1-index)*.21));
  if(loss>=1)continue;
  function point(q){
   const x=r*Math.cos(q+spin),y=r*Math.sin(q+spin);
   return [x*Math.cos(a)-y*Math.cos(b)*Math.sin(a),x*Math.sin(a)+y*Math.cos(b)*Math.cos(a),y*Math.sin(b)];
  }
  for(let j=0;j<144;j++){
   if(fine&&((j+index*11)%72)>39+32*lock)continue;
   if(j<5*(1-lock)||j>143-5*(1-lock)||Math.abs(j-72)<3*(1-lock))continue;
   if(loss>0&&((j*37+index*17)%149)/149<loss)continue;
   const p=point(j*tau/144),q=point((j+1)*tau/144),z=(p[2]+q[2])/2;
   items.push([z,()=>{g.lineCap='round';g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.strokeStyle=fine?(z>0?'#c3a277':'#79677b'):(z>0?lit:dim);g.lineWidth=(fine ? .84 : (z>0?1.48:1.12))*(1-.23*lock);g.stroke()}]);
  }
  if(fine||loss>.65)continue;
  const [x,y,z]=point(0);items.push([z,()=>{g.beginPath();g.arc(x,y,2.55,0,tau);g.fillStyle='#5a4250';g.fill();g.beginPath();g.arc(x,y,1.95,0,tau);g.fillStyle=lit;g.fill()}]);
 }
 const core=1-.44*(alignment?.[0]??0);
 items.push([quiet?30:0,()=>{star(g,0,0,13*core,'#8c5939');star(g,0,0,12*core,'#ffd071');star(g,0,0,8.8*core,'#fffcec')}]);
 for(const [,paint] of items.sort((a,b)=>a[0]-b[0]))paint();
 return c;
}
