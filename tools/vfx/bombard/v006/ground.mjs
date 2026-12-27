// Bombardment v006. Only replace the floor and the spray callback.
// All positions are relative to the contact seam, in the held v021 clock.
export default function strata(ctx,crush){
 const {g,at,r,out,rand,mix,line,fill,glow}=ctx;
 const ink='#251b33',deep='#392940',shadow='#49344e',stone='#70536a',ash='#a58591';
 const red='#ba3b2b',orange='#ff702e',gold='#ffbd55',light='#fff0ae';
 const {sin,cos,PI}=Math;
 const art=crush(ctx,burst);
 function poly(p,c,w=2.6){
  fill(p,c);line([...p,p[0]],ink,w)
 }
 function bloom(x,y,w,h,c,f){
  at(x,y,0,f,()=>{g.scale(1,h/w);glow(w,c,1)})
 }
 function seam(p,w,heat){
  function taper(width,col){
   const edge=(side)=>p.map(([x,y],i)=>[x,y+side*width*(1-i/(p.length-1))*(i%2?.54:1)]);
   fill(edge(1).concat(edge(-1).reverse()),col)
  }
  taper(w+4,ink);
  at(0,0,0,heat,()=>{taper(w,orange);taper(w*.47,light)})
 }

 // Uneven shelves descending into a flattened, off-centre pit.
 function basin(u){
  const open=out((u+15)/128),heat=1-r(u,215,735);
  const rim=Array.from({length:36},(_,i)=>{
   const a=i*PI/18,d=.86+.25*rand(i+41);
   return [(cos(a)*184+18)*d,sin(a)*34*d]
  });
  at(0,0,0,1-r(u,600,890),()=>{
   g.scale(.42+.58*open,.21+.79*open);
   const shelf=(k,y)=>rim.map(([x,z])=>[x*k+12*(1-k),y+z*k]);
   const edge=shelf(1,0),inner=shelf(.7,9);
   fill(edge,ink);
   for(let i=0;i<36;i++){
    const j=(i+1)%36,a=edge[i],b=edge[j],m=inner[i],n=inner[j];
    fill([a,b,n,m],i<18?shadow:i%3===0?stone:deep);
    if(i%3!==0)line([mix(a,b,.1),mix(a,b,.9)],i<18?stone:ash,2);
    if(i>=18)at(0,0,0,heat,()=>fill([m,n,mix(b,n,.26),mix(a,m,.6)],i%3?red:orange))
   }
   fill(inner,ink);
   at(0,0,0,heat,()=>{
    fill(shelf(.64,9),red);fill(shelf(.52,10),orange);
    fill(shelf(.37,10),gold);fill(shelf(.21,10),light)
   });
   for(let i=0;i<10;i++){
    const side=i%2?1:-1,x=side*(132+rand(i)*132)*(side===1?1.17:.91),y=(i%5-2)*23;
    const k=.48+rand(i+81)*.16,dy=rand(i+36)*22-11;
    const p=[[x*.27,y*.35],[x*k,y*.61+dy],[x*(k-.04),y*.57+dy+10],
     [x*.73,y*.81-dy],[x*.88,y*.92+dy*.4],[x,y]];
    const lightLeft=1-r(u,131+i*29,407+i*24);
    seam(p,5+rand(i+9)*5,lightLeft);
    if(i%3!==0)seam([p[3],[x*.76,y*.75-dy-7],[x*.93,y-15]],3,lightLeft*.8)
   }
   at(0,0,0,heat,()=>{
    fill([[-90,12],[-41,4],[-35,11],[20,3],[71,4],[44,9],[90,10],[14,18],[29,11],[-45,16]],light);
    fill([[-71,17],[-39,13],[-55,18],[12,16],[-8,21]],red)
   })
  });
  bloom(15,-3,196,72,orange,heat*.76);
  // Low, broken pressure front. The leading edge travels farther to the right.
  for(const side of [-1,1])at(0,1,0,1-r(u,58,252),()=>{
   const reach=(side>0?342:233)*out((u+19)/236);
   g.scale(side*reach/300,1);
   fill([[0,-4],[130,-14],[228,-21],[296,-47],[268,-26],[186,-9],[131,-6],[229,-8],[150,0],[31,6]],gold);
   fill([[0,-2],[172,-12],[262,-27],[239,-16],[141,-4],[197,-5],[83,2]],light)
  })
 }

 // [outer hinge, floor depth, length, thickness, lift delay, peak tilt,
 //  fracture time, throw, flight time]. Back row, then foreground lip.
 const plates=[
  [-152,-5,78,24,36, .75,222, 47,227],
  [ 236,-9,127,33,91, .95,297,105,245],
  [ 165,-7,173,47,47,1.18,254,146,300],
  [  83,-3,156,35,12,1.43,218,167,319],
  [ -91, 1,94,29, 9,1.02,184, 76,244],
  [  53, 6,73,24,-8, .98,159,148,248],
  [ 109,10,98,33,24, .88,196,128,250],
  [ 187,12,85,24,65, .57,232,115,226],
  [-117,10,71,23,32, .55,194, 49,209],
  [ -54,16,49,17,-6, .61,152, 42,175],
  [  41,18,46,16,11, .45,178, 74,197]
 ];
 // Only the three long shelves on the far lip leave the ground whole.
 // [lift-off, time to apex, fracture, horizontal speed, angular speed] in ms.
 const throws={
  3:[ 82,243,347,.40,.0057],
  2:[118,286,405,.56,.0086],
  1:[163,239,448,.79,.0053]
 };
 // Each plate has two interlocking halves sharing an irregular fracture.
 // The exposed underside is hot, the top carries cooler sediment bands.
 function plate(u,i){
  const [hinge,depth,length,thickness,delay,peak,release,reach,duration]=plates[i];
  const toss=throws[i];
  // v006. Shorten the three plates at the hinge so their upper edges
  // stay around the marked height even when they turn upright.
  const scale=toss ? .7 : 1;
  const L=length*scale,H=thickness*scale;
  const age=u-delay;if(age<0)return;
  const side=Math.sign(hinge),t=u-(toss?toss[2]:release),fade=1-r(t,duration*.97,duration+166);
  if(fade<=0)return;
  const tiltAt=ms=>peak*(1-(1-r(ms-delay,0,99+L*.27))**2);
  const tilt=tiltAt(u),heat=1-r(t,24,300);
  const cut=.4+.16*rand(i+14),k=-L*cut;
  const seamTop=[k-6,-H],tooth=[k+4,-H*.63],seamBottom=[k-3,0];
  const nose=[[-L,-H*.31],[-L+H*.11,-H*.84],[-L+H*.48,-H*1.07]];
  const tip=[...nose,seamTop,tooth,seamBottom,[-L*.84,2]];
  const base=[seamBottom,tooth,seamTop,[-L*.19,-H*.92],[1,-H*.52],[0,1]];
  function drawHalf(points,cap,exposed){
   const a=points[2],b=points[3],c=points[cap?5:0],d=points[cap?6:5];
   const top=cap?[a,b]:[a,b,points[4]];
   const back=top.map(([x,y])=>[x+H*.31,y-H*.38]);
   poly([...top,...back.slice().reverse()],i%2?stone:ash);
   line(back,'#c7988d',2);
   poly(points,cap?shadow:deep);
   g.save();g.clip();
   const x=cap?-L:k-8,w=cap?L+k+14:14-k;
   fill([[x,-H],[x+w,-H],[x+w,-H*.65],[x+.57*w,-H*.48],[x,-H*.61]],i%3?stone:'#886578');
   fill([[x,-H*.94],[x+w*.6,-H*.87],[x+.37*w,-H*.77],[x,-H*.76]],ash);
   fill([[x+w*.3,-H*.35],[x+w*.83,-H*.46],[x+w,-H*.16],[x+w*.38,0]],deep);
   line([[x,-H*.51],[x+w*.46,-H*.41],[x+w*.64,-H*.56],[x+w,-H*.47]],ink,1.8);
   at(0,0,0,heat,()=>{
    fill([[x,-H*.31],[x+w*.26,-H*.21],[x+w*.62,-H*.38],[x+w,-H*.19],[x+w,5],[x,5]],red);
    line([[x,-H*.17],[x+w*.31,-H*.12],[x+w*.65,-H*.22],[x+w,-H*.08]],orange,H*.16)
   });
   g.restore();line([...points,points[0]],ink,2.5);
   at(0,0,0,heat,()=>{
    const lip=cap?[nose[1],nose[0],d,c]:[c,d];
    if(cap)fill([nose[0],nose[1],mix(nose[1],a,.47),mix(d,a,.42),d],red);
    line(lip,orange,6.5);line(lip,light,2.6);
    if(cap)line([nose[0],mix(nose[0],a,.59),mix(a,b,.22)],gold,2)
   });
   if(exposed>0)at(0,0,0,exposed,()=>{
    line([seamTop,tooth,seamBottom],orange,5.5);
    line([seamTop,tooth,seamBottom],light,2.1)
   })
  }
  function airborne(split){
   const [launch,apex,fracture,speedX,omega]=toss;
   const vx=speedX*1.3;
   const gravity=.0068,elapsed=Math.min(u,fracture)-launch;
   // Transfer the pivot from the hinge to the centre without moving the silhouette.
   const a=tiltAt(launch),cx=-L*.5,cy=-H*.5;
   const x=cx*cos(a)-cy*sin(a)+vx*elapsed;
   const rise=gravity*elapsed*(apex-elapsed*.5);
   const y=cx*sin(a)+cy*cos(a)-rise;
   // Keep only 9% of the vertical rise after lift-off.
   const loft=.09;
   const drop=(1-loft)*rise;
   const angle=a+omega*elapsed;
   if(t<=0){
    at(x,y+drop,angle,1,()=>{
     g.translate(-cx,-cy);drawHalf(base,false,split);drawHalf(tip,true,split)
    });
    return
   }
   // Each fragment inherits its own velocity at the seam, then tumbles independently.
   for(const cap of [false,true]){
    const points=cap?tip:base,dx=-L*(cap?1+cut:cut)*.5-cx;
    const rx=dx*cos(angle),ry=dx*sin(angle),kick=cap?1:-1;
    const start=y+ry,vy=gravity*(elapsed-apex)+rx*omega-kick*.24;
    const speed=vx-ry*omega+kick*.21;
    const land=(Math.sqrt(vy*vy-2*gravity*(start+H*.42))-vy)/gravity;
    const p=r(t,0,land),b=r(t,land,land+86),travel=land*p+34*b;
    const spin=angle+travel*(omega+kick*.009);
    const size=1-.32*p;
    const foot=Math.max(...points.map(([px,py])=>((px-cx-dx)*sin(spin)+(py-cy)*cos(spin))*size));
    const height=Math.max(foot,-start-vy*t-gravity*t*t*.5-drop*(1-p*p))+48*b*(1-b);
    const px=x+rx+speed*travel;
    at(px,0,0,.43/(1+height/75),()=>{g.scale(1,.12);glow(L*.42,ink,1)});
    at(px,-height,spin,1,()=>{
     g.scale(size,size);g.translate(-cx-dx,-cy);drawHalf(points,cap,split)
    })
   }
  }
  at(hinge,depth,0,fade*r(age,-4,28),()=>{
   g.scale(side,1);
   const split=r(t,-48,0)*heat;
   if(toss&&u>=toss[0])return airborne(split);
   const fall=r(t,0,215),rootScale=1-.47*fall;
   at(0,0,tilt*(1-fall*fall),1-r(t,205,387),()=>{
    g.scale(1,rootScale);drawHalf(base,false,split)
   });
   if(t<=0){at(0,0,tilt,1,()=>drawHalf(tip,true,split));return}
   const cx=-L*(1+cut)*.5,cy=-H*.5;
   const x0=cx*cos(peak)-cy*sin(peak),y0=cx*sin(peak)+cy*cos(peak);
   const p=r(t,0,duration),bounce=r(t,duration,duration*1.27);
   const spin=p+.16*bounce,size=1-.37*p,angle=peak+spin*(i%2?2.35:-2.9);
   const foot=Math.max(...tip.map(([x,y])=>((x-cx)*sin(angle)+(y-cy)*cos(angle))*size));
   const x=x0+reach*(p+.16*bounce),arc=4*p*(1-p)*(21+L*.23)+4*bounce*(1-bounce)*13;
   const y=Math.min(y0*(1-p)-foot*p-arc,-foot);
   at(x,0,0,.43/(1-y/75),()=>{g.scale(1,.12);glow(L*.47,ink,1)});
   at(x,y,angle,1,()=>{
    g.scale(size,size);g.translate(-cx,-cy);drawHalf(tip,true,split)
   })
  })
 }

 function debris(u,flight){
  for(let i=0;i<87;i++){
   const side=i%4===0?-1:1,ember=i>=25;
   const age=u-(i<9?-14:rand(36+i)*(ember?238:157));
   if(age<0)continue;
   const life=202+198*rand(i+88),q=age/life;
   const alpha=r(age,0,20)*(1-r(q,.72,1.32));
   if(alpha<=0)continue;
   const h=(ember?75:23)+rand(i+76)*(ember?147:105);
   const fly=flight(age,life,0,h,(side===1?99:51)+rand(i+48)*(side===1?221:146));
   const x=side*(rand(i+63)*61+fly.x),y=rand(i+15)*11-fly.h;
   const size=(ember?1.5+rand(i+7)*3:5+rand(i+39)*12)*(1-.48*r(q,0,1));
   at(x,y,side*(.5+fly.spin*(2+rand(i)*5)),alpha,()=>{
    g.scale(size,size);
    if(ember){
     glow(4,orange,.66);fill([[-.56,0],[0,-1.9],[.54,.1],[0,1]],i%3?gold:light)
    }else{
     poly([[-1,-.2],[-.72,-.79],[.36,-.9],[1,-.27],[.6,.59],[-.51,.68]],shadow,.2);
     fill([[-1,-.2],[-.72,-.79],[.36,-.9],[1,-.27],[.21,-.1]],stone);
     line([[-.81,-.57],[-.72,-.79],[.36,-.9]],i%2?gold:orange,.23)
    }
   })
  }
 }
 function burst(u,flight){
  at(0,34,0,1,()=>{
   for(let i=5;i<plates.length;i++)plate(u,i);
   debris(u,flight);
   bloom(7,-10,161,64,gold,1-r(u,10,132))
  })
 }
 art.ground=u=>{
  basin(u);
  for(let i=0;i<5;i++)plate(u,i)
 };
 return art
}
