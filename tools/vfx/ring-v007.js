// Shared by the local comparison page and the offline renderer. All times in ms.
function ringStudy(g, bg, poses) {
 const PI=Math.PI,TAU=2*PI,cos=Math.cos,sin=Math.sin;
 const sat=x=>Math.max(0,Math.min(1,x)),ramp=(t,a,b)=>sat((t-a)/(b-a)),out=x=>1-(1-sat(x))**3;
 const gold='#ffd17a',milk='#fff8d7',ink='#241930',lilac='#baabed',white='#fffffc';
 function at(x,y,a,opacity,draw){
  if(opacity<=0)return;
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=sat(opacity);draw();g.restore();
 }
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function fill(p,c){path(p);g.closePath();g.fillStyle=c;g.fill()}
 function line(p,c,w){path(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function flare(r,w,c){fill([[r,0],[w,w],[0,r*.68],[-w,w],[-r,0],[-w,-w],[0,-r*.68],[w,-w]],c)}
 function light(r,c,a){
  at(0,0,0,a,()=>{let f=g.createRadialGradient(0,0,0,0,0,r);
   f.addColorStop(0,c+'ff');f.addColorStop(.29,c+'68');f.addColorStop(1,c+'00');
   g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r)})
 }
 function circle(r,c,w){g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 // A calibrated, foreshortened brass meridian. Its tapered leading point follows
 // one continuous arc. The broad inlaid face and thin inner rail follow behind.
 const orbit=(a,h=0)=>[-179+(200+h)*cos(a),-32+(172+h*.88)*sin(a)];
 function band(a,b,h,k,c,n=64){
  const side=f=>Array.from({length:n+1},(_,i)=>orbit(a+(b-a)*i/n,typeof f==='function'?f(i/n):f));
  fill([...side(h),...side(k).reverse()],c)
 }
 function arc(a,b,h,c,w){
  line(Array.from({length:81},(_,i)=>orbit(a+(b-a)*i/80,h)),c,w)
 }
 function meridian(a,t){
  const open=out(t/95),release=out((t-330)/360),fade=1-ramp(t,390,690);
  const len=(2.53+.18*ramp(t,115,270))*open*(1-.94*release),s=a-len;
  const width=q=>Math.pow(Math.max(0,sin(PI*q)),.66)*(23+25*q);
  at(0,0,0,fade*ramp(t,0,55),()=>{
   // A translucent moving sheet behind the hard rim, then separate receding rails.
   const sweep=ramp(t,115,265)*(1-release);
   band(s,a,q=>-width(q)*(1.6+sweep*1.8),0,'#a995da32');
   band(s,a,q=>-width(q)*1.78,q=>-width(q)*1.22,'#e4c2ff41');
   for(let i=1;i<4;i++)arc(s-.11*i,a-.08*i,-48-i*11,i===2?gold:'#dbcbf5a0',i===2?1.3:.85);
   band(s,a,q=>-width(q)-3,q=>width(q)*.26+3,ink);
   band(s,a,q=>-width(q),q=>width(q)*.24,'#705281');
   band(s,a,q=>-width(q)*.85,q=>width(q)*.14,'#302138');
   band(s,a,q=>-width(q)*.17,q=>width(q)*.23,gold);
   band(s,a,q=>width(q)*.01,q=>width(q)*.2,white);
   band(s,a,q=>-width(q),q=>-width(q)*.91,lilac);
   band(s+.04,a-.01,q=>-width(q)*.38,q=>-width(q)*.41,gold);
   for(let i=0;i<64;i++){
    const q=(i+.5)/64,u=s+len*q,w=width(q);
    line([orbit(u,-.45*w),orbit(u,-w*(i%5?.59:.84))],i%5?gold:milk,i%5?1:2.3)
   }
   arc(s-.09,a-.05,19,gold,1.45);arc(s+.18,a-.17,24,'#ffecca99',.9);
   for(let j=0;j<5;j++){
    const u=s+len*(.15+j*.18),[x,y]=orbit(u,19);
    at(x,y,u,1,()=>{fill([[-6,0],[0,10],[6,0],[0,-10]],gold);flare(5,1.4,ink)})
   }
   const u=s+len*.62,[x,y]=orbit(u,-12);
   at(x,y,u,1,()=>{
    light(61,'#f5bd65',.65);circle(24,gold,1.2);circle(19,milk,1);
    fill([[0,-25],[17,0],[0,25],[-17,0]],ink);flare(30,6,gold);flare(19,3,white)
   });
   const [x1,y1]=orbit(a);
   at(x1,y1,a+PI/2,1,()=>{light(47,'#ffd592',.7);flare(21,3.6,milk)});
   // Highlight broadens abruptly as the meridian bites, then peels off.
   at(0,0,0,sweep,()=>{
    band(s,a,q=>-width(q)*.33,q=>width(q)*.17,white);
    band(s,a,q=>-width(q)*1.32,q=>-width(q)*1.17,milk)
   })
  })
 }
 function burst(t){
  const u=t-270;if(u<0)return;
  const p=out((u-52)/305),f=1-ramp(u,58,212),drift=out(u/570);
  // Low reflected light and a broken ground ellipse give the impact a surface.
  at(1,38,0,1-ramp(u,55,460),()=>{
   g.scale(1,.18);light(116,'#fbc268',.85);
   for(let i=0;i<5;i++){g.beginPath();g.arc(0,0,47+86*drift,i*1.26,i*1.26+.81);g.strokeStyle=gold;g.lineWidth=2;g.stroke()}
  });
  at(3,7,-.38,f,()=>{
   light(134,'#d797e9',.52);light(76,'#ffc768',1);
   // A dense dark silhouette behind the bright fracture, held for three frames.
   const pts=Array.from({length:30},(_,i)=>{const a=i*TAU/30,r=i%2?24:53+31*sin(i*31);return [cos(a)*r,sin(a)*r*.73]});
   fill(pts,ink);
   fill([[-106,22],[-26,-6],[-37,-27],[7,-12],[103,-34],[28,3],[49,18],[2,13]],lilac);
   fill([[-88,18],[-18,-6],[-31,-23],[4,-10],[95,-31],[17,4],[36,14],[0,8]],milk);
   flare(86,13,gold);flare(65,10,white);at(0,0,1.47,1,()=>flare(99,8,white));
  });
  for(let i=0;i<44;i++){
   const a=i*2.39996,dist=15+(40+(i*31)%100)*(.21*drift+.79*p);
   const x=dist*cos(a)-p*24,y=dist*sin(a)*.61+drift*drift*42;
   at(x,y,a+p*(i%4-2),1-ramp(u,80+i%6*19,290+i%7*45),()=>{
    const l=(6+(i*11)%22)*(1-.5*p);
    if(i%5===0){flare(5,1.1,milk);return}
    fill([[-l,-2],[l*.66,-3],[l,0],[-l*.52,4]],ink);
    fill([[-l,0],[l*.66,-2],[l,0],[-l*.52,2]],i%3?gold:lilac);
    line([[-l*.4,-1],[l*.66,-2]],white,1)
   })
  }
  // The impact leaves slivers travelling down the original curve.
  for(let i=0;i<10;i++){
   const a=-1.74+i*.14+drift*.65,h=(i%4-2)*14;
   at(0,0,0,1-ramp(u,90+i*8,460+i*12),()=>{
    band(a,a+.27,h,q=>h+(1-q)*5,i%2?gold:lilac);arc(a-.13,a+.06,h+4,milk,1)
   })
  }
 }
 function angle(t,early){
  if(t<110)return -1.06-.21*out(t/110);
  if(t>=270)return .38+.085*out((t-330)/170);
  if(early){
   if(t<180)return -1.27+1.24*ramp(t,110,180)**2.25;
   return -.03+.41*ramp(t,180,270)**.85
  }
  // Keep the rim clear on the last pre-impact sample, then cross in one stroke.
  return t<260?-1.27+1.07*ramp(t,110,260)**4.6:-.20+.58*ramp(t,260,270)
 }
 return function draw(t,early,far=false,feedback=true){
  const x=far?1023:814,y=far?427:408;
  g.drawImage(bg,0,0);
  // Both versions close the hand at the common peak. Only the ring timing changes.
  const frame=Math.round(Math.min(Math.max(t,0)*4/3,Math.max(t,0)+90)/20);
  const i=Math.min(68,frame);
  g.drawImage(poses,(i%10)*352,Math.floor(i/10)*450,352,450,226,273,176,225);
  if(t<0)return;
  at(x,y,0,1,()=>{
   // Preserve the HUD by feathering the lower edge of the effect at the floor.
   g.save();
   g.beginPath();g.rect(-700,-450,1400,505);g.clip();
   const a=angle(t,early);
   // Secondary streaks bridge the largest angular steps in the fast downswing.
   if(t>110&&t<270){
    const lag=a-angle(t-36,early);
    at(0,0,0,Math.min(.72,lag*1.6),()=>{
     band(a-lag-.6,a,33,q=>33+14*q,'#f7ce9177');
     arc(a-lag-.3,a,36,milk,2);
     arc(a-lag,a,-31,gold,1.5)
    })
   }
   if(t<690)meridian(a,t);
   if(early&&t>=180&&t<270){
    const [cx,cy]=orbit(a);
    at(cx,cy,a,1,()=>{light(41,'#ffbc56',.88);flare(23,4,white);
     for(let j=0;j<9;j++)at(0,0,j*2.4,1,()=>line([[7,0],[17+(j*7+t/4)%22,1]],gold,1.6))
    });
    arc(-.03,a,0,milk,4);arc(-.03,a,-5,ink,3)
   }
   if(t<900)burst(t);
   g.restore();
   for(let row=0;row<13;row++){
    g.globalAlpha=row/12;
    g.drawImage(bg,x-172,y+42+row,344,1,-172,42+row,344,1)
   }
   g.globalAlpha=1;
   // A simulated damage number is deliberately independent of the VFX clock.
   if(feedback&&t>=180){
    const p=out((t-180)/190);
    at(0,-52-43*p,0,1-ramp(t,445,710),()=>{
     g.font='bold '+Math.round(51+17*(1-p))+'px Georgia';g.textAlign='center';
     g.lineWidth=7;g.strokeStyle='#251621';g.strokeText('6',0,0);g.fillStyle=p<.55?'#ff7055':milk;g.fillText('6',0,0)
    })
   }
  })
 }
}
if(typeof module!=='undefined')module.exports=ringStudy;
