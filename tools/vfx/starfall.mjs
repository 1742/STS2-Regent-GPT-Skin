import assert from 'node:assert/strict';

// Sprite coordinates are measured on a 768-unit square proof of the atlas.
// Each sprite has its own centre and bounds, independent of the other three.
export async function starfall(g,loadImage,C){
 const sheet=await loadImage('assets/vfx/strike/v002/atlas.png');
 assert.equal(sheet.width,sheet.height);
 const k=sheet.width/768,pi=Math.PI,tau=2*pi;
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const out=x=>1-(1-clamp(x))**3;
 const gold='#ffdf88',ice='#bcefff',white='#fffdf1';
 function sprite(x,y,w,h,cx,cy){
  const img=C(w*2,h*2);
  img.getContext('2d').drawImage(sheet,x*k,y*k,w*k,h*k,0,0,w*2,h*2);
  return (size)=>g.drawImage(img,-cx*size/w,-cy*size/w,size,h*size/w);
 }
 const dial=sprite(12,0,358,343,184,174),burst=sprite(0,344,379,410,187,199);
 const rim=sprite(380,341,388,402,188,197);
 function layer(x,y,angle,sx,sy,a,fn){
  if(a<=0||!sx||!sy)return;
  g.save();g.globalAlpha*=clamp(a);g.translate(x,y);g.rotate(angle);g.scale(sx,sy);fn();g.restore();
 }
 function glow(x,y,r,c,a){
  if(a<=0)return;
  const h=g.createRadialGradient(x,y,0,x,y,r);
  h.addColorStop(0,c);h.addColorStop(.28,c+'77');h.addColorStop(1,c+'00');
  g.save();g.globalAlpha*=clamp(a);g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
 }
 function line(points,c,w=1,fill=false){
  g.beginPath();for(const p of points)g.lineTo(...p);
  if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 }
 function ring(r,a,b,c,w){g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function flare(r,c){
  line([[0,-r],[r*.065,-r*.1],[r*.74,0],[r*.065,r*.1],[0,r],[-r*.065,r*.1],[-r*.74,0],[-r*.065,-r*.1]],c,1,true);
 }
 function marks(r,spin){
  for(let i=0;i<4;i++){
   const a=spin+i*pi/2;
   ring(r,a,a+1.14,gold,1.25);ring(r+5,a+.22,a+1.3,ice,.75);
   for(let j=0;j<9;j++){
    const q=a+j*.11,d=r+(j%4?3:8);
    line([[r*Math.cos(q),r*Math.sin(q)],[d*Math.cos(q),d*Math.sin(q)]],gold,1);
   }
  }
 }
 // Bend the painted tail along the flight curve, keeping the head on the target.
 function comet(curve,f,len,height,a){
  const n=112;
  for(let i=0;i<n;i++){
   const u=i/n,q=f+(u-.884)*len;
   const [x,y]=curve(q),[xx,yy]=curve(q+len/n);
   const w=Math.hypot(xx-x,yy-y);
   layer(x,y,Math.atan2(yy-y,xx-x),1,1,a,()=>{
    g.drawImage(sheet,(376+388*u)*k,88*k,388*k/n,181*k,0,-96*height/181,w+.55,height);
   });
  }
 }
 return function paint(t,far,back){
  if(t<0||t>=.96)return;
  const X=far?1030:819,Y=far?420:406,A=401,B=346;
  const age=t-.2,charge=out(t/.112),release=smooth((t-.105)/.085);
  const f=clamp((t-.092)/.108)**1.42,fade=1-smooth((age-.065)/.36);
  const flash=Math.exp(-((age-.018)**2)/.00145),expand=out(age/.34);
  const curve=u=>[A+(X-A)*u,B+(Y-B)*u-4*(far?163:81)*u*(1-u)];
  if(back){
   layer(315,486,0,1,.13,charge*fade*.8,()=>{
    glow(0,0,116,'#6cbbff',.63);marks(83,t*2);ring(68,0,tau,gold,1.6);
   });
   glow(356,352,112,'#74baff',charge*fade*.37);
   return;
  }
  // Inclined brass instrument opens edge-on, locks, then breaks into a spinning rim.
  const spin=-1.14+charge*1.02+age*.44;
  layer(A,B,-.22,.24+.39*charge,.38+.62*charge,charge*fade,()=>{
   glow(0,0,104,'#578bff',.52);
   marks(79,-spin+t*1.6);
   layer(0,0,spin,1,1,1-smooth((age-.01)/.18),()=>dial(144));
   layer(0,0,-t*2,1,1,smooth(age/.1),()=>rim(166+expand*32));
  });
  glow(A,B,45+release*24,ice,charge*fade);
  layer(A,B,.18,1,1,charge*fade,()=>flare(14+release*22,white));
  // Thin construction arc and gold graduations outlast the bright moving brush.
  layer(0,0,0,1,1,charge*fade,()=>{
   const end=Math.min(1,f+.12);
   g.setLineDash([21,4,2,5]);line(Array.from({length:101},(_,i)=>curve(end*i/100)),gold,1.1);g.setLineDash([]);
   for(let i=1;i<40*end;i++){
    const [x,y]=curve(i/40);if(i%9<4)line([[x,y-3],[x+2,y+(i%3?3:8)]],ice,.8);
   }
  });
  if(t>.09&&age<.22){
   const tail=Math.min(f+.025,far?.53:.73)*(1-.88*smooth((age-.035)/.19));
   comet(curve,f,tail,(48+61*release)*(1-.62*smooth(age/.22)),1-smooth((age-.04)/.18));
   const [x,y]=curve(f);glow(x,y,49,ice,.8*fade);
   layer(x,y,.2,1,1,fade,()=>flare(19,white));
  }
  if(age<0)return;
  // A short white impact, a larger ink silhouette, then independently drifting debris.
  const bloom=.59+.41*out(age/.029)+.19*smooth((age-.07)/.24);
  const linger=1-smooth((age-.085)/.33),dust=1-smooth((age-.19)/.55);
  layer(X,Y+44,0,1,.13,linger,()=>{
   glow(0,0,114,'#87dfff',.85);ring(42+expand*83,0,tau,gold,3);
   ring(33+expand*78,0,tau,ice,1.6);
  });
  glow(X,Y,117,'#529bff',linger*.62);
  layer(X,Y,-.65+expand*.91,1,.89,1-smooth((age-.11)/.36),()=>rim(150+expand*121));
  layer(X,Y,-.27+.34*expand,bloom,bloom,linger,()=>burst(222));
  // Detached engraved fragments tumble away on separate paths.
  for(let i=0;i<14;i++){
   const a=i*2.4+.43,r=39+(54+i%5*15)*out(age/(.32+.025*(i%4)));
   const size=(12+i%4*6)*(1-.64*expand);
   const x=X+r*Math.cos(a),y=Y+r*.7*Math.sin(a)-23*expand+55*age*age;
   layer(x,y,a+age*(i%2?5:-6),1,1,dust*smooth(age/.05),()=>{
    const [sx,sy,w,h]=[[605,377,54,25],[686,419,38,39],[542,350,31,25],[695,652,51,34]][i%4];
    g.drawImage(sheet,sx*k,sy*k,w*k,h*k,-size/2,-size*h/w/2,size,size*h/w);
   });
  }
  for(let i=0;i<40;i++){
   const a=i*2.4,r=15+(58+i%7*15)*out(age/.43);
   const x=X+r*Math.cos(a),y=Y+.66*r*Math.sin(a)-17*expand+age*age*36;
   layer(x,y,a,1,1,dust*(.7+.3*Math.cos(29*age+i)),()=>{
    if(i%5===0)flare(4+i%7,gold);
    else line([[0,0],[2+(1-expand)*(i%9+8),0]],i%2?gold:ice,1.6);
   });
  }
  glow(X,Y,85,white,flash*.83);
  layer(X,Y,.13,1,1,linger,()=>{flare(28+54*flash,white);ring(22+expand*54,.4,2.4,gold,1.3)});
 };
}
