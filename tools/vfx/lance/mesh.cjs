// Orthographic software renderer. Coordinates are in the 370 x 92 reference frame.
// The mesh turns about X. Positive Z faces the viewer. Only the star is a billboard.
const {PI:P,cos:C,sin:S}=Math,T=2*P,cl=x=>Math.max(0,Math.min(1,x));
const rgb=h=>parseInt(h,16),ink=rgb('30132e');
const gold=['803f37','b56439','e89343','ffc453','ffdf89','fff1c9','fff8de'].map(rgb);
const plum=['30102f','42143e','602253','82366d','a55391','bf79ab'].map(rgb);
const mesh=[];
function quad(a,b,c,d,mat){const U=b.map((v,i)=>v-a[i]),V=d.map((v,i)=>v-c[i]),W=c.map((v,i)=>v-a[i]);
 const [x,y,z]=U.map((v,i)=>v-V[i]);
 mat.push([y*W[2]-z*W[1],z*W[0]-x*W[2],x*W[1]-y*W[0]]);
 mesh.push([a,b,c,mat],[a,c,d,mat])}
function sweep(n,m,point,material){
 let prev;
 for(let i=0;i<=n;i++){
  const row=Array.from({length:m+1},(_,j)=>point(i/n,j,m));
  if(i)for(let j=0;j<m;j++)quad(prev[j],row[j],row[j+1],prev[j+1],material(j,(i-.5)/n));
  prev=row
 }
}
const radius=x=>39*Math.max(0,(366-x)/338)**.88;
const polar=(x,a,r)=>[x,-r*C(a),r*S(a)];
// Faceted violet spindle and tapered gold point.
sweep(96,9,(u,j,m)=>{
 const x=20+346*u;
 return polar(x,T*j/m+.16+u*.37,radius(x)*.61*Math.min(1,u*13))
},(j,u)=>[u>.852?2:1,j]);
// A continuous raised winding with a bevel, a broad enamel face and an undercut.
const profile=[[-1,.58],[-.92,.82],[-.53,1.02],[.33,1.065],[.77,.94],[1,.69],[.98,.56],[-1,.58]];
sweep(260,7,(u,j)=>{
 const a=T*(5.34*u-.34),x=36+74*a/T-5*C(a);
 const [offset,h]=profile[j],w=19*Math.max(0,(366-x)/338)**.48*cl((x-6)/22);
 const X=Math.max(34,Math.min(366,x+w*offset));
 return polar(X,a,radius(X)*h*cl((X-29)/14)*cl((354-x)/38))
},(j,u)=>[3,j]);
// Two solid crescent horns. Their elliptical cross sections taper to points.
for(const side of [-1,1])sweep(56,12,(u,j,m)=>{
 const v=1-u,a=T*j/m;
 const x=42*v*v*v+3*43*v*v*u+3*13*v*u*u+4*u**3;
 const y=side*.87*(3*55*v*v*u+3*47*v*u*u+22*u**3);
 const dx=3*v*v-180*v*u-27*u*u,dy=side*(165*v*v-48*v*u-75*u*u);
 const norm=Math.hypot(dx,dy),w=11*(1-u**2)**1.15;
 return [x+dy/norm*w*C(a),y-dx/norm*w*C(a),w*1.12*S(a)+side*3*u]
},j=>[4,j]);
// Recessed violet socket behind the camera-facing star.
sweep(24,24,(u,j,m)=>polar(29+13*C(P*u),T*j/m,17*S(P*u)),()=>[5,0]);
function render(make,angle,scale=4){
 const W=370*scale,H=92*scale,N=W*H,canvas=make(W,H),g=canvas.getContext('2d');
 const depth=new Float32Array(N).fill(-1e5),color=new Int32Array(N),part=new Int8Array(N);
 const c=C(angle),s=S(angle);
 const rotate=([x,y,z])=>[x*scale,(46+y*c-z*s)*scale,y*s+z*c];
 for(const [A,B,D,[id,j,normal]] of mesh){
  const [x,y,z]=rotate(A),[bx,by,bz]=rotate(B),[dx,dy,dz]=rotate(D);
  const a=bx-x,b=by-y,d=dx-x,e=dy-y,f=bz-z,h=dz-z,det=a*e-b*d;
  if(Math.abs(det)<1e-7)continue;
  const zx=(f*e-h*b)/det,zy=(a*h-d*f)/det;
  const [nx,oy,oz]=normal,ny=oy*c-oz*s,nz=oy*s+oz*c;
  const L=Math.sign(nz)*(-.31*nx-.77*ny+.56*nz)/(Math.hypot(nx,ny,nz)||1);
  let col=gold[L<-.46?0:L<-.13?1:L<.13?2:L<.4?3:L<.56?4:L<.84?5:6];
  if(id===5)col=plum[0];
  if(id===1)col=plum[L<-.3?0:L<.1?1:L<.4?2:L<.65?3:L<.85?4:5];
  if(id===3){
   if(j===0||j>=5)col=gold[1];
   if(j===1)col=gold[L<-.3?1:3];
   if(j===2)col=gold[L<-.42?1:L<-.12?3:5];
   if(j===4)col=gold[L>.13?2:1];
   if(j===3)col=L<-.22?gold[2]:rgb('d6a0b6');
  }
  const x0=Math.max(0,Math.floor(Math.min(x,bx,dx))),x1=Math.min(W-1,Math.ceil(Math.max(x,bx,dx)));
  const y0=Math.max(0,Math.floor(Math.min(y,by,dy))),y1=Math.min(H-1,Math.ceil(Math.max(y,by,dy)));
  for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){
   const U=X+.5-x,V=Y+.5-y,p=(U*e-V*d)/det,q=(V*a-U*b)/det;
   if(p< -1e-7||q< -1e-7||p+q>1.0000001)continue;
   const i=Y*W+X,Z=z+p*f+q*h;
   if(Z>depth[i]){depth[i]=Z;color[i]=col;part[i]=id}
  }
 }
 const im=g.createImageData(W,H),data=im.data,k=Math.round(scale*1.12);
 const near=[k,-k,W*k,-W*k];
 for(let i=0;i<N;i++){
  let col=color[i];
  for(const off of near){
   const n=i+off;
   if(part[n]&&(!part[i]||part[n]!==part[i]&&depth[n]>depth[i]+2.8)){col=ink;break}
  }
  if(!col)continue;
  data[4*i]=col>>16;data[4*i+1]=(col>>8)&255;data[4*i+2]=col&255;data[4*i+3]=255
 }
 g.putImageData(im,0,0);g.scale(scale,scale);g.translate(28,44);
 g.beginPath();g.moveTo(0,-17);g.quadraticCurveTo(1,-1,10,0);g.quadraticCurveTo(1,1,0,17);g.quadraticCurveTo(-1,1,-10,0);g.quadraticCurveTo(-1,-1,0,-17);
 g.strokeStyle='#401738';g.lineWidth=1.3;g.stroke();g.fillStyle='#fff3cf';g.fill();
 return canvas
}
module.exports=render;
