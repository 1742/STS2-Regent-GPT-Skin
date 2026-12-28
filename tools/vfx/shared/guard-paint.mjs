// Shared flat facets and four-point stars in 720p stage coordinates.
const ink='#322539',shade='#63516c',violet='#a38caf',rose='#e4bfc5',cream='#ffe6bd',
 white='#fffaf0',ice='#8deaff',gold='#ffc65b',lilac='#c3aff4';
const {sin,max,min}=Math;
const R=n=>{const x=sin(173.541*n+23.64)*47253.87;return x-Math.floor(x)};
const ramp=(t,a,b)=>min(1,max(0,(t-a)/(b-a))),out=x=>1-(1-x)**3;
function brush(g){
 function at(x,y,angle,v,fn){
  if(v<.001)return;
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=min(v,1);fn();g.restore()
 }
 function poly(c,pts,v=1,w=0){
  const before=g.globalAlpha;
  g.globalAlpha*=v;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();
  g.fillStyle=c;g.fill();
  if(w){g.strokeStyle=ink;g.lineWidth=w;g.lineJoin='round';g.stroke()}
  g.globalAlpha=before
 }
 function glow(x,y,w,h,c,f){
  at(x,y,0,f,()=>{g.scale(w,h);
   const d=g.createRadialGradient(0,0,0,0,0,1);
   d.addColorStop(0,c);d.addColorStop(.28,c+'66');d.addColorStop(1,c+'00');
   g.fillStyle=d;g.fillRect(-1,-1,2,2)})
 }
 function point(x,y,s,angle,v){
  at(x,y,angle,v,()=>{
   glow(0,0,s*1.9,s*1.6,cream,.52);
   const p=[[1.26,0],[.22,.18],[0,.85],[-.16,.2],[-.98,0],[-.18,-.17],[0,-.85],[.2,-.19]];
   const scale=f=>p.map(([x,y])=>[s*f*x,s*f*y]);
   poly(white,scale(1.12));poly(ink,scale(1.04));
   const q=scale(.89);
   for(let i=0;i<8;i++)poly([rose,cream,white,violet,gold,white,cream,white][i],[[0,0],q[i],q[(i+1)%8]]);
   poly(white,scale(.52))
  })
 }
 return {at,poly,glow,point}
}

export {ink,shade,violet,rose,cream,white,ice,gold,lilac,R,ramp,out,brush};
