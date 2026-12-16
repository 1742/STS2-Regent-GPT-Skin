// B from the three-column concept. Split the suspended stone along its existing seams.
// The same sampled layers drive the browser and deterministic movie renderer.
function brokenStone(image,make,longHaft=false){
 const w=590,h=770,src=make(w,h),c=src.getContext('2d');
 c.drawImage(image,-586,-80);
 const data=c.getImageData(0,0,w,h).data;
 const parts=Array.from({length:6},()=>{
  const canvas=make(w,h),ctx=canvas.getContext('2d');
  return {canvas,ctx,p:ctx.createImageData(w,h)}
 });
 function boundary(y,points){
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],[x,v]=points[j];
   if(y<=v)return a+(x-a)*(y-b)/(v-b)
  }
  return points.at(-1)[0]
 }
 for(let j=0;j<h;j++){
  const y=j+80,left=boundary(y,[[915,0],[875,146],[821,213],[751,305],[610,395]]);
  const right=boundary(y,[[1110,0],[1042,210],[1024,275],[980,320],[946,401],[922,466]]);
  for(let i=0;i<w;i++){
   const x=i+586,k=4*(j*w+i),red=data[k],green=data[k+1],blue=data[k+2];
   const alpha=Math.max(0,Math.min(1,(11+red-green)/17));
   if(!alpha||x<589||y>478&&x>860)continue;
   const n=y<315&&x<left?0:x>right&&y>170?2:1;
   const a=parts[n].p.data;
   a[k]=red;a[k+1]=green;a[k+2]=blue;a[k+3]=255*alpha;
   if(red>115&&red>blue+14){
    const b=parts[n+3].p.data;b[k]=255;b[k+1]=247;b[k+2]=185;b[k+3]=255*alpha
   }
  }
 }
 const layers=parts.map(({canvas,ctx,p})=>{ctx.putImageData(p,0,0);return canvas});
 if(longHaft){
  // Extend only the straight middle of the painted haft. Keep both the
  // socket and the pointed pommel intact, with the original head anchor.
  const top=362,bottom=631,dx=-94,dy=188,stretch=make(w-dx,h+dy),s=stretch.getContext('2d');
  const src=layers[1];
  s.drawImage(src,0,0,w,top,-dx,0,w,top);
  s.save();s.translate(-dx,top);
  s.transform(1,0,dx/(bottom-top),1+dy/(bottom-top),0,0);
  s.drawImage(src,0,top,w,bottom-top,0,0,w,bottom-top);s.restore();
  s.drawImage(src,0,bottom,w,h-bottom,0,bottom+dy,w,h-bottom);
  layers[1]=stretch;layers.haftOffset=dx
 }
 return layers
}
function starSunder({g,bg,poses,light,S,C,PI,r,out,smooth,rand,at,poly,line,glow,ring},parts,motion=null,exportLayers=false){
 const swing=motion?.({S,C,r,out,smooth,rand,at,poly,glow}),size=swing?.scale??1;
 const hit=swing?.hit??450,gold='#ffc454',warm='#ffe18b',white='#fffde0',amber='#d07e24';
 const mix=(a,b,k)=>a+(b-a)*k;
 function mote(x,y,k,c=warm){poly([[x-k,y],[x,y-k*1.65],[x+k,y],[x,y+k*1.65]],c)}
 function rock(x,y,k,a,f){
  at(x,y,a,f,()=>{
   g.scale(k,k);
   poly([[-1,-.24],[-.44,-.92],[.64,-.68],[1,.1],[.18,.85],[-.75,.51]],'#352737');
   poly([[-1,-.24],[-.44,-.92],[.64,-.68],[.09,-.12]],'#806074');
   poly([[1,.1],[.18,.85],[.09,-.12]],'#533a48');
   line([[-1,-.24],[-.75,.51],[.18,.85]],gold,.13)
  })
 }
 // Slow ascent, suspended turn, then an accelerating arc. Register the lowest
 // outer corner of the rotated front slab at the selected enemy's feet.
 function pose(t,X,Y){
  if(swing)return swing.pose(t,X,Y);
  const lift=out(r(t,31,252)),wind=smooth(r(t,160,317)),p=r(t,307,hit)**1.83,q=1-p;
  const x0=mix(211,409+(X-814)*.24,lift)+30*wind,y0=mix(321,184,lift)-10*wind;
  const x=q**3*x0+3*q*q*p*(x0+146)+3*q*p*p*(X-69)+p**3*(X-37);
  const y=q**3*y0+3*q*q*p*88+3*q*p*p*120+p**3*(Y-114);
  return [x,y,-.34-.24*wind+1.81*p,.38+.1*lift]
 }
 function trail(t,X,Y){
  if(swing)return swing.trail(t,X,Y);
  if(t<310||t>hit+280)return;
  const u=t-hit,e=Math.min(hit,t),a=307+140*out(r(u,24,285));
  if(e<=a)return;
  function ribbon(d,w,col,alpha){
   const l=[],h=[];
   for(let i=0;i<=48;i++){
    const z=i/48,b=mix(a,e,z),[x,y,A,k]=pose(b,X,Y);
    const nx=C(A-1.19),ny=S(A-1.19),m=d+46;
    const cx=x+k*212*C(A),cy=y+k*212*S(A);
    for(const [arr,v] of [[l,m-w*z],[h,m+w*z]])arr.push([cx+nx*v,cy+ny*v])
   }
   at(0,0,0,alpha*(1-r(u,24,264)),()=>poly(l.concat(h.reverse()),col))
  }
  ribbon(0,51,amber,.31);ribbon(0,27,gold,.79);ribbon(0,11,white,.98);
  for(let i=0;i<17;i++)ribbon((rand(i)-.5)*116,1+rand(i+36)*2,i%2?warm:white,.72)
 }
 function hammerBody(t,x,y,a,k){
  const u=t-hit,open=1-out(r(t,28,235)),breakup=smooth(r(u,143,493));
  const f=out(r(t,18,115))*(1-smooth(r(u,217,505)));
  const power=r(t,41,hit-120)*(1-r(u,90,417));
  glow(x,y,191,153,'#ffb72d',.44*power);
  at(x,y,a,f,()=>{
   g.scale(k,k);
   for(const n of [1,0,2]){
    const s=n-1,d=open*108+breakup*155;
    at(s*d,-breakup*(n===1?88:159)+s*d*.27,s*(open*.16+breakup*.35),1,()=>{
     g.drawImage(parts[n],-329+(n===1?(parts.haftOffset??0):0),-215);
     at(0,0,0,power,()=>{
      g.shadowColor='#ffbd32';g.shadowBlur=13;
      g.drawImage(parts[n+3],-329,-215);g.drawImage(parts[n+3],-329,-215)
     })
    })
   }
   for(let i=0;i<5;i++){
    const x=i<2?-75:85,y=i<2?-105+i*36:9+(i-2)*31;
    glow(x,y,58,57,'#ffc236',power*.49)
   }
  });
  for(let i=0;i<17;i++){
   const b=rand(i+42)*PI*2+a,D=size*(109+rand(i)*39+open*72)+breakup*129;
   rock(x+C(b)*D,y+S(b)*D*.75-breakup*116,2+rand(i+93)*8,b+t*.002,f)
  }
 }
 function dust(t,X,Y){
  for(let i=0;i<166;i++){
   const born=48+rand(i+101)*(hit-51),v=t-born,z=r(v,0,225+rand(i)*313);
   if(v<0||z>=1)continue;
   const [x,y,a]=pose(born,X,Y),b=rand(i+55)*6.28,D=size*(28+rand(i+34)*117);
   const px=x+C(b)*D+z*(rand(i+11)-.5)*76,py=y+S(b)*D*.74-z*54;
   at(px,py,a,(1-z)*r(v,0,34),()=>{
    const k=swing ? .45+rand(i+79)**2*2.6:1+rand(i+79)*3;
    if(i%4===0)glow(0,0,k*5,k*5,'#ffb934',.85);
    if(swing)poly([[-k,0],[0,-k*(.3+rand(i))],[k,0],[0,k*.7]],i%2?white:gold);
    else mote(0,0,k,i%2?white:gold)
   })
  }
 }
 // Each fissure lights from the centre outward. Store its bends so the
 // vertical flares and airborne debris emerge from the same ground pattern.
 const cracks=Array.from({length:30},(_,i)=>{
  const b=(i+rand(i)*.73)*2*PI/30,D=218+rand(i+55)*205;
  return Array.from({length:11},(_,j)=>{
   const d=D*j/10,k=j?(rand(200+i*19+j)-.5)*(16+j*6):0;
   return [C(b)*d-S(b)*k,(S(b)*d+C(b)*k)*.205]
  })
 });
 function ground(u){
  if(u<0||u>1170)return;
  const flash=1-r(u,40,166),burst=out(r(u,47,207))*(1-r(u,218,627)),R=out(r(u,42,359));
  glow(0,0,202,105,'#ffba32',flash*.97);
  glow(0,0,112,51,white,flash);
  glow(0,0,476,128,'#ffbb28',burst*.82);
  if(R>0)at(0,0,0,(1-r(u,146,405))*.78,()=>{
   for(let j=0;j<12;j++)ring(0,0,417*R,86*R,j*.524,j*.524+.38,j%2?warm:white,1+rand(j)*3)
  });
  for(let i=0;i<cracks.length;i++){
   const pts=cracks[i],age=u-43-34*rand(i+90);
   for(let j=1;j<pts.length;j++){
    const v=age-11*j,z=r(v,0,21),f=z*(1-r(v,158,510+rand(i*17+j)*355));
    if(f<=0)continue;
    const [x,y]=pts[j-1],[a,b]=pts[j],end=[mix(x,a,z),mix(y,b,z)],w=(1-j/13)*(2+rand(i+j)*4);
    at(0,0,0,f,()=>{
     line([[x,y],end],amber,w*2.6);line([[x,y],end],warm,w);line([[x,y],end],white,w*.44);
     if(j%2)line([[x,y],[x+(a-x)*.42+12,y-7],[a+23,b-11]],gold,1.3)
    })
   }
  }
 }
 function eruption(u){
  if(u<0)return;
  const flash=1-r(u,35,123);
  at(0,0,0,flash,()=>{
   glow(0,-19,150,82,warm,.96);
   for(let i=0;i<45;i++){
    const b=(rand(i+77)-.5)*2.86,d=(19+rand(i+38)*90)*(.7+out(r(u,0,94))),w=2+rand(i+49)*11;
    at((rand(i)-.5)*59,0,b,1,()=>{
     poly([[-w,0],[-w*.5,-d*.47],[0,-d],[w*.31,-d*.29],[w,0]],i%4?white:warm);
     mote(0,-d-7,1+rand(i+65)*2,white)
    })
   }
   glow(0,-25,99,112,white,.8)
  });
  for(let i=0;i<68;i++){
   const j=1+i%9,[x,y]=cracks[i%30][j],v=u-36-j*11-rand(i+5)*68;
   const z=r(v,0,236+rand(i+22)*204),h=(38+rand(i+35)**3*197)*(1.24-j*.054)*out(r(z,0,.33));
   if(v<0||z>=1)continue;
   const w=2+rand(i+72)*11,f=1-r(z,.26,1);
   at(x,y,0,f,()=>{
    glow(0,-h*.32,w*3.7,h*.85,'#ffc73e',.64);
    poly([[-w,0],[-w*.36,-h*.8],[0,-h],[w*.53,-h*.29],[w,0]],'#ffe292ad');
    poly([[-w*.42,0],[0,-h*.83],[w*.26,0]],white);
    line([[w+2,-h*.22],[w+2,-h*.92]],warm,1);
    glow(0,0,w*3,13,white,.8)
   })
  }
  for(let i=0;i<350;i++){
   const j=i%4?i%10:0,[x,y]=cracks[i%30][j],v=u-(i%4?47+j*12:0)-rand(i+70)*94;
   const z=r(v,0,336+rand(i+62)*697);
   if(v<0||z>=1)continue;
   const dx=(x*.43+(rand(i+44)-.5)*166),h=22+rand(i+95)**2*220;
   const px=x+dx*out(z),py=y-4*h*z*(1-z),f=1-r(z,.45,1);
   if(i%9===0){rock(px,py,3+rand(i+12)*14,i+z*5,f);continue}
   at(px,py,0,f,()=>{
    const k=1+rand(i+3)*2.4;
    if(i%3===0)glow(0,0,15,15,'#ffb628',.75);
    mote(0,0,k,i%2?warm:white);
    if(i%5===0)line([[0,0],[-dx*.04,h*.13*(1-2*z)]],gold,1.3)
   })
  }
 }
 // Keep the head rigid in game. Only the wake stretches with the target.
 if(exportLayers)return {
  body(t,X,Y){const [x,y,a,k]=pose(t,X,Y);hammerBody(t,x,y,a,k);return [x,y]},
  wake(t,X,Y){trail(t,X,Y);dust(t,X,Y)},
  impact(u,X,Y){at(X,Y,0,1,()=>{ground(u);eruption(u)})}
 };
 return function draw(t,far=false,shake=true){
  const X=far?1023:814,Y=far?452:433,u=t-hit,[x,y,a,k]=pose(t,X,Y);
  const night=out(r(t,10,205))*(1-r(u,136,840)),flare=out(r(u,54,161))*(1-r(u,213,528));
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  if(shake)light.camera(g,bg,270+u);
  g.fillStyle='rgba(19,12,33,'+.36*night+')';g.fillRect(-14,39,1308,523);
  glow(X,Y-40,531,361,'#ffca45',flare*.34);
  at(X,Y,0,1,()=>ground(u));
  trail(t,X,Y);hammerBody(t,x,y,a,k);dust(t,X,Y);
  const h=t-68*r(u,0,68)-(swing?176*r(t,170,410):0),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,x,y,t<hit?Math.min(269,Math.max(0,t)):270+u*.68,1.08);
  at(X,Y,0,1,()=>eruption(u));
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports={brokenStone,starSunder};
