// Seconds. One pair on opposite membranes represents one free play.
function voidScene(g,make,wing,orbit,growth,images,falling=false,bake=null){
 const {arena,blade,idle,...clips}=images;
 const scene=!bake&&!images.wingsOnly;
 const swords=scene&&orbit(g,arena,null,null),tex=scene&&growth(make,arena,null,blade,null)(g).project(1.6);
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f;
 const ease=x=>(x=clamp(x),x*x*(3-2*x)),tau=Math.PI*2;
 const layer=make(1300,960),w=layer.getContext('2d');
 let seed=73;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const dust=Array.from({length:350},()=>[rnd(),rnd(),rnd(),rnd()]);
 function glow(c,x,y,r,col){
  const f=c.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const cycleCharge=t=>2*ease((t-2.55)/.54)-ease((t-5.1)/.34)-ease((t-7.34)/.34)+2*ease((t-9.7)/.56);
 function pose(t,charge,cast,side){
  const breath=Math.sin(t*tau/4.6+side*.16),lit=clamp(charge);
  const open=ease((cast-.23)/.47),hold=1-ease((cast-1.01)/.69);
  const reveal=ease((cast-.21)/.16),night=ease((cast-.59)/.47);
  const arm=mix(.65+.14*lit+.019*breath,open,hold);
  const fan=mix(.55+.21*lit+.016*breath,ease((cast-.31)/.41),hold);
  return {breath,lit,arm,fan,reveal,night}
 }
 function rain(t,count,side,sign){
  // Sample the actual rim at birth. Detached motes keep falling even
  // when the wing opens, and seeking reproduces the same trajectories.
  for(let i=0;i<72;i++){
   const [u,v,h,z]=dust[i+(side<0?0:96)],life=.85+v*1.15;
   const clock=t/life+u,turn=Math.floor(clock),f=clock-turn,birth=t-life*f;
   const auto=count===null;
   const b=pose(birth,auto?cycleCharge(birth):count,auto?birth:10,side);
   if(!b.night)continue;
   const along=(h+turn*.381966)%1;
   const [px,py]=wing.rim(side<0,b.fan,b.breath*.48).point(i%4,along);
   const x=sign*px+f*(18*Math.sin(i*13+turn)+7*Math.sin(t*3+i));
   const y=(side<0?1:.94)*py-3+10*(Math.sin(t*1.55)-Math.sin(birth*1.55))+(60+85*z)*(.55*f+.45*f*f);
   const alpha=b.night*(.48+.52*b.lit)*ease(f/.09)*(1-ease((f-.27)/.73));
   g.globalAlpha=alpha*(.81+.19*Math.sin(t*5+i));
   const r=(1.6+2.3*z)*(1-.4*f);
   if(i%7===0){
    glow(g,x,y,r*4,'#b799ff88');g.fillStyle='#fff3cb';
    g.beginPath();
    for(let k=0;k<8;k++){
     const a=k*Math.PI/4,d=k%2?.24:1;
     g.lineTo(x+r*1.55*d*Math.cos(a),y+r*2.6*d*Math.sin(a))
    }
    g.fill()
   }else{
    g.fillStyle=z>.78?'#fff2cd':h>.5?'#ded8ff':'#b09aea';
    g.beginPath();g.arc(x,y,r,0,tau);g.fill()
   }
  }
 }
 function paint(t,charge,cast,side,count,spread){
  const p=pose(t,charge,cast,side);
  const {breath,lit,reveal,night}=p;
  const arm=mix(p.arm,1,spread),fan=mix(p.fan,1,spread);
  const drift=Math.sin(t*.48+side);
  w.clearRect(0,0,1300,960);
  const sky={
   web(c,{wrist,ends,lerp,star}){
    c.save();c.globalAlpha*=night;
    const grad=c.createLinearGradient(...wrist,...ends[2]);
    grad.addColorStop(0,'#463c69');grad.addColorStop(.34,'#15112d');
    grad.addColorStop(.7,'#24193e');grad.addColorStop(1,'#745b98');
    c.fillStyle=grad;c.fillRect(images.paintWing?-260:-30,-400,images.paintWing?910:680,images.paintWing?860:740);
    const [x,y]=wrist;
    c.translate(x,y);c.scale(.47+.53*fan,.65+.35*arm);
    glow(c,27+drift*16,135,154,'#7854cf75');
    glow(c,-95,240+breath*6,95,'#5687c654');
    // Broken, overlapping bands drift under the ribs.
    for(let k=0;k<7;k++){
     c.save();c.translate(0,drift*9+k*7);c.beginPath();c.moveTo(-330,345);
     c.bezierCurveTo(-96,283,-113,89,51,110);
     c.bezierCurveTo(125,116,180,58,240,-20);
     c.bezierCurveTo(85,187,25,76,-61,203+k*3);
     c.lineTo(-120,254);c.closePath();c.fillStyle=k%2?'#b490ff1e':'#8488fa21';c.fill();c.restore()
    }
    for(const [u,v,h,z] of dust){
     const px=u*600-310+drift*(6+h*16),py=v*485-20;
     c.fillStyle=z>.8?'#ffe8ae':'#c6dbff';
     c.save();c.globalAlpha*= (.42+.58*lit)*(.7+.3*Math.sin(t*1.8+u*42));
     if(h>.94)star(c,px,py,4.6);else c.fillRect(px,py,1+h*2,1+h*2);
     c.restore()
    }
    c.restore()
   },
   lights(c,{wrist,base,ends,lerp,star,tip}){
    c.save();c.globalAlpha*=night;
    const p=(u,v)=>lerp(wrist,lerp(base,ends[0],u),v);
    const nodes=[p(.47,.81),p(.94,.57),p(.74,.94),p(.60,.32)];
    const path=[p(.04,.85),nodes[0],p(.72,.48),nodes[1],p(.85,.76),nodes[2],p(.51,.64),nodes[3]];
    if(bake)bake.points.push(...path.flatMap(([x,y])=>side<0?[-30-x,12+y]:[3+.91*x,14+.94*y]));
    if(!bake){
    c.beginPath();path.slice(0,charge>2?8:5).forEach(q=>c.lineTo(...q));
    c.strokeStyle=lit?'#e0daffdf':'#a39ac661';c.lineWidth=2;c.stroke();
    c.fillStyle='#dedafa';for(const i of [0,2,4])star(c,...path[i],5);
    nodes.forEach(([x,y],i)=>{
     const a=clamp(charge-i);if(!a)return;
     c.save();c.globalAlpha*=a;
     glow(c,x,y,56,'#9481ffff');glow(c,x,y,31,'#ffdc84ee');
     c.fillStyle='#fff2ad';star(c,x,y,27+2*breath);
     c.fillStyle='white';star(c,x,y,19);c.restore()
    });
    }
    if(lit){c.save();c.globalAlpha*=lit*.7;c.strokeStyle='#dceaff';c.lineWidth=3;c.beginPath();c.moveTo(...tip);c.lineTo(...wrist);c.stroke();glow(c,...wrist,45,'#b5ccff94');c.restore()}
    c.restore()
   }
  };
  // A guard can supply its own joint motion while using only the nebula material.
  if(images.paintWing){images.paintWing(side,sky);return}
  wing(w,650,400,side,arm,fan,breath*.48,reveal,lit,sky);
  // Feather only the outer fringe, leaving the shoulder solid.
  const sign=side<0?-1:.91,edge=125+439*fan;
  w.save();w.translate(650,400);w.scale(sign,1);
  w.globalCompositeOperation='destination-in';
  const fade=w.createLinearGradient(edge*.78,0,edge+8,0);
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'#ffffff12');
  w.fillStyle=fade;w.fillRect(-800,-500,1700,1100);w.restore();
  g.save();g.translate(side<0?-30:3,side<0?12:14);
  g.globalAlpha=1-night*(.15-.15*lit);g.drawImage(layer,-650,-400);
  if(bake){bake.fan=fan;g.restore();return}
  if(falling)rain(t,count,side,sign);
  else for(const [u,v,h,z] of dust.slice(0,26)){
   const f=(u+t*.24)%1;
   g.globalAlpha=night*Math.sin(Math.PI*f)*(.35+.53*lit);
   g.fillStyle=h>.7?'#fff1c5':'#b8a3fe';
   g.fillRect(sign*(edge-36+f*87+v*23),114-109*fan-z*74-f*84,h*5+1,h*5+1)
  }
  g.restore()
 }
 if(!scene)return (t,charge,cast,spread)=>{
  if(bake)bake.points=[];
  for(const side of [1,-1])paint(t,charge,cast,side,charge,spread)
 };
 return function draw(t,{count=null,motion='auto',five=false,zoom=false,spend=false}={}){
  const auto=count===null,cast=auto?t:10;
  const charge=auto?cycleCharge(t):Math.max(0,count-(spend?ease((t%3-.48)/.36):0));
  let name=motion,a=t%3;
  if(auto||motion==='auto'){
   name='idle';
   for(const [start,key,len] of [[0,'power',2],[4.75,'attack',1.38],[7,'guard',1.28],[10.7,'sweep',.9]])
    if(t>=start&&t<start+len&&(auto||key!=='power')){name=key;a=t-start}
  }
  // An ordinary power in Void Form fans the existing wings without
  // replaying the initial fade or replacing the active constellation.
  const spread=!auto&&name==='power'?ease((a-.23)/.49)*(1-ease((a-1.01)/.68)):0;
  function actor(){
   g.save();g.translate(309,488);g.scale(.27334,.27334);
   g.save();g.translate(0,-535-10*Math.sin(t*1.55));
   for(const side of [1,-1])paint(t,charge,cast,side,count,spread);
   g.restore();
   const i=Math.floor(a*25+1e-6),len={power:50,attack:35,guard:32,skill:35,sweep:23}[name];
   if(i<len)g.drawImage(clips[name],i%8*352,Math.floor(i/8)*256,352,256,-704,-896,1408,1024);
   else{
    const k=Math.floor(t*20)%480,j=k%80;
    g.drawImage(idle[Math.floor(k/80)],j%10*192,Math.floor(j/10)*225,192,225,-94/.27334,-213/.27334,192/.27334,225/.27334)
   }
   g.restore()
  }
  g.save();if(zoom){g.scale(2,2);g.translate(0,-186)}
  swords(t,five?5:0,(.14+t/swords.period)%1,150,{actor,paint(c){c.drawImage(tex,-75,-22,150,44)}});
  g.restore();return charge
 }
}
if(typeof module!=='undefined')module.exports=voidScene;
