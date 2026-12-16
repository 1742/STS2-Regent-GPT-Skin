export function effects(g,warm=false){
const tau=2*Math.PI,cl=x=>Math.max(0,Math.min(1,x)),ease=x=>cl(x)**2*(3-2*cl(x)),gold=warm?'#e8c58e':'#ffda86',ice=warm?'#fff0e6':'#bcf3ff';
function alpha(a,draw){g.save();g.globalAlpha*=cl(a);draw();g.restore()}
function path(points,color,w=1,fill=false){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
 if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.lineWidth=w;g.stroke()}
}
function halo(x,y,r,c,a){
 alpha(a,()=>{const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(.34,c+'59');h.addColorStop(1,c+'00');g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)})
}
function star(x,y,r,c){
 halo(x,y,2.6*r,c,.55);
 path([[x,y-r],[x+r*.14,y-r*.14],[x+r*.77,y],[x+r*.14,y+r*.14],[x,y+r],[x-r*.14,y+r*.14],[x-r*.77,y],[x-r*.14,y-r*.14]],c,1,true);
 path([[x-r*.22,y],[x+r*.22,y]],'white',1.7);
}
const arc=(fn,a,b,n=90)=>Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n));
function circle(x,y,r,a,b,c,w){path(arc(t=>[x+r*Math.cos(t),y+r*Math.sin(t)],a,b),c,w)}
// Local coordinates in 720p pixels, origin at the centre of the celestial sphere.
function effect(t,front){
 if(t<0||t>=.83)return;
 const grow=ease((t-.045)/.24),fade=1-ease((t-.34)/.44),flash=Math.exp(-(((t-.29)/.066)**2)),drift=cl(t/.8);
 if(!front){
  alpha(grow*fade,()=>{
   g.save();g.translate(0,103);g.scale(1,.14);halo(0,0,97,(warm?'#dcc2d9':'#78caff'),.47);
   for(let i=0;i<4;i++)circle(0,0,77,i*1.57+drift,i*1.57+drift+1.28,ice,2);
   circle(0,0,64,0,tau,gold,1.4);g.restore();
   halo(67,-13,101,(warm?'#c1a0c6':'#509cff'),.27+flash*.18);
  });
 }
 // Split each projected orbit at its depth crossings.
 alpha(fade,()=>{
  for(let j=0;j<2;j++){
   const angle=(j?-.34:-1.22)+(1-grow)*(j?.72:-.63)+drift*.14;
   const point=(a,d=0)=>{
    const x=(108+d)*Math.cos(a),y=((j?34:51)+d)*Math.sin(a);
    return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
   };
   const start=j?0:tau,end=start+(j?1:-1)*tau*grow;
   const lo=Math.max(front?0:Math.PI,Math.min(start,end)),hi=Math.min(front?Math.PI:tau,Math.max(start,end));
   if(hi<=lo)continue;
   alpha(front?.95:.69,()=>{
    const line=arc(a=>point(a),lo,hi);
    path(line,(warm?'#37273d99':'#16335399'),3.4);path(line,ice,1.5);
    g.setLineDash([10,4,1,5]);path(arc(a=>point(a,5),lo,hi),gold,.69);g.setLineDash([]);
    for(let k=0;k<48;k++){const a=k*tau/48+drift*.19;if(a>lo&&a<hi&&k%12<5)path([point(a,1),point(a,k%4?4:8)],gold,.95)}
    if(end>=lo&&end<=hi&&grow<1)star(...point(end),6,ice);
   });
  }
 });
 if(!front)return;
 const lock=ease((t-.09)/.19),x=48+53*lock,y=-29+18*lock-12*Math.sin(lock*Math.PI);
 alpha((1-ease((t-.34)/.28))*ease(t/.045),()=>{
  const a=t*4;circle(x,y,13,a,a+2.1,gold,1);circle(x,y,13,a+3,a+5.2,gold,1);
  star(x,y,9+flash*13,'#fff3ba');
 });
 // A curved shield of translucent, engraved gores. The bright edge faces the enemy.
 const shell=ease((t-.12)/.17),life=1-ease((t-.32)/.29);
 if(shell*life>0)alpha(life,()=>{
  const span=1.14*shell,pt=(a,d=0)=>[101*Math.cos(a)-d*Math.cos(a*.94),-11+101*Math.sin(a)];
  const grad=g.createLinearGradient(42,0,103,0);
  grad.addColorStop(0,(warm?'#6146640a':'#477fce0a'));grad.addColorStop(.62,(warm?'#977aa155':'#699fee55'));grad.addColorStop(.94,(warm?'#e2c9da99':'#8be5ff99'));grad.addColorStop(1,(warm?'#fff2e7ed':'#eaffffed'));
  const depth=a=>33*Math.max(0,1-(a/span)**2);
  path([...arc(a=>pt(a),-span,span),...arc(a=>pt(a,depth(a)),span,-span)],grad,1,true);
  for(const f of [.38,1])path(arc(a=>pt(a,depth(a)*f),-span,span),f===1?ice:(warm?'#ecd6e299':'#b2daff99'),.9);
  for(let k=-24;k<=24;k++){
   const a=k*.045;if(Math.abs(a)>=span)continue;
   path([pt(a,3),pt(a+.012,Math.min(depth(a),k%5?7:15))],k%5?ice:gold,k%5?.65:1.6);
  }
  const rim=arc(a=>pt(a),-span,span);
  path(rim,(warm?'#e1bed844':'#68cfff44'),7);path(rim,(warm?'#fff2e7':'#eaffff'),2+flash);
  for(const sign of [-1,1])star(...pt(sign*span),5,ice);
  if(lock>.99){halo(101,-11,42,ice,.6*flash);star(101,-11,10+flash*12,'#fff6c6')}
 });
 alpha(ease((t-.21)/.09)*(1-ease((t-.38)/.45)),()=>{
  for(let i=0;i<19;i++){
   const a=i*2.4,r=85+(i%5)*6+drift*22;
   star(r*Math.cos(a),r*.81*Math.sin(a)-drift*12,i%4?1.35:3.8,i%3?ice:gold);
  }
 });
}
// Two compass strokes meet at the target. Coordinates are in the 720p battle view.
const white='#fffef7',blue='#74caff',hit=.20;
function ribbon(fn,a,b,width,color){
 const edges=[[],[]];
 for(let i=0;i<=96;i++){
  const u=i/96,q=a+(b-a)*u,[x,y]=fn(q),[xx,yy]=fn(q+.0001);
  const k=width(u)/Math.hypot(xx-x,yy-y);
  for(const j of [0,1]){
   const d=(j-.5)*k;
   edges[j].push([x-(yy-y)*d,y+(xx-x)*d]);
  }
 }
 path(edges[0].concat(edges[1].reverse()),color,1,true);
}
// v005 keeps the v001 compass construction. Only the launch, palette and
// impact accents change. The flight is rendered behind the actor throughout.
function movingStar(x,y,launch){
 halo(x,y,45,'#c49dc9',.68);halo(x,y,24,ice,.86);
 circle(x,y,12,launch*7,launch*7+1.5,gold,1.2);
 circle(x,y,12,launch*7+Math.PI,launch*7+Math.PI+1.5,gold,1.2);
 star(x,y,16+3*Math.sin(launch*16),white);
}
function strike(t,far,back=false,raised=false,originOnly=false){
 if(t<(raised?-.4:0)||t>.72)return;
 const X=far?1030:819,Y=far?420:406,A=raised?242:370,B=raised?338:350;
 const age=t-hit,travel=cl((t-.045)/(hit-.045));
 const launch=t+.4,u=cl((launch-.105)/.495);
 const f=raised ? .82*u+.18*u**4:1-(1-travel)**1.18;
 const tint=raised?'#c49dc9':blue;
 const cubic=(a,b,c,d,q)=>a*(1-q)**3+3*b*q*(1-q)**2+3*c*q*q*(1-q)+d*q**3;
 const lift=far?139:61;
 const flight=raised?q=>[cubic(A,226,far?810:498,X,q),cubic(B,99,far?111:128,Y,q)]:u=>[A+(X-A)*u,B+(Y-B)*u-4*lift*u*(1-u)];
 const guide=u=>[X+85*u-33*u*u,Y-83*u-11*u*u];
 const after=ease(age/.38),flash=Math.exp(-((age-.014)**2)/.0019);
 if(raised&&back){
  const light=ease(launch/.095)*(1-ease((launch-.21)/.28));
  alpha(light,()=>{
   const r=16+15*ease(launch/.14)+11*ease((launch-.22)/.25);
   halo(A,B,65,tint,.58);
   for(let j=0;j<3;j++){
    const a=launch*2.6+j*tau/3;
    circle(A,B,r,a,a+1.42,ice,1.45);circle(A,B,r+5,a+.16,a+1.1,gold,.9);
    for(let i=0;i<4;i++){
     const q=a+.19+i*.21;
     path([r+2,r+(i?6:10)].map(d=>[A+d*Math.cos(q),B+d*Math.sin(q)]),gold,1);
    }
   }
   star(A,B,9+10*Math.exp(-((launch-.095)**2)/.001),gold);
  });
  if(originOnly)return;
  if(f>0)alpha(1-ease(age/.215),()=>{
   const tail=Math.max(0,f-(far?.45:.55)*(1-ease(age/.215)));
   alpha(.61,()=>{g.setLineDash([19,6,2,5]);path(arc(flight,0,f),gold,.95);g.setLineDash([])});
   ribbon(flight,tail,f,q=>23*q*q,'#bf94c13d');
   ribbon(flight,tail,f,q=>9*q,'#d9bddc');
   ribbon(flight,tail,f,q=>4*q,white);
   const [x,y]=flight(f);
   movingStar(x,y,launch);
   for(let i=1;i<=10;i++){
    const q=f-i*.032;if(q<tail)break;
    const [px,py]=flight(q);star(px,py+Math.sin(i*7)*i*1.55,i%3?1.5:3.6,i%2?gold:ice);
   }
  });
  return;
 }
 // Original sight beside the folded arms.
 if(!raised)alpha(ease(t/.055)*(1-ease((t-.14)/.24)),()=>{
  const r=12+13*ease(t/.13)+8*after;
  halo(A,B,58,blue,.48);
  for(let j=0;j<3;j++){
   const a=t*3+j*tau/3;
   circle(A,B,r,a,a+1.36,ice,1.35);
   circle(A,B,r+4,a+.1,a+.93,gold,.7);
   for(let i=0;i<4;i++){
    const q=a+.12+i*.24;
    path([r+2,r+(i?5:9)].map(d=>[A+d*Math.cos(q),B+d*Math.sin(q)]),gold,.9);
   }
  }
  star(A,B,8+9*Math.exp(-((t-.075)**2)/.001),gold);
 });
 // Mark the target before the moving stroke arrives.
 alpha(ease((t-(raised?-.035:.04))/.09)*(1-ease((age-.055)/.26)),()=>{
  g.setLineDash([8,4,1,4]);path(arc(guide,-.63,.98),gold,1.25);g.setLineDash([]);
  for(const q of [-.52,-.46,-.40,.61,.67,.73,.79]){
   const [x,y]=guide(q);path([[x-3,y-2],[x+4,y+3]],gold,.9);
  }
  circle(X,Y,23,-.45,.78,ice,1);circle(X,Y,23,2.69,3.92,ice,1);
 });
 if(!raised&&f>0)alpha(1-ease(age/.19),()=>{
  const tail=Math.max(0,f-(far?.48:.68)+.32*ease(age/.22));
  alpha(.48,()=>{g.setLineDash([19,6,2,5]);path(arc(flight,0,f),gold,.9);g.setLineDash([])});
  ribbon(flight,tail,f,u=>15*u*u,'#72ccff42');
  ribbon(flight,tail,f,u=>6*u,ice);
  ribbon(flight,tail,f,u=>2.6*u,white);
  const [x,y]=flight(f);halo(x,y,35,ice,.48);star(x,y,11,white);
  for(let i=1;i<8;i++){
   const q=f-i*.038;if(q<0)break;
   const [x,y]=flight(q);star(x,y+Math.sin(i*7)*i*1.6,i%3?1.7:3,gold);
  }
 });
 if(age<-.035)return;
 // The second arc sweeps through the intersection, leaving a tapered silver leaf.
 const open=ease((age+.035)/.068),end=-.04+1.06*open;
 const cut=raised?q=>[X+120*q+16*q*q,Y+81*q-84*q*q]:q=>[X+108*q+12*q*q,Y+61*q-74*q*q];
 alpha((1-ease((age-.055)/.245))*open,()=>{
  const start=-.84+.55*after;
  const shape=u=>Math.sin(Math.PI*u)**1.15;
  ribbon(cut,start,end,u=>(raised?58:40)*shape(u),raised?'#94669f80':'#62bfff44');
  ribbon(cut,start,end,u=>(raised?23:17)*shape(u),ice);
  ribbon(cut,start,end,u=>7*shape(u),white);
  path(arc(u=>{const [x,y]=cut(u);return [x,y-13*(1-u*u)]},start,end),gold,1.1);
  for(let i=0;i<11;i++){
   const q=.36+i*.046;if(q>end)break;
   const [x,y]=cut(q);path([[x,y-9],[x+2,y-(i%5?13:19)]],gold,1);
  }
  path(arc(guide,-.54,.95),ice,1.55);
  ribbon(guide,-.48,.94,u=>(raised?11:5)*shape(u),white);
 });
 if(age<0)return;
 if(raised){
  // A brief central flash, followed by a slower broken pressure ring.
  const spread=1-(1-cl(age/.29))**3;
  alpha(1-ease((age-.055)/.29),()=>{
   const r=21+72*spread;
   halo(X,Y,112,tint,.22+.24*flash);
   for(let j=0;j<4;j++){
    const a=j*tau/4+.24+spread*.22;
    circle(X,Y,r,a,a+.76,ice,1.8-.9*spread);
    circle(X,Y,r+5,a+.16,a+.93,gold,.9);
   }
   for(let i=0;i<16;i++){
    const a=i*2.4,d=11+spread*(50+i%4*14),len=(1-spread)*(i%3?27:58)+4;
    const ray=q=>[X+Math.cos(a)*(d+q*len),Y+.79*Math.sin(a)*(d+q*len)];
    ribbon(ray,0,1,q=>(1-q)*(i%3?2:4),i%2?gold:ice);
   }
   g.save();g.translate(X,Y+42);g.scale(1,.13);
   circle(0,0,22+spread*93,.12,2.76,gold,4);
   circle(0,0,22+spread*93,3.24,6.07,ice,4);g.restore();
  });
 }
 alpha(1-ease((age-.045)/.34),()=>{
  halo(X,Y,88,tint,raised ? .16+.17*flash : .34+.41*flash);halo(X,Y,43,ice,raised ? .48 : .8);
  const r=15+28*ease(age/.19);
  for(let j=0;j<4;j++)circle(X,Y,r,j*1.57+.27,j*1.57+1.06,gold,1.2);
  g.save();g.translate(X,Y);g.rotate(.17);
  if(raised){g.rotate(Math.PI/4);star(0,0,11+23*flash,gold);g.rotate(-Math.PI/4);star(0,0,22+46*flash,white)}else{star(0,0,17+28*flash,white);g.rotate(Math.PI/4);star(0,0,8+12*flash,gold)}g.restore();
 });
 alpha(1-ease((age-.08)/.43),()=>{
  for(let i=0;i<27;i++){
   const a=i*2.4,d=12+(30+i%8*10)*(1-(1-cl(age/.46))**3);
   const x=X+Math.cos(a)*d,y=Y+.52*Math.sin(a)*d-18*after;
   if(i%4===0)star(x,y,3.8,i%3?gold:ice);
   else path([[x,y],[x+Math.cos(a)*(3+i%7),y+Math.sin(a)*4]],i%2?ice:gold,1.25);
  }
 });
}
return {guard:effect,strike,raisedStrike:(t,far,back)=>strike(t,far,back,true),ease,
 launch:t=>strike(t-.4,false,true,true,true),movingStar};
}
