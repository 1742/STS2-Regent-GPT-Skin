// Rocky accretion. Each incoming body is the same polygon that locks into
// the shell. The fracture network is derived from the shared cell boundaries.
function accretion({g,bg,poses,plate,actors,labels,field,f,at,disk,poly,glow,ring,star,r,out,rand},collapse=null){
 const P=Math.PI,T=2*P,C=Math.cos,S=Math.sin,cl=x=>Math.min(1,Math.max(0,x));
 const ink='#211a34',gold='#ffcc78',hot='#fff7d7',ice='#e2ddff',lilac='#ac9bc5';
 const palette=['#282039','#3c304e','#524465','#726184','#9887aa','#bca9bf','#e1cdd0','#fff0d7'];
 const mix=(a,b,p)=>a.map((x,i)=>x+(b[i]-x)*p);
 function clip(poly,a,b){
  const d=p=>(p[0]-(a[0]+b[0])/2)*(b[0]-a[0])+(p[1]-(a[1]+b[1])/2)*(b[1]-a[1]);
  const res=[];
  poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],x=d(p),y=d(q);if(x<=0)res.push(p);if((x<=0)!=(y<=0))res.push(mix(p,q,x/(x-y)))});
  return res
 }
 const hull=Array.from({length:47},(_,i)=>{const a=T*i/47,k=96+rand(i)*8;return [k*C(a),k*S(a)]});
 const seeds=Array.from({length:43},(_,i)=>{
  const a=i*2.39996+rand(i+31)*.39,d=(76+22*rand(i+91))*Math.sqrt(i/42);
  return [d*C(a),d*S(a)]
 });
 const cells=seeds.map((p,i)=>{
  const shape=seeds.reduce((s,b)=>p===b?s:clip(s,p,b),hull).map(q=>[q[0]-p[0],q[1]-p[1]]);
  const core=shape.map(q=>mix(q,[1,-2],.06+.30*rand(i+q[0])));
  const z=Math.sqrt(cl(1-(p[0]**2+p[1]**2)/10000));
  const light=Math.round(2.35-.026*p[0]-.031*p[1]+1.55*z+rand(i+66)*1.5);
  const tone=k=>palette[Math.max(0,Math.min(7,light+k))];
  return {p,shape,core,tone,i,angle:i===0?2.4:Math.atan2(p[1],p[0]),arrive:205+Math.hypot(...p)*1.58+rand(i+8)*49}
 });
 function rock({shape,core,tone,i},heat){
  poly(ink,shape);poly(tone(0),core);
  for(let j=0;j<shape.length;j++){
   const k=(j+1)%shape.length,A=shape[j],B=shape[k],top=A[1]+B[1]<-7;
   poly(tone(top?1:-2),[mix(A,[0,0],.055),mix(B,[0,0],.055),core[k],core[j]]);
   if(top&&j%2===0)poly(tone(2),[A,B,core[j]]);
   if(heat>0)at(0,0,0,heat,()=>{
    const w=.06+.18*rand(i*23+j);
    poly(gold,[A,B,mix(B,core[k],w),mix(A,core[j],w*2)]);
    if(j%2)poly(hot,[A,mix(A,B,.76),mix(A,core[j],w)])
   })
  }
  const a=core[i%core.length],b=core[(i+1)%core.length];
  poly(tone(-1),[a,mix(a,b,.65),[1,2],mix(a,[0,0],.48)]);
  if(i%5===2)poly(tone(-2),[[-6,0],[-2,-3],[4,-2],[5,1],[-1,3]]);
  if(i%5===2)poly(tone(1),[[-6,0],[-1,3],[5,1],[1,4],[-3,3]])
 }
 function arc(radius,angle,len,w,col){
  const p=[];for(let j=0;j<=22;j++){const a=angle+len*j/22;p.push([radius*C(a),radius*S(a)])}
  for(let j=22;j>=0;j--){const a=angle+len*j/22,d=radius-w*S(P*j/22);p.push([d*C(a),d*S(a)])}
  poly(col,p)
 }
 function actor(far,x,y,scale,angle,alpha){
  const X=far?1023:814,Y=far?427:408;
  at(x,y,angle,alpha,()=>{g.scale(scale,scale);g.drawImage(actors,X-61,Y-53,122,104,-61,-53,122,104)})
 }
 const effect=collapse?.({g,at,disk,poly,glow,ring,star,r,out,rand,rock,cells,gold,hot,ice});
 return function draw(ms,count=10,far=false,lens=true,shake=true,artOnly=false){
  const hit=effect?820:530,u=ms-hit,t=ms-Math.min(63,Math.max(0,u))*(1-r(u,64,540)),v=t-hit;
  const m=Math.sqrt(cl(count/24)),R=81+68*m,X=far?1023:814,Y=far?427:408;
  const rise=out(r(t,14,388)),press=r(t,454,546)**2,release=out(r(v,24,232));
  const cy=effect?Y-(45+R*.47)*rise:Y-(45+R*.47)*rise*(1-.37*press),size=effect?effect.radius(t,R):R*(1-.96*press);
  const dark=out(r(t,0,235))*(1-r(v,58,530)),kick=shake&&u>=0?Math.exp(-u/68)*C(u*.121):0;
  const flash=u<0?0:1-r(v,9,155),heat=r(t,358,496);
  g.save();if(!artOnly){g.drawImage(bg,0,0);g.beginPath();g.rect(0,55,1280,488);g.clip();
  g.translate(Math.round(9*kick),Math.round(6*kick));
  f.drawImage(plate,0,0);const shade=f.createLinearGradient(0,55,0,543);
  shade.addColorStop(0,'rgba(14,8,35,'+.78*dark+')');shade.addColorStop(1,'rgba(14,8,35,'+.21*dark+')');
  f.fillStyle=shade;f.fillRect(0,0,1280,720);
  for(let j=0;j<130;j++){f.fillStyle='rgba(233,222,255,'+.65*dark*rand(j)+')';f.fillRect(rand(j+14)*1280,57+rand(j+26)*365,2,1.5)}
  g.drawImage(field,0,0);
  if(lens&&t>20&&v<20){
   for(let j=34;j>=0;j--){
    const p=j/34,d=R*(.25+1.8*p),zoom=1+.92*rise*(1-p)**2*(1-r(v,0,20));
    at(X,cy,0,1,()=>{g.beginPath();g.arc(0,0,d,0,T);g.clip();g.scale(zoom,zoom);g.drawImage(field,X-d,cy-d,2*d,2*d,-d,-d,2*d,2*d)})
   }
  }
  actor(!far,far?814:1023,far?408:427,1,0,1);
  const frame=effect?Math.round(11*r(t,0,210)+6*r(t,210,620)+9*r(t,620,820)+42*r(t,820,1490)):Math.round(11*r(t,0,210)+6*r(t,210,452)+9*r(t,452,530)+42*r(t,530,1370));
  g.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,226,273,176,225);
  glow(356,336,74,74,gold,.34*r(t,160,460)*(1-r(v,0,105)));
  const cover=r(t,136,318)*(1-release);
  actor(far,X,Y+(cy-Y)*r(t,45,302)*(1-release),1-.52*cover,-.18*cover,1-cover);
  at(X,Y+35,0,dark,()=>{g.scale(1,.13);disk(0,0,R*.94,'#15102199')});
  g.drawImage(labels,0,0,1280,375,0,0,1280,375);
  }
  if(t>0&&v<25&&(!effect||t<695)){
   at(X,cy,0,rise,()=>{
    glow(0,0,size*1.85,size*1.85,heat>.65?gold:lilac,.46);
    if(t>175)disk(0,0,size*.9*r(t,175,388),ink);
    for(let j=0;j<12;j++)arc(size*(1.1+.19*rand(j)),t*.004+j*2.4,.15+rand(j+32)*.63,1+j%3,j%3?ice:gold)
   });
   for(const cell of cells){
    const {p,i,angle,arrive}=cell,start=12+rand(i+96)*113;
    const q=r(t,start,arrive);if(q<=0)continue;
    const free=1-q*q,ang=angle-.48*free,dist=(170+rand(i+19)*270)*free;
    const x=X+p[0]*size/100+C(ang)*dist;
    // Lower rocks tear out of the floor, then accelerate into the same shell.
    const y=cy+p[1]*size/100+(S(ang)>0?(Y+42-cy-p[1]*size/100)*free-58*S(P*q):S(ang)*dist);
    const k=size/100*(.51+.49*q);
    at(x,y,(rand(i+48)-.5)*3.8*free,out(q*5)*(1-r(v,11,25)),()=>{
     g.scale(k,k);rock(cell,heat);
     if(q>.94&&q<1)star(0,0,9,hot)
    })
   }
  }
  for(let i=0;i<Math.round(64+m*84);i++){
   const q=r(t,rand(i)*268,381+rand(i+73)*(effect?400:162));if(q<=0||q>=1)continue;
   const a=T*rand(i+35)-.62*(1-q),d=(R+110+rand(i+3)*250)*(1-q*q)+size*.84;
   at(X+C(a)*d,cy+S(a)*d*.78,a,out(q*6)*(1-r(q,.95,1)),()=>{
    const k=.4+rand(i+12);g.scale(k,k);
    if(i%3)poly(i%2?ice:gold,[[-4,0],[0,-1.1],[7+33*q*q,0],[0,1.1]]);
    else{g.rotate(q*4+i);g.scale(.24,.24);rock(cells[i%43],0)}
   })
  }
  if(effect)effect.draw({X,cy,R,size,t,v,m});
  else {
  at(X,v>=0?Y-(45+R*.47)*.63:cy,-.16,flash,()=>{
   glow(0,0,240,137,gold,.75);glow(0,0,310,34,ice,.7);
   poly(hot,[[-221,0],[-25,-3],[0,-12],[32,-4],[218,0],[19,4],[0,12],[-26,3]]);
   for(let j=0;j<14;j++)arc(size+12+j%3*5,j*2.4,.52,3+j%6,j%2?gold:hot);
   star(0,0,55,hot)
  });
  if(v>=0)at(X,Y-(45+R*.47)*.63,0,1-r(v,46,380),()=>{
   const d=12+R*1.32*out(r(v,0,238));
   for(let i=0;i<17;i++)arc(d*(1+.08*rand(i)),i*2.4,.11+rand(i+5)*.7,(i%4+1)*(1-r(v,95,380)),i%3?ice:gold)
  });
  if(v>10)for(let j=0;j<46;j++){
   const q=r(v,14,340+rand(j)*355),a=rand(j+17)*T,d=R*(.32+rand(j+6)*1.24)*out(q);
   at(X+C(a)*d,Y-55+S(a)*d*.62+q*q*138,j+q*4,r(q,0,.09)*(1-r(q,.44,.93)),()=>{
    const k=.09+.31*rand(j+7);g.scale(k,k);rock(cells[j%43],1-q)
   })
  }
  }
  if(!artOnly)g.drawImage(labels,0,375,1280,345,0,375,1280,345);
  if(!artOnly&&dark<.2)at(0,0,0,1-dark/.2,()=>{g.drawImage(bg,720,270,410,256,720,270,410,256);g.drawImage(bg,240,491,160,27,240,491,160,27)});
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=accretion;
