// Astral Pulse / Dying Star. Both cards use the same star and expanding shell.
function pulse(g,bg,poses,make,silver=false,core=null){
 const light=(typeof module==='undefined'?impactStudy:require('../shared/impact.js'))(make,{},true,()=>{});
 const X=918,Y=252,T=2*Math.PI,C=Math.cos,S=Math.sin;
 const {white,gold,blue,lilac,vio,ink}=silver
  ? {white:'#fffdf4',gold:'#f4ce86',blue:'#d6e5f3',lilac:'#b6c3d6',vio:'#564f57',ink:'#211f2a'}
  : {white:'#fffef4',gold:'#ffdb84',blue:'#92e8ff',lilac:'#c5b1ff',vio:'#7962bb',ink:'#292041'};
 const r=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),out=x=>1-(1-x)**3,sm=x=>x*x*(3-2*x);
 const rand=i=>{const x=S(i*39.39+3)*42317;return x-Math.floor(x)};
 const polar=(a,d)=>[d*C(a),d*S(a)];
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=Math.min(1,f);fn();g.restore()}
 function poly(c,pts){g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()}
 function dot(c,x,y,d){if(d<=0)return;g.beginPath();g.arc(x,y,d,0,T);g.fillStyle=c;g.fill()}
 function ray(c,x,y,w,h){poly(c,[[x-w,y],[x,y-h],[x+w,y],[x,y+h]])}
 function glow(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);const b=g.createRadialGradient(0,0,0,0,0,1);
  b.addColorStop(0,c);b.addColorStop(.32,c+'65');b.addColorStop(1,c+'00');g.fillStyle=b;g.fillRect(-1,-1,2,2)})}
 function band(c,a,b,outer,inner,n=28){
  const front=[],back=[];
  for(let i=0;i<=n;i++){const z=i/n,q=a+(b-a)*z;front.push(polar(q,outer(z,q)));back.push(polar(q,inner(z,q)))}
  poly(c,front.concat(back.reverse()))
 }
 function swoop(c,a,len,R,w){band(c,a,a+len,z=>R+w*S(Math.PI*z)*.12,z=>R-w*S(Math.PI*z)*(1.45-z))}
 // The game supplies its own live scene, character poses and screen distortion.
 const center=core?core({g,at,poly,dot,ray,glow,band,swoop}):sun;
 if(!bg)return {sun:center,shell,collapse,ground,seed,glow,ray};
 // Keep the mock battle HUD outside both the optical distortion and the camera kick.
 const plate=make(1280,720),p=plate.getContext('2d'),labels=make(1280,720),h=labels.getContext('2d');
 p.drawImage(bg,0,0);
 for(const [x,y,w,b] of [[742,456,150,49],[950,476,150,47],[790,302,50,48],[982,323,83,44],[240,492,160,25]]){
  const src=p.getImageData(x,y,w,b),clean=p.getImageData(x,y,w,b),glyph=h.createImageData(w,b),patch=p.getImageData(560,y,w,b);
  for(let j=2;j<b-2;j++)for(let i=2;i<w-2;i++){
   const k=4*(j*w+i);if(Math.max(...src.data.subarray(k,k+3))<95)continue;
   for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
    const n=k+4*(v*w+u);glyph.data.set(src.data.subarray(n,n+4),n);clean.data.set(patch.data.subarray(n,n+4),n)
   }
  }
  p.putImageData(clean,x,y);h.putImageData(glyph,x,y)
 }
 const foes=[[814,407],[1024,425]].map(([x,y])=>{
  const c=make(116,100),m=c.getContext('2d'),im=p.getImageData(x-58,y-50,116,100);
  for(let k=0;k<im.data.length;k+=4){
   const [red,green,b]=im.data.subarray(k,k+3);
   if(Math.max(red,green,b)<66)im.data[k+3]=0;
   else{const l=(red+green+b)/765;if(silver){
     // Keep some of each enemy's own colour in the two displaced silhouettes.
     im.data[k]=red*.36+58+116*l;im.data[k+1]=green*.36+63+120*l;im.data[k+2]=b*.36+76+126*l;
     continue
    }
    im.data[k]=105+140*l;im.data[k+1]=67+184*l;im.data[k+2]=220+35*l}
  }
  m.putImageData(im,0,0);return {x,y,c}
 });
 const pixels=new Uint32Array(p.getImageData(0,0,1280,720).data.buffer);
 const lens=make(1280,490),lc=lens.getContext('2d'),im=lc.createImageData(1280,490),dst=new Uint32Array(im.data.buffer);
 const dist=new Float32Array(dst.length);
 for(let y=54,k=0;y<544;y++)for(let x=0;x<1280;x++,k++)dist[k]=Math.hypot(x-X,y-Y);
 // Radial compression just ahead of the rim, followed by a weaker reverse bend.
 function refract(waves){
  for(let y=54,k=0;y<544;y++)for(let x=0;x<1280;x++,k++){
   const d=dist[k];let off=0;
   for(const {R,f} of waves){
    const z=(d-R)/66;
    if(z>-.9&&z<1)off+=f*(24*(1-sm(Math.min(1,Math.abs(z-.19)*1.45)))-9*(1-sm(Math.min(1,Math.abs(z+.55)*3))))
   }
   const q=off*r(y,55,83)*(1-r(y,515,543))/Math.max(1,d),i=Math.max(0,Math.min(1279,Math.round(x-(x-X)*q))),j=Math.max(55,Math.min(543,Math.round(y-(y-Y)*q)));
   dst[k]=pixels[j*1280+i]
  }
  lc.putImageData(im,0,0);g.drawImage(lens,0,54)
 }
 function seed(t,lead){
  const k=out(r(t,24,lead-61)),x=350+(X-350)*k,y=332+(Y-332)*k-92*S(Math.PI*k);
  at(0,0,0,r(t,16,45)*(1-r(t,lead-36,lead+35)),()=>{
   const pts=[];for(let i=0;i<=24;i++){const q=Math.max(0,k-.36+i*.015);pts.push([350+568*q,332-80*q-92*S(Math.PI*q)])}
   poly(gold,[...pts,...pts.reverse().map(([x,y],i)=>[x,y+4*(1-i/24)])]);
   glow(x,y,68,52,gold,.74);ray(white,x,y,30,4);ray(white,x,y,4,26);dot(white,x,y,7)
  })
 }
 function collapse(u){
  if(u>16||u< -230)return;
  for(let i=0;i<55;i++){
   const q=r(u,-228+rand(i)*117,-12+rand(i+38)*23),d=18+(1-q*q)*(75+rand(i+8)*155);
   at(0,0,i*2.4+q*.37,r(q,0,.26)*(1-r(q,.88,1)),()=>ray(i%3?lilac:gold,d,0,3+q*q*32,1+rand(i+3)*2))
  }
 }
 function sun(t,size,alpha,flash){
  at(0,0,0,alpha,()=>{
   g.scale(size/70,size/70);
   glow(0,0,194,183,silver?gold:blue,silver ? .31:.47);glow(0,0,126,118,gold,.5);
   // Two halves of a tilted equatorial flare pass behind and in front of the photosphere.
   function orbit(front){at(0,0,-.36,1,()=>{
    g.scale(1,.22);const a=front?0:Math.PI;
    swoop(ink,a,Math.PI,148,27);swoop(silver?gold:blue,a,Math.PI,146,19);swoop(white,a,Math.PI,145,10);
    swoop(gold,a+.16,2.18,157,3.5)
   })}
   orbit(false);
   at(0,0,t*.002,1,()=>{
    for(let i=0;i<12;i++){
     const a=i*T/12,d=78+rand(i)*23+4*S(t*.024+i);
     band(silver?(i%2?"#fff3c472":"#e8edff42"):i%2?blue:lilac,a,a+.85,z=>70+(d-70)*S(Math.PI*z)*(1-z*.45),z=>63+18*z*z);
     swoop(silver?"#fff8dacc":white,a+.15,.56,d-5,silver?1.8:3)
    }
    dot(ink,0,0,75);dot(silver?'#fff5d6':blue,0,0,72);
    dot(silver?'#665643':'#7a72d4',0,0,66);dot(silver?'#ffdf94':'#fff1b6',-3,1,59);
    for(let i=0;i<9;i++){
     const a=i*T/9;band(i%3?white:gold,a,a+1.15,z=>48+19*z,z=>33+34*z)
    }
    dot(white,0,0,46);
    for(let i=0;i<6;i++)swoop(white,i*1.05,.86,69,4)
   });
   orbit(true);
   glow(0,0,114,110,white,.42+flash*.3);
   at(0,0,-.36,flash,()=>{ray(white,0,0,238,6);ray(white,0,0,6,151)})
  })
 }
 function shell({R,f,v}){
  at(0,0,0,f,()=>{
   const w=Math.min(88,R*.28),spin=v*.00065;
   const wash=g.createRadialGradient(0,0,R*.12,0,0,R);
   if(silver){
    // Transmitted scenery carries the broad wave. Concentrate reflected light at its edge.
    for(const [stop,c] of [[0,'#c9d8ef00'],[.72,'#c9d8ef06'],[.9,'#dbe6ff12'],[.98,'#fff1ce40'],[1,'#fff8da66']])wash.addColorStop(stop,c);
    const fringe=g.createRadialGradient(0,0,R-1,0,0,R+18);
    fringe.addColorStop(0,'#fff5ce46');fringe.addColorStop(1,'#fff5ce00');
    band(fringe,0,T,()=>R+18,()=>R-1,260)
   }else{
   wash.addColorStop(0,'#998aff00');wash.addColorStop(.68,'#9a89eb21');wash.addColorStop(.97,'#9ddfff69');wash.addColorStop(1,'#cfedff00');
   }
   dot(wash,0,0,R);
   // Broad, overlapping fronts. Break up their inner edges independently
   // so the shell reads as a pressure wave even when frozen at full radius.
   const lip=q=>R+2*S(7*q+spin)+1.3*S(17*q);
   const depth=q=>w*(.34+.14*S(5*q+spin)+.12*C(9*q)+.08*S(23*q-spin));
   band(silver?'#29263532':'#8278c6aa',0,T,(_,q)=>lip(q),(_,q)=>lip(q)-depth(q)*1.54,260);
   band(silver?"#d4e4f537":blue,0,T,(_,q)=>lip(q),(_,q)=>lip(q)-depth(q)*.73,260);
   for(let i=0;i<29;i++){
    const a=T*rand(i+15)+spin*.21,l=.08+rand(i+73)**2*.7,b=w*(.13+rand(i+18)*.58);
    const crest=(z,q)=>lip(q)-depth(q)*.12;
    band(silver?(i%3?"#e1ebff21":"#fff0ca29"):i%3?lilac:blue,a,a+l,crest,(z,q)=>crest(z,q)-b*S(Math.PI*z)**.68*(.65+.22*S(z*12+i)+.19*C(z*23)),34);
    swoop(silver?(i%3?"#fff8dba8":"#deedff91"):i%3?white:blue,a+.02,l*.68,R-depth(a)*.25,1+b*(silver ? .065:.18));
    if(i%3) swoop(i%2?white:lilac,a-.05,l*.68,R+6+rand(i+17)*15,1.4+rand(i+4)*3);
    if(i%4===0)swoop(gold,a,l*.75,R-w*.72,2)
   }
   if(silver)band('#f4ce86b0',0,T,(_,q)=>lip(q)+2,(_,q)=>lip(q)-2-depth(q)*.14,260);
   band(white,0,T,(_,q)=>lip(q)+1,(_,q)=>lip(q)-1-(silver?0:1)-depth(q)*(silver ? .09:.16),260);
   for(let i=0;i<89;i++)at(0,0,i*2.4+spin,1,()=>{
    const d=R-12-rand(i)*w*1.9;ray(i%2?white:lilac,d,0,3+rand(i+81)*13,1+rand(i+31)*2)
   })
  })
 }
 function ground(u){
  if(u<0||u>620)return;
  const k=out(r(u,0,430)),f=1-r(u,82,485);
  at(X,452,0,f,()=>{g.scale(1,.145);for(let j=0;j<13;j++)swoop(j%2?blue:lilac,j*.51,.44,50+350*k+rand(j)*31,6+rand(j+9)*14)});
  for(let i=0;i<48;i++){
   const q=r(u,rand(i)*47,310+rand(i+41)*285),side=i%2?1:-1,x=X+side*(58+rand(i)*79+out(q)*(48+rand(i+7)*221));
   const y=451+rand(i+5)*27-4*q*(1-q)*(17+rand(i+8)*96)+12*q;
   at(x,y,i+side*q*4,r(q,0,.09)*(1-r(q,.65,1)),()=>{
    const s=2+rand(i+56)**3*11;g.scale(s,s);
    poly(ink,[[-1,0],[-.46,-.87],[.72,-.61],[1,.27],[0,.88]]);
    poly(silver?(i%2?"#dcc492":"#a29e99"):i%2?blue:lilac,[[-1,0],[-.46,-.87],[.72,-.61],[.04,-.25]]);
    poly(vio,[[.04,-.25],[.72,-.61],[1,.27],[0,.88]])
   })
  }
 }
 const radius=v=>42+2.39*v-.0011*v*v;
 const waveTime=u=>u-Math.min(26,Math.max(0,u-62));
 function frameAt(t,last){
  const h=t-.83*Math.max(0,Math.min(last-120,t-220));
  return Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20))
 }
 const ghost=make(176,225),m=ghost.getContext('2d');
 function casterTrail(t,last,age){
  if(age<0||age>580)return;
  const d=Math.hypot(317-X,383-Y),nx=(317-X)/d,ny=(383-Y)/d;
  const passed=radius(waveTime(age))-d;
  if(passed< -95)return;
  // Reveal the silhouette from the hand to the hair as the front passes.
  // Clip the pose before translating it, leaving shadows and labels in place.
  for(let n=2;n>=1;n--){
   const q=passed-12*(n-1),alpha=r(q,-83,42)*(1-sm(r(q,116,392)));
   if(!alpha)continue;
   const i=frameAt(t-18*n,last),distance=39*n*out(r(q,-68,222));
   m.clearRect(0,0,176,225);
   m.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,0,0,176,225);
   m.globalCompositeOperation='source-atop';m.fillStyle='#c3d3e65c';m.fillRect(0,0,176,225);
   const x=317-226+nx*q,y=383-273+ny*q;
   const mask=m.createLinearGradient(x-nx*21,y-ny*21,x+nx*13,y+ny*13);
   mask.addColorStop(0,'black');mask.addColorStop(1,'#0000');
   m.globalCompositeOperation='destination-in';m.fillStyle=mask;m.fillRect(0,0,176,225);
   m.globalCompositeOperation='source-over';
   at(226+nx*distance,273+ny*distance,0,alpha*(n===1 ? .48 : .24),()=>g.drawImage(ghost,0,0))
  }
 }
 return function draw(t,count=2,bend=true,echo=true,shake=true,caster=false,customLead){
  const lead=customLead??(count===2?122:267),gap=370,last=lead+(count-1)*gap;
  if(!count){
   const i=frameAt(t,0);
   g.drawImage(bg,0,0);g.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225);
   return
  }
  const times=Array.from({length:count},(_,i)=>t-lead-i*gap);
  const waves=times.filter(u=>u>=0&&u<525).map(u=>{
   const v=waveTime(u);return {v,R:radius(v),f:(1-sm(r(v,100,485)))}
  });
  const current=Math.min(count-1,Math.max(0,Math.floor((t-lead)/gap)));
  const u=t-(lead+current*gap),hit=u-62,flash=r(u,0,28)*(1-r(u,90,235));
  const j=shake&&hit>=0?9*Math.exp(-hit/52)*C(hit*.09):0;
  const night=r(t,18,lead)*(1-r(t-last,180,670));
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();g.translate(Math.round(j*.34),Math.round(j));
  g.drawImage(plate,0,55,1280,1,-6,42,1292,14);g.drawImage(plate,0,543,1280,1,-6,543,1292,14);
  g.drawImage(plate,0,55,1280,489,0,55,1280,489);if(bend&&waves.length)refract(waves);
  g.fillStyle=(silver?'rgba(9,13,22,':'rgba(17,10,42,')+.48*night+')';g.fillRect(-10,42,1300,520);
  glow(X,422,382,102,silver?"#ffebc4":blue,.34*flash);
  const i=frameAt(t,last);
  if(caster)for(const age of times)casterTrail(t,last,age);
  light.actor(g,poses,i,X,Y,hit<0?Math.max(0,Math.min(265,t*2)):270+hit,.87);
  seed(t,lead);
  for(const age of times){
   const v=age-62;ground(v);
   if(v< -15||v>290)continue;
   for(const {x,y,c} of foes){
    const sign=x<X?-1:1,k=out(r(v,-15,202)),f=r(v,-15,25)*(1-r(v,70,267));
    if(echo)for(let n=2;n>=1;n--)at(x+sign*k*n*35,y+k*n*10,0,f*(n===1 ? .52 : .26),()=>g.drawImage(c,-58,-50));
    at(x,y,0,.37*flash,()=>{g.globalCompositeOperation='lighter';g.drawImage(c,-58,-50)});
    for(let n=0;n<16;n++)at(x,y,n*2.4,f,()=>ray(n%2?gold:white,24+k*(25+rand(n)*59),0,4+rand(n+5)*16,1.5))
   }
  }
  at(X,Y,0,1,()=>{
   for(const w of waves)shell(w);
   at(0,0,0,r(t,lead-100,lead-60),()=>{for(const v of times)collapse(v)});
   const born=out(r(t,lead-78,lead-36)),end=1-sm(r(t-last,185,426));
   const next=lead+(current+1)*gap;
   const squeeze=1-.65*sm(r(u,-43,-3)),again=current<count-1?1-.65*sm(r(t,next-65,next-4)):1;
   const size=(u<0?48*born*squeeze:(19+77*out(r(u,0,49))-50*sm(r(u,84,241)))*again)*end;
   if(size>.1)center(t,size,end,flash);
   const tail=r(t-last,308,404)*(1-r(t-last,404,603));
   at(0,0,-.36,tail,()=>{glow(0,0,89,19,gold,.5);ray(white,0,0,72,2);ray(white,0,0,2,13)})
  });
  g.restore();g.drawImage(labels,0,0)
 }
}
if(typeof module!=='undefined')module.exports=pulse;
