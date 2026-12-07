// v019. All motion uses the held impact clock. The original nine rock
// polygons stay joined until the compression front reaches each centroid.
function crushMeteor(ctx,alternateSpray=null){
 const base=typeof module==='undefined'?paintedMeteor:require('./paint-v011.js');
 const {g,at,fill,r,rand,seeds}=ctx;
 const ink='#34273e',shade='#64526e',violet='#a890b6',rose='#eac9d0',cream='#ffe3ae',white='#fff8ea';
 const art=base(ctx,spray,true);
 const sink=u=>u*.44+.0021*u*u;
 const trail=art.trail;
 art.trail=(o,a,t)=>{
  const u=t-270;
  if(u<0)return trail(o,a,t);
  const d=sink(Math.min(u,102));
  at(d*.55,d,0,1-r(u,65,158),()=>trail(o,a,t))
 };
 // One ballistic flight, one low rebound, then friction. Heights are measured
 // above the local ground plane. Keep angular motion tied to the bounce.
 function flight(age,duration,start,lift,reach){
  const p=r(age,0,duration),b=r(age-duration,0,duration*.29),s=r(age-duration*1.29,0,165);
  return {x:reach*(p+.19*b+.061*(1-(1-s)**2)),
   h:start*(1-p)+4*lift*p*(1-p)+.32*lift*b*(1-b),spin:p+.22*b+.035*s}
 }
 function shadow(x,y,w,h,opacity){
  at(x,y,0,opacity/(1+h/80),()=>{g.fillStyle=ink;g.beginPath();g.ellipse(0,0,w,3+w*.055,0,0,Math.PI*2);g.fill()})
 }
 art.collapse=(u,x,y,turn,o)=>{
  const floor=o.y+34,c=Math.cos(turn),s=Math.sin(turn);
  g.save();g.beginPath();g.rect(o.x-650,floor-530,1300,542);g.clip();
  seeds.forEach(([sx,sy],j)=>{
   const dx=c*sx-s*sy,dy=s*sx+c*sy;
   const delay=19+(72-dy)*.64,age=u-delay,press=Math.min(u,delay);
   const down=sink(press);
   const X=x+dx+down*.55,Y=y+dy+down,side=dx<0?-1:1;
   const heat=r(u,delay-48,delay-12)*(1-r(age,10,177));
   const duration=280+rand(j+17)*138,reach=side*(94+rand(j+43)*158)+32;
   const lift=[65,102,54,118,55,38,47,27,42][j];
   const p=r(age,0,duration),size=1-(j>=7 ? .7 : .48)*(1-(1-p)**3);
   const rest=floor-17+5*Math.sin(j*7),f=flight(age,duration,rest-Y,lift,reach);
   const px=X+f.x,py=rest-f.h,alpha=1-r(age,duration*1.26,duration*1.29+192);
   if(age>0)shadow(px,floor,31*size,f.h,.46*alpha*r(age,0,65));
   at(px,py,turn+side*f.spin*(2.1+rand(j)*3),alpha,()=>{
    g.scale(size,size);g.translate(-sx,-sy);art.slab(j,heat)
   })
  });
  g.restore()
 };
 function facet(len,w,bright,seed){
  const k=.45+.36*rand(seed+50),tip=[len,0],back=[-len*.31,w*.32],top=[len*(k-.48),-w],bottom=[len*.21,w*.71],mid=[len*.13,-w*.08];
  fill([back,top,tip,bottom],ink);
  fill([back,top,[len*.92,0],mid],bright?white:violet);
  fill([mid,[len*.92,0],bottom],bright?rose:shade);
  fill([top,tip,[len*.23,-w*.32]],bright?cream:rose);
  fill([back,mid,bottom],bright?violet:shade)
 }
 function spray(u){
  if(alternateSpray)return alternateSpray(u,flight,shadow);
  // The first sheet of splinters is already visible on the held contact frame.
  at(0,32,0,1-r(u,32,160),()=>{
   fill([[-149,1],[-36,-9],[-70,-24],[4,-10],[104,-31],[48,-6],[157,0],[9,8]],ink);
   fill([[-136,0],[-14,-6],[-40,-16],[3,-7],[84,-24],[35,-3],[128,0],[2,5]],white)
  });
  // Large wedges tip out of the crushed base, then tumble independently.
  for(let i=0;i<16;i++){
   const side=i%2?1:-1,age=u-(i<4?-12:12+(i%6)*14),duration=223+rand(i+6)*133;
   if(age<0)continue;
   const len=46+rand(i+12)*77,w=10+rand(i+29)*21;
   const lift=(i%5===0?122:37)+rand(i+41)*46;
   const f=flight(age,duration,0,lift,143+rand(i+75)*139);
   const alpha=1-r(age,duration*.96,duration*1.32+94),size=(.58+.42*r(age,0,36))*(1-.74*r(age,53,duration));
   const x=side*(12+f.x)+17*f.spin,y=31+Math.sin(i*5)*5;
   const tilt=.18+rand(i+9)*.97;
   shadow(x,y,len*size*.38,f.h,.4*alpha);
   at(x,y-f.h-5,0,alpha,()=>{
    g.save();g.beginPath();g.rect(-250,-330,500,f.h+344);g.clip();
    g.scale(side*size,size);g.rotate(-tilt+f.spin*(tilt+(i%3===0?-Math.PI:Math.PI)));
    facet(len,w,true,i);g.restore()
   })
  }
  // Fast, low spray outruns the heavy pieces. Vary aspect and depth by chip.
  for(let i=0;i<84;i++){
   const side=i%2?1:-1,age=u+(i<30?17:-22-(i%9)*9);
   if(age<0)continue;
   const duration=145+rand(i+83)*175,h=10+rand(i+61)**2*(i%7?57:138);
   const f=flight(age,duration,0,h,164+rand(i+19)*236);
   const x=side*(12+f.x)+22*f.spin,y=31+Math.sin(i*4)*11;
   const alpha=r(age,0,12)*(1-r(age,duration*.66,duration*1.3+51));
   at(x,y-f.h,0,alpha,()=>{
    g.scale(side,1);g.rotate(-.16+Math.sin(i*3)*.24+f.spin*(rand(i+99)-.5)*4);
    facet((10+rand(i+9)*27)*(1-.62*r(age,25,duration)),2+rand(i+29)*6,i%4!==0,i)
   })
  }
 }
 // Allow other impacts to reuse the v021 contact layer without the meteor body.
 if(alternateSpray)art.crystalBurst=spray;
 return art
}
if(typeof module!=='undefined')module.exports=crushMeteor;
