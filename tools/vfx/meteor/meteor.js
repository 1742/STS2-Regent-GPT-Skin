// Offline battle study. Reuse the selected left-leaning orbit and the v028 frame clock.
function meteorStudy(g,bg,poses,geometry,paint,fx){
 const pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin;
 const sat=x=>Math.min(1,Math.max(0,x)),r=(x,a,b)=>sat((x-a)/(b-a)),out=x=>1-(1-sat(x))**3;
 const rand=i=>{let v=S(i*87.367+1.32)*43758.54;return v-Math.floor(v)};
 const dark='#21192e',pale='#fff2bc',white='#fffff4';
 const mix=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];
 function at(x,y,a,f,fn){
  if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=sat(f);fn();g.restore()
 }
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function fill(p,c){path(p);g.closePath();g.fillStyle=c;g.fill()}
 function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function line(p,c,w){path(p);stroke(c,w)}
 function star(l,w,c){fill([[l,0],[w,w],[0,l*.66],[-w,w],[-l,0],[-w,-w],[0,-l*.66],[w,-w]],c)}
 function glow(size,c,f){
  at(0,0,0,f,()=>{let a=g.createRadialGradient(0,0,0,0,0,size);
   a.addColorStop(0,c+'ff');a.addColorStop(.26,c+'86');a.addColorStop(.63,c+'24');a.addColorStop(1,c+'00');
   g.fillStyle=a;g.fillRect(-size,-size,size*2,size*2)})
 }
 // Partition a single uneven silhouette. Shared boundaries become hot seams,
 // then the exact same slabs separate, preserving the silhouette at first contact.
 const outline=[[-102,-13],[-88,-57],[-62,-66],[-46,-89],[-8,-96],[16,-88],[39,-92],[75,-68],[84,-46],[101,-25],[97,10],[83,48],[53,74],[24,86],[-10,91],[-36,78],[-60,76],[-82,52],[-91,22]];
 const seeds=[[-66,-35],[-18,-65],[44,-51],[74,0],[37,52],[-21,55],[-68,27],[-8,-3],[24,6]];
 function clip(poly,a,b){
  const m=mix(a,b,.5),side=p=>(p[0]-m[0])*(b[0]-a[0])+(p[1]-m[1])*(b[1]-a[1]);
  const res=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],u=side(p),v=side(q);
   if(u<=0)res.push(p);if((u<=0)!==(v<=0))res.push(mix(p,q,u/(u-v)))
  });return res
 }
 const slabs=seeds.map(s=>seeds.reduce((p,b)=>s===b?p:clip(p,s,b),outline));
 function rail(o,t){
  at(0,0,0,r(t,78,111)*(1-r(t,295,735)),()=>{
   g.beginPath();g.ellipse(o.cx,o.cy,o.a,o.b,o.angle,0,tau);stroke('#20172d',4);stroke('#f4efff',1.8);
   for(let i=0;i<240;i++){
    const a=tau*i/240;
    at(...o.point(a),o.tangent(a),i%5?.5:1,()=>{line([[0,4],[0,i%5?7:12]],white,1.2);if(i%15===0)star(8,2,white)})
   }
  })
 }
 const orbits=[false,true].map(far=>{
  const o=geometry(far,true);let hit=o.end,start=o.end;
  while(Math.hypot(o.point(hit)[0]-o.x,o.point(hit)[1]-o.y)<77)hit-=.0005;
  while(start>o.end-pi&&o.point(start)[1]>20&&S(o.tangent(start))>0)start-=.002;
  return {...o,start,hit}
 });
 const art=paint({g,at,fill,line,star,glow,r,out,rand,slabs,seeds,mix});
 return function draw(t,far=false,number=true,overview=false,night=true,exportLayer=false){
  const wall=t;t=fx.clock(wall);
  // v017 compresses the approach only. Contact and recovery keep their clocks.
  const flight=t<270?(t-110)*270/160:t;
  const gain=.56;
  const o=orbits[+far],u=t-270,q=r(flight,0,270),a=o.start+(o.hit-o.start)*(.74*q+.26*q**4);
  const [x,y]=o.point(a),angle=o.tangent(a),turn=-.61+.81*q;
  const active=t>=0&&u<960;
  if(!exportLayer){
   g.save();g.fillStyle='#101320';g.fillRect(0,0,1280,720);
   if(overview){g.translate(640,360);g.scale(.51,.51);g.translate(-o.cx,-o.cy)}
   g.drawImage(bg,0,0);if(!overview)fx.camera(g,bg,wall);
   g.save();
   if(!overview){path([[0,55],[1280,55],[1280,544],[880,544],[880,566],[305,566],[305,720],[0,720]]);g.clip()}
   if(active)art.sky(t,night);
   rail(o,t);
   // v028 closes at frame 18 and sheds sparks at 25. Ease back to normal speed.
   const poseFrame=10*r(t,0,15)+8*r(t,15,45)+7*r(t,45,70)+7*r(t,70,270)+Math.max(0,t-270)/20;
   const i=Math.min(68,Math.round(poseFrame));
   if(active)fx.illuminate(g,o,a,x,y,angle,flight,false,gain);
   fx.actor(g,poses,i,x,y,wall<270?flight:wall,gain);
  }else{
   fx.illuminate(g,o,a,x,y,angle,flight,false,gain);
  }
  if(active){
   if(!exportLayer)at(350,330,0,r(t,15,45)*(1-r(t,60,113)),()=>glow(119,'#ffcd7d',.17));
   if(u>=0)at(o.x,o.y+34,0,1,()=>{
    art.ground(u,far);
    if(art.plumes)art.plumes(u);
    else for(const side of [-1,1])for(let j=0;j<5;j++){
     const seed=j+side*11,age=r(u,24+j*13,550+rand(seed+47)*290),p=out(age);
     art.cloud(side*(32+p*(93+j*30)), -7-p*(11+45*rand(seed))-age*(22+47*rand(seed+9)),
      (14+34*p)*(1+.28*C(seed*4))*(1-.5*r(age,.52,1)),side,age,seed,r(age,0,.07)*(1-r(age,.36,1)))
    }
   });
   if(u<350)art.trail(o,a,flight);
   if(u<110)at(x,y,angle,r(flight,10,62)*(1-r(u,5,52)),()=>art.bow());
   if(u<0)at(x,y,turn,r(flight,10,62),art.moon);
   else{
    art.collapse(u,x,y,turn,o);
    at(o.x,o.y,0,1,()=>art.impact(u))
   }
   fx.illuminate(g,o,a,x,y,angle,flight,true,gain);
  }
  if(exportLayer)return {x,y,angle,targetX:o.x,targetY:o.y};
  g.restore();
  if(!overview){
   // Keep the actual bars on top. No health changes are simulated.
   g.drawImage(bg,743,456,148,18,743,456,148,18);
   g.drawImage(bg,951,477,148,18,951,477,148,18)
  }else{
   g.strokeStyle='#b5b6cb';g.lineWidth=2;g.strokeRect(0,0,1280,720);
   at(o.cx,o.cy,0,1,()=>star(14,3,white))
  }
  if(number&&wall>=180)at(o.x+14,o.y-50-51*out(r(wall,180,370)),0,1-r(wall,460,710),()=>{
   g.font='bold 55px Georgia';g.textAlign='center';g.lineWidth=7;g.strokeStyle=dark;g.strokeText('6',0,0);g.fillStyle=wall<220?'#ff7960':pale;g.fillText('6',0,0)
  });
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=meteorStudy;
