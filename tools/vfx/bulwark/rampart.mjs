// A2. Define the blade edges in stage coordinates, back to front.
// Each pair is anchored to a tilted section of the same ground plane.
const {max,min,abs,pow,sin,PI}=Math;
const mix=(l,r,q)=>l+(r-l)*q,sat=x=>min(1,max(0,x));
const amber='#ff772f',white='#fff6cf',gold='#ffbc63';
export function rampart(g,t,tools){
 const {blade,path,stroke,shine,star,rock,ember,grad,light,R,ease,bell}=tools;
 const parts=[];
 function rank(xs,ys,hs,tilt,order,depth){
  for(let i=0;i<hs.length;i++){
   const x0=xs[i],x1=xs[i+1],y0=ys[i],y1=ys[i+1];
   const x=(x0+x1)*.5,y=(y0+y1)*.5;
   const d=order(i),h=hs[i];
   parts.push({x0,x1,y0,y1,x,y,w:abs(x1-x0),h,d,tilt,depth:depth(i),i:parts.length});
  }
 }
  // A2: the large end is nearest the hand. Drive the eruption away from it.
  rank([283,272,259,243,223,198,166,125,71],[41,44,48,53,59,67,77,90,107],
       [168,182,199,221,249,284,329,385],.182,i=>1-i/7,i=>i/7);
 const flicker=bell((t-.232)/.065);
 shine(123,-34,251,248,'#fb883c',light*.21);
 shine(113,90,215,23,amber,light*.44);
 // Front advancing edge of a low pressure wave on the floor.
 const wave=sat((t-.096)/.344);
 if(wave>0&&wave<1){
  const a=pow(1-wave,1.5),r=1-pow(1-wave,3);
  for(const s of [-1,1]){
   const pts=[];
   for(let j=0;j<51;j++){
    const th=(.08+.84*j/50)*PI;
    pts.push([101+211*r*Math.cos(th),86+s*24*r*sin(th)]);
   }
   stroke(pts,amber,3.3,a*.4);stroke(pts,white,.95,a*.89);
  }
 }
 // One row of triangular cut stones follows the local baseline of each blade.
 function foot(b,alpha,hit){
  const {w,x,y,x0,x1,y0,y1,i,depth}=b,dh=6+depth*9;
  const L=[x0,y0-2],T=[x+w*(R(i+501)-.5)*.27,y-dh],U=[x1,y1-2];
  const F=[x0,y0+dh*.53],M=[x,y+dh*.42],N=[x1,y1+dh*.53];
  path([L,T,U,N,F],'#211e36',alpha);
  path([L,T,M],'#514877',alpha);
  path([M,T,U],'#756181',alpha);
  path([T,[x+w*.14,y-dh*.75],U],'#b17770',alpha);
  path([L,M,F],'#322c51',alpha);
  path([L,T,[x,y-dh*.72]],gold,alpha*.93);
  stroke([L,T,U],white,1.15,alpha*(.34+.56*hit));
  for(let j=0;j<4;j++){
   const q=R(i*64+61+j),z=R(82+i*74+j);
   rock(mix(x0,x1,q),mix(y0,y1,q)+z*6-2,5+w*(.16+.33*z),3+dh*.59*R(145+i*4+j),z-.5,alpha,z)
  }
 }
 for(const b of parts){
  const {x,y,x0,x1,y0,y1,w,h,i,depth,d,tilt}=b;
  const start=.011+d*.108,rise=.123+.043*depth;
  const u=sat((t-start)/rise),lock=start+rise;
  const retreat=.474+.153*(1-d),sink=ease(t,retreat,retreat+.228);
  const a=ease(u,0,.21)*(1-sink);
  const glow=ease(t,start,lock)*ease(t,retreat+.195,retreat-.08);
  const hit=bell((t-lock-.014)/.042);
  const front=(.44+depth*.56);
  if(t<start)continue;
  if(a>.001){
   // Long rigid blades emerge through the floor, overshoot, then settle.
   const settle=t<lock?0:sin((t-lock)*57)*Math.exp(-20*(t-lock))*7;
   const z=h*(1-pow(1-u,2.1))*(1-sink)-settle;
   const shift=h-z;
   const ground=u=>y0+(u-x0)*(y1-y0)/(x1-x0);
   const reach=142;
   g.save();g.beginPath();g.moveTo(x-80,-340);g.lineTo(x+reach,-340);
   g.lineTo(x+reach,ground(x+reach));g.lineTo(x-80,ground(x-80));g.closePath();g.clip();
   g.translate(x-shift*tilt,y+shift);
   g.transform(1,0,-tilt,1,0,0);
   const v=w+1.55,H=h+15;
   g.translate(0,15);
   const seam=(.25+.73*glow+.49*hit)*front;
   {
   // Vertical hot core between adjacent blades; a dark bevel on the far side.
   blade(v,H,i%6,a,seam,.086+.07*depth);
   const edge=1;
   const X=edge*v/2;
   if(depth<.9){
    const filter=grad(0,-H,0,0,'#514789','#26204b','#17152f');
    path([[-v/2,0],[-v/2,-H*.86],[.1*v,-H],[v/2,-H*.90],[v/2,0]],filter,a*(1-depth)*.57);
   }
   const px=X-edge*w*.06;
   path([[X,-H*.87],[px,-H*.69],[X-edge*w*.13,-H*.18],[X,-4]],'#783f5d',.56*a);
   const shineY=H*(.19+.64*ease(t,lock-.03,lock+.214));
   const alpha=seam*a;
   stroke([[X,-H*.84],[X,-.05*H]],amber,3.4,alpha*.85);
   stroke([[X,-H*.82],[X,-.02*H]],white,1.25,alpha*.96);
   path([[X,-H*.82],[X-edge*2,-H*.38],[X,-H*.24],[X+edge*1.33,-H*.55]],white,alpha*.88);
   shine(X,-H*.46,10+9*depth,H*.55,amber,.52*alpha);
   shine(X,-shineY,6+3*depth,H*.25,gold,.62*alpha);
   shine(X,-15,11,H*.335,amber,alpha*.81);
   if(w>24)star(X,-shineY,16,5,.81*alpha);
   }
   g.restore();
  }
  const base=ease(t,start,start+.077)*ease(t,retreat+.299,retreat+.026);
  foot(b,base,hit);
  shine(x,y-3,w*1.36,21,amber,base*(.29+.64*hit)*front);
  shine(x,y-5,w*.99,4.3,white,base*hit*.78);
 }
 // Rock fragments follow a ballistic path. The warm sparks outlive the shock.
 for(const {x,y,w,d,i,depth,h,tilt} of parts){
  const start=.011+d*.108,a=t-start;
  if(a<=0)continue;
  for(let j=0;j<13;j++){
   const id=i*137+j+38,r=R(id),s=R(id+301),z=R(id+761),dir=j%2?1:-1;
   const u=a-.044*s;
   if(j<5){
    const q=sat(u/(.12+.21*z+.11*depth));
    if(q>0&&q<1){
     const px=x+dir*(12+46*r)*q;
     const py=y-4*q*(1-q)*(9+52*s)*(.54+.52*depth);
     rock(px,py,(4+14*z)*(.47+.72*depth),4+6*r,q*(dir*3.9)+z,sin(PI*q)**.63,s);
    }
   }else ember(x,y-4,dir*(10+74*r),-22-125*z,.43+1.08*s,u-.086,.36+.265*r,z);
   if(j<6){
    const q=sat((a-.34-.19*z)/(.25+.19*s));
    if(q<=0||q>=1)continue;
    const X=x+h*tilt*r+(s-.5)*(w+28*q),Y=y-36-.63*h*r-53*q;
    const f=sin(PI*q);
    shine(X,Y,6,8,amber,f*.48);
    path([[X-1.7*f,Y],[X+f,Y-6*f],[X+f,Y+1]],white,f*.84)
   }
  }
 }
 shine(168,91,164,8,gold,.31*flicker);
}
