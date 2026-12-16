// Photon Cut / Gamma Blast. All times are relative to the start of v028.
function rift(g,bg,poses,make,layersOnly=false){
 const light=(typeof module==='undefined'?impactStudy:require('../shared/impact.js'))(make,{},true,()=>{});
 const plate=make(1280,720),p=plate.getContext('2d'),labels=make(1280,720),hctx=labels.getContext('2d');
 const hud=[[742,456,150,49],[950,476,150,47],[790,302,50,48],[982,323,83,44],[240,492,160,25]];
 if(bg)p.drawImage(bg,0,0);
 // Remove labels from the displacement source. Restore them once, above the effect.
 for(const [x,y,w,h] of hud){
  const src=p.getImageData(x,y,w,h),clean=p.getImageData(x,y,w,h),glyph=hctx.createImageData(w,h);
  const patch=p.getImageData(560,y,w,h),mask=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=4*(j*w+i);
   if(Math.max(src.data[k],src.data[k+1],src.data[k+2])<95)continue;
   for(let v=Math.max(0,j-2);v<=Math.min(h-1,j+2);v++)
    for(let u=Math.max(0,i-2);u<=Math.min(w-1,i+2);u++)mask[v*w+u]=1;
  }
  for(let i=0;i<mask.length;i++)if(mask[i]){
   glyph.data.set(src.data.subarray(4*i,4*i+4),4*i);
   clean.data.set(patch.data.subarray(4*i,4*i+4),4*i)
  }
  p.putImageData(clean,x,y);hctx.putImageData(glyph,x,y)
 }
 const original=new Uint32Array(p.getImageData(0,0,1280,720).data.buffer);
 const tile=make(360,360),tc=tile.getContext('2d'),pixels=tc.createImageData(360,360),dst=new Uint32Array(pixels.data.buffer);
 const pi=Math.PI,a=.48,white='#fffef0',gold='#ffc65b',ice='#8deaff',ink='#231931';
 const r=(t,l,h)=>Math.max(0,Math.min(1,(t-l)/(h-l))),out=x=>1-(1-x)**3,smooth=x=>x*x*(3-2*x);
 const rand=i=>{const v=Math.sin(i*74.31+2)*45332.23;return v-Math.floor(v)};
 function at(x,y,angle,opacity,fn){
  if(opacity<=0)return;
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=Math.min(1,opacity);fn();g.restore()
 }
 function poly(c,...pts){
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);
  g.closePath();g.fillStyle=c;g.fill()
 }
 function edge(c,x,y,l,w,skew=0){
  poly(c,[x-l,y-skew],[x,y-w],[x+l,y+skew],[x,y+w])
 }
 function glow(x,y,w,h,c,f){
  at(x,y,0,f,()=>{g.scale(w,h);const d=g.createRadialGradient(0,0,0,0,0,1);
   d.addColorStop(0,c);d.addColorStop(.28,c+'66');d.addColorStop(1,c+'00');
   g.fillStyle=d;g.fillRect(-1,-1,2,2)})
 }
 function displace(x,y,d,angle=a){
  if(d<.1)return;
  const C=Math.cos(angle),S=Math.sin(angle);
  // Sample a smoothly varying translation, avoiding a double image at the boundary.
  for(let j=-180,k=0;j<180;j++)for(let i=-180;i<180;i++,k++){
   const weight=1-smooth(r(Math.sqrt(i*i+j*j),81,177));
   const delta=(j*C-i*S>0?1:-1)*weight*d;
   dst[k]=original[(y+j+Math.round(delta*S))*1280+x+i+Math.round(delta*C)]
  }
  tc.putImageData(pixels,0,0);g.drawImage(tile,x-180,y-180)
 }
 function palm(t,X,Y){
  const x=350,y=332,angle=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y);
  const k=r(t,20,75)*(1-r(t,145,312)),f=r(t,78,127);
  at(x,y,angle,k,()=>{
   glow(0,0,86,74,gold,.56);glow(0,0,38,32,ice,.72);
   const end=L*out(f),start=end*r(t,145,200);
   if(end>start)at(0,0,0,1-r(t,135,208),()=>{
    poly(gold,[start,0],[end,-2.8],[end,2.8]);poly(white,[start,-1],[end,-1],[end,1],[start,1]);
    glow(end,0,48,17,white,.72)
   });
   edge(white,0,0,64,3);edge(white,0,0,4,31);
   g.beginPath();g.arc(0,0,8+5*f,0,2*pi);g.fillStyle=white;g.fill();
   for(let i=0;i<13;i++){
    const q=1-r(t,15+rand(i)*32,87+rand(i)*28);
    at(0,0,i*2.4,q,()=>edge(i%2?gold:ice,18+q*(24+45*rand(i+4)),0,10*q,1.3))
   }
  })
 }
 function cut(t,u,open){
  const mark=out(r(t,110,172)),fade=1-smooth(r(u,204,612));
  at(0,0,0,mark*fade,()=>{
   // Needle-thin score, then a long asymmetrical aperture with two opposed lips.
   const m=mark*(1-.42*r(u,210,620));
   glow(0,0,470*m,12+open*87,gold,.34+.34*open);
   poly(ink,[-940*m,0],[0,-3],[440*m,0],[0,3]);
   poly(white,[-940*m,0],[0,-1.15],[440*m,0],[0,1.15]);
   edge(ice,-180*m,2,236*m,.7);edge(gold,86*m,-2,162*m,.8);
   if(open>.002)at(0,0,0,1,()=>{
    g.scale(1,open);
    poly(ink,[-916,0],[-302,-21],[-65,-47],[32,-44],[248,0],[71,38],[-22,46],[-280,21]);
    poly(gold,[-900,0],[-253,-20],[-42,-42],[22,-38],[243,0],[-24,32]);
    poly(ice,[-710,0],[-33,8],[242,0],[49,35],[-22,41]);
    poly('#51446d',[-610,0],[-58,-32],[219,0],[13,30],[-88,23]);
    poly('#fff0ae',[-824,0],[-46,-26],[19,-21],[228,0],[22,23],[-109,15]);
    poly(white,[-780,0],[-112,-11],[-26,-23],[82,-11],[236,0],[16,19],[-82,10]);
    poly(white,[-610,-12],[-208,-31],[-74,-48],[-203,-26]);
    poly(ice,[-397,22],[-57,49],[31,44],[-65,43]);
    poly(gold,[49,-45],[129,-27],[277,-12],[127,-32]);
    poly(white,[40,35],[183,18],[291,10],[189,16]);
    for(let i=0;i<33;i++){
     const x=-590+rand(i)*850,side=i%2?1:-1,y=side*(14+33*(1-Math.abs(x)/670)+rand(i+2)*19);
     edge(i%3?side>0?ice:gold:white,x,y,5+rand(i+42)*66,.5+rand(i+9)*1.4,-Math.sign(x)*side*rand(i+3)*6)
    }
   });
   const flash=r(t,154,180)*(1-r(u,22,125));
   glow(0,0,182,137,white,flash*.64);
   at(0,0,-.59,flash,()=>{edge(white,0,0,16,118);edge(white,0,0,92,5)});
   const seal=r(u,112,145)*(1-r(u,145,247));
   glow(0,0,245,19,ice,.68*seal);
   edge(white,0,0,165*seal,2.5*seal)
  });
  if(u<0)return;
  for(let i=0;i<62;i++){
   const q=r(u,rand(i)*46,230+rand(i+41)*420),k=out(q),side=i%2?1:-1;
   const x=(rand(i+6)-.56)*260-side*(60+350*rand(i+1))*k,y=side*(12+(16+93*rand(i+19))*k)+33*q*q;
   const len=(4+rand(i+15)**3*38)*(1-q*.8),w=.8+rand(i+32)**3*4;
   at(x,y,side*(rand(i+11)-.55)*(.38+q),r(q,0,.06)*(1-r(q,.31,1)),()=>{
    poly(side>0?ice:gold,[-len,0],[len*.18,-w],[len,0],[0,w]);
    poly(white,[-len,0],[len*.18,-w],[len*.6,0])
   })
  }
 }
 // Export only the transparent artwork. Game displacement samples the live scene.
 if(!bg||layersOnly)return {plate,labels,displace,palm,cut:u=>cut(175+u,u,out(r(u,-13,13))*(1-smooth(r(u,26,148))))};
 return function draw(t,far=false,shift=true,shake=true){
  const X=far?1024:814,Y=far?422:405;
  const u=t-175-Math.min(43,Math.max(0,t-188)),open=out(r(u,-13,13))*(1-smooth(r(u,26,148)));
  // Let the gap close before the two halves slide back together.
  const shear=27*out(r(u,-8,45))*(1-smooth(r(u,139,302)));
  const j=shake&&t>=175?10*Math.exp(-(t-175)/53)*Math.cos((t-175)*.09):0;
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  g.translate(Math.round(j*.56),Math.round(-j*.8));
  g.drawImage(plate,0,55,1280,1,0,41,1280,14);
  g.drawImage(plate,0,543,1280,1,0,544,1280,14);
  g.drawImage(plate,0,55,1,489,-12,55,12,489);
  g.drawImage(plate,1279,55,1,489,1280,55,12,489);
  g.drawImage(plate,0,55,1280,489,0,55,1280,489);
  if(shift)displace(X,Y,shear);
  const night=r(t,28,145)*(1-r(u,74,385));
  g.fillStyle='rgba(15,10,34,'+night*.41+')';g.fillRect(-15,40,1310,520);
  const h=t-Math.min(43,Math.max(0,t-188)),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,X,Y,t<175?Math.max(0,t*1.52):270+u,.78);
  palm(t,X,Y);at(X,Y,a,1,()=>cut(t,u,open));
  g.restore();
  g.drawImage(labels,0,0)
 }
}
if(typeof module!=='undefined')module.exports=rift;
