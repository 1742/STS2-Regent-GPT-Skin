// Spiral lance v001. All distances are measured along the thrust axis from the tip.
function spiralLance({g,bg,poses,light,pi,T,C,S,r,out,rand,at,stroke,poly,line,arc,bloom,star,ink,deep,vio,lilac,gold,cream,white},drawBody=null,extent=1,customLance=null,drill=false,phase=null,deeper=false,foreground=false,continuous=false,exportLayers=false){
 const brass='#bc7145',shadow='#342441',ice='#bcb4ff',sun='#ffbd58';
 function band(sample,a,b,c,n=40){
  const L=[],R=[];
  for(let i=0;i<=n;i++){const [x,y,w]=sample(a+(b-a)*i/n);L.push([x,y-w]);R.push([x,y+w])}
  poly(L.concat(R.reverse()),c)
 }
 // Split the helix at depth crossings so it actually passes behind the blade.
 function helix(turn,front){
  const span=2.55*T;
  for(let k=-16;k<18;k++){
   const a=Math.max(0,(k*pi-turn)/span),b=Math.min(1,((k+1)*pi-turn)/span);
   if(a>=b||((k&1)===0)!==front)continue;
   const ribbon=(offset,width,color)=>band(u=>{
    const z=turn+u*span,h=S(z),R=13+70*u,w=(7+12*u)*(.12+.88*Math.abs(h))*r(u,0,.14)*(1-r(u,.83,1));
    return [-12-300*u,R*C(z)+w*offset,w*width]
   },a,b,color);
   ribbon(0,1.18,front?shadow:deep);ribbon(0,1,front?sun:vio);
   ribbon(-.29,.62,front?white:lilac);ribbon(1.65,.085,cream);
  }
 }
 function crescent(){
  // Paired swept horns around a dark, inset four-point gem.
  for(const side of [-1,1]){
   g.save();g.scale(1,side);
   const blade=(c,p)=>{g.beginPath();g.moveTo(-208,0);g.quadraticCurveTo(...p.slice(0,4));g.quadraticCurveTo(...p.slice(4),-208,0);g.fillStyle=c;g.fill()};
   blade(shadow,[-192,-81,-91,-99,-162,-60]);
   blade(gold,[-185,-77,-102,-94,-171,-53]);
   blade(white,[-176,-75,-108,-91,-166,-64]);
   poly([[-198,-6],[-165,-47],[-184,-6]],brass);
   poly([[-176,-43],[-135,-66],[-167,-41],[-180,-21]],ice);
   g.restore()
  }
  star(-185,0,37,41,15,shadow);star(-185,0,30,34,11,gold);star(-185,0,18,25,7,deep);star(-185,0,11,20,3,white)
 }
 function originalBody(){
  poly([[-400,0],[-318,-11],[-185,-14],[-185,14],[-318,11]],shadow);
  poly([[-395,0],[-318,-8],[-184,-9],[-184,9],[-318,7]],gold);
  poly([[-361,0],[-184,-6],[-184,5],[-305,4]],deep);
  line([[-342,-2],[-191,-5]],white,2);
  for(let j=0;j<5;j++)line([[-242-j*13,-7],[-249-j*13,7]],gold,3);
  poly([[7,0],[-163,-40],[-191,0],[-163,40]],shadow);
  poly([[0,0],[-161,-36],[-183,0],[-161,36]],gold);
  poly([[0,0],[-161,-35],[-133,-7]],white);
  poly([[0,0],[-133,-7],[-165,2],[-139,8]],cream);
  poly([[-4,1],[-139,8],[-161,35]],brass);
  poly([[-139,8],[-161,35],[-180,0]],ice);
  poly([[-161,-29],[-133,-7],[-175,0]],deep);
  line([[-167,2],[0,0]],white,3);
  crescent()
 }
 function lance(turn,speed){
  bloom(-153,0,255,100,'#c2a0ff',.34);
  poly([[-570-speed*190,0],[-212,-17],[-28,0],[-212,17]],vio);
  poly([[-485-speed*220,0],[-190,-10],[-35,0],[-190,9]],white);
  g.save();g.scale(extent,1);helix(turn,false);g.restore();
  if(drawBody)drawBody(g);else originalBody();
  g.save();g.scale(extent,1);helix(turn,true);g.restore();

  bloom(-5,0,72,47,gold,.46);star(-5,0,22,14,2,white);
  for(let i=0;i<38;i++){
   const u=rand(i),z=turn+u*14+i,h=(23+u*62)*C(z);
   at((-45-u*355)*extent,h,-.12*S(z),.8,()=>poly([[0,0],[-6-rand(i+40)*(19+speed*102),-1],[-3,1.5]],i%2?cream:ice))
  }
 }
 function burst(u,final,n){
  if(u<0||u>620)return;
  const z=out(r(u,0,final?355:230)),power=final?1:.66;
  g.save();g.scale(power,power);
  at(0,0,0,1-r(u,38,192),()=>{
   bloom(0,0,194,144,gold,.63);
   star(0,0,210,96,20,sun,.06);star(0,0,195,86,14,white,.06);
   star(0,0,80,128,10,cream,-.31);star(0,0,51,103,7,white,-.31)
  });
  at(-28*z,0,0,1-r(u,70,final?390:255),()=>{
   const R=34+119*z;g.scale(.36,1);
   for(let j=0;j<5;j++){
    const a=j*T/5+z*.48;
    arc(R,lilac,13*(1-z)+1,a,a+.94);arc(R-3,white,7*(1-z)+1,a,a+.87);
    arc(R+12,gold,2,a+.35,a+1.13)
   }
  });
  for(let i=0;i<56;i++){
   const k=i+n*59,q=r(u,rand(k+9)*38,240+rand(k+6)*(final?365:144)),d=out(q);
   const a=(rand(k)-.5)*(i%4?1.62:5.7),D=64+rand(k+2)*285;
   at(D*C(a)*d,D*S(a)*d+42*q*q,a,.98*(1-r(q,.42,1)),()=>{
    const L=(12+rand(k+3)*67)*(1-.73*q),w=1+rand(k+4)*5;
    poly([[L,0],[0,-w],[-L*.43,0],[0,w]],i%3?gold:ice);
    poly([[L,0],[0,-w],[-L*.25,0]],white)
   })
  }
  g.restore()
 }
 if(exportLayers)return {burst};
 return function draw(t,far=false,count=1,shake=true){
  const bore=deeper&&count>1,A=far ? .34 : .46,gap=365,last=(count-1)*gap;
  // Place the entry on the near side, with the exit beyond the far silhouette.
  const X=(far?1023:814)-(bore?30*C(A):0),Y=(far?426:407)-(bore?30*S(A):0);
  const n=Math.min(count-1,Math.max(0,Math.floor((t-305)/gap))),u=t-305-n*gap,v=t-305-last;
  const j=shake&&u>=0?(n===count-1?12:continuous?2:6)*Math.exp(-u/55)*C(u*.085):0;
  const reach=far?493:313,launch=r(t,197,305)**2,exit=r(v,48,196)**1.6;
  const push=u<0?0:45*out(r(u,0,32))-61*r(u,64,287)+16*r(u,287,365)**2;
  // Each hit adds depth without pulling the tip clear between hits.
  let depth=0,spin=0;
  if(drill)for(let i=0;i<count;i++){
   const elapsed=t-305-i*gap;
   if(bore){
    // Share the available length across the actual number of hits. Most travel
    // happens under torque, with the rest creeping forward until the next beat.
    // In the foreground, keep the visible tip inside the target until the last hit.
    const distance=i===count-1?26:(foreground?62:142)/(count-1);
    if(continuous){
     // Keep feeding forward through every hit, with a slight surge on each beat.
     const q=r(elapsed,0,i===count-1?100:gap);
     depth+=distance*(q+.24*S(T*q)/T);
    }else depth+=distance*(.68*out(r(elapsed,22,176))+.32*r(elapsed,22,gap));
   }else depth+=(i===0?17:42/count)*out(r(elapsed,0,98));
   spin+=T*1.23*out(r(elapsed,0,235));
  }
  if(continuous&&bore)spin=phase(t,count,gap,launch,exit);
  const engaged=drill&&count>1?r(t,302,345):0;
  const vibration=engaged*(continuous ? .65 : .45+2*(1-r(u,0,165)))*S(t*.31);
  const tip=-(reach+39*r(t,74,197))*(1-launch)+(drill?depth:push)+exit*680;
  const x=X+C(A)*tip,y=Y+S(A)*tip,fade=1-r(v,215,720);
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();g.translate(j,j*.35);
  g.drawImage(bg,0,0);g.fillStyle='rgba(20,12,44,'+.29*out(r(t,0,180))*fade+')';g.fillRect(-15,45,1310,515);
  at(X,Y,A,1,()=>{
   const streak=bore?v-65:v;
   at(0,0,0,r(streak,48,108)*(1-r(streak,128,402)),()=>{
    poly([[-635,0],[5,-11],[600,0],[5,11]],ice);
    poly([[-560,0],[5,-6],[600,0],[5,6]],white)
   });
   const paintLance=position=>at(position,vibration,0,r(t,42,115)*(1-r(v,134,204)),()=>{
    const k=out(r(t,42,165));g.scale(.32+.68*k,k);
    const roll=phase?phase(t,count,gap,launch,exit):0;
    const turn=phase?roll+2.6:t*.015+.9*launch+exit*2+spin;
    (customLance||lance)(turn%T,launch*(1-r(t,305,409))+exit,phase?roll:spin+Math.max(0,t-305)*.004,engaged)
   });
   if(!bore||t<305)paintLance(tip);
   else{
    const port=73;
    if(foreground){
     paintLance(tip);
    }else{
     // Occlude the buried section at a fixed contact point. Reveal the point
     // from the opposite side only on the final hit, then rejoin the two traces.
     g.save();g.beginPath();g.moveTo(-1800,-500);g.lineTo(12,-500);
     g.lineTo(12,-45);g.quadraticCurveTo(-9,0,12,45);
     g.lineTo(12,500);g.lineTo(-1800,500);g.closePath();g.clip();
     paintLance(tip);g.restore();
     if(v>=30){
      g.save();g.beginPath();g.rect(port,-500,1800,1000);g.clip();
      const emergence=r(v,30,146);
      paintLance(port+(tip-port)*emergence);g.restore();
     }
    }
    if(v>=30){
     at(port,0,0,r(v,40,91)*(1-r(v,100,285)),()=>{
      bloom(0,0,108,74,gold,.62);
      star(0,0,111,52,11,gold);star(0,0,97,42,7,white)
     })
    }
    at(0,0,0,1-r(v,64,192),()=>{
     const radius=15+depth*.16,pulse=1-r(u,30,183);
     bloom(0,0,52+26*pulse,49+radius,gold,.47);
     g.scale(.35,1);
     arc(radius,cream,3+3*pulse);
     for(let k=0;k<4;k++){
      const a=t*.013+spin+k*pi/2;
      arc(radius+7,k%2?ice:gold,3,a,a+1.13)
     }
    })
   }
   if(drill&&u>=0&&v<90){
    // Short chips shear away tangentially at the contact point.
    for(let j=0;j<28;j++){
     const z=(t*.004+rand(j))%1,a=spin+j*2.4-z*1.8,R=19+62*z;
     at(R*C(a)*.42-36*z,R*S(a),a+pi/2,S(pi*z),()=>poly([[-11,0],[0,-2],[5,0],[0,1]],j%2?cream:lilac))
    }
   }
   for(let i=0;i<count;i++){
    const final=i===count-1;
    at(bore&&final?73:0,0,0,1,()=>{
     if(bore&&final)g.scale(.85,.85);
     burst(t-305-i*gap-(bore&&final?88:0),final,i)
    })
   }
  });
  const h=t-Math.min(last,Math.max(0,t-265))+3*S(t*.017)*r(t,265,350)*(1-r(v,0,160)),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,x,y,t<last+305?Math.min(269,Math.max(0,t*3)):t-last-35,.65);
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=spiralLance;
