// Starlight v001. Deterministic millisecond sampling for both the viewer and export.
function starlight(g,bg,poses,make,variant=null){
 const light=(typeof module==='undefined'?impactStudy:require('../shared/impact.js'))(make,{},true,()=>{});
 const pi=Math.PI,T=2*pi,C=Math.cos,S=Math.sin,cl=x=>Math.max(0,Math.min(1,x)),r=(x,a,b)=>cl((x-a)/(b-a)),out=p=>1-(1-cl(p))**3;
 const rand=i=>{const x=S(i*42.39+3.71)*74519;return x-Math.floor(x)};
 const ink='#30243f',deep='#57456c',vio='#ab95d2',lilac='#e2d5fa',amber='#db934e',gold='#ffd384',cream='#fff0c0',white='#fffff2';
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=cl(f);fn();g.restore()}
 function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function poly(p,c){path(p);g.closePath();g.fillStyle=c;g.fill()}
 function line(p,c,w=1){path(p);stroke(c,w)}
 function arc(R,c,w,a=0,b=T){g.beginPath();g.arc(0,0,R,a,b);stroke(c,w)}
 function dot(x,y,R,c){g.beginPath();g.arc(x,y,R,0,T);g.fillStyle=c;g.fill()}
 function bloom(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);const d=g.createRadialGradient(0,0,0,0,0,1);
  d.addColorStop(0,c);d.addColorStop(.22,c+'88');d.addColorStop(.58,c+'24');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(-1,-1,2,2)})}
 function star(x,y,w,h,k,c,a=0){at(x,y,a,1,()=>poly([[w,0],[k,k],[0,h],[-k,k],[-w,0],[-k,-k],[0,-h],[k,-k]],c))}
 function planet(x,y,R,i){
  at(x,y,-.55,1,()=>{dot(0,0,R+2,ink);dot(0,0,R,gold);dot(1,1,R*.83,deep);
   g.beginPath();g.arc(0,0,R,.1,pi-.1);stroke(cream,1.4);
   if(i%2)line([[-R*1.7,0],[R*1.7,0]],cream,1.6);
   dot(-R*.35,-R*.4,R*.23,white)})
 }
 // Two graduated armillary bands, six independent orbits and a star chart.
 function gate(t,charge,kick,fade){
  const open=out(r(t,67,218)),release=out(fade),lock=charge**2;
  if(!open)return;
  g.scale(.61,.92);
  at(0,0,0,open*(1-release),()=>{
   g.scale(open,open);dot(0,0,151,'#231939bc');
   for(let j=0;j<6;j++){
    const pts=[];for(let i=0;i<5;i++){const a=j*T/6+i*.135+.14*t/1000,R=66+rand(i+j*9)*57;pts.push([R*C(a),R*S(a)])}
    line(pts,'#bda8e976',1);
    for(const [i,[x,y]] of pts.entries())dot(x,y,i%3?1.5:2.6,i%3?lilac:cream)
   }
  });
  for(let j=0;j<48;j++){
   const v=r(fade,rand(j)*.35,1),a=j*2.4+.3*v,R=144+v*(24+rand(j+9)*88);
   at(R*C(a),R*S(a),a,v*(1-v)*3,()=>star(0,0,6,3,1,j%2?gold:lilac))
  }
  for(let j=0;j<6;j++){
   const p=out(r(t,69+6*j,182+7*j)),R=54+j*15;
   const rot=j*1.07+t*(j%2?-.002:.0024)+(1-p)*1.9;
   at(0,0,rot*(1-.56*lock)+release*(j%2?1:-1),p*(1-fade),()=>{
    const size=p*(1+.25*kick+.64*release);g.scale(size,size);
    const flat=.42+.17*S(t*.007+j)+.35*lock;
    g.save();g.scale(1,flat);arc(R,j%2?gold:vio,1.5,release*pi,T-release*.8);g.restore();
    const a=j*2.17+t*(j%2?.003:-.003);planet(R*C(a),R*flat*S(a),j%3===0?7:4,j)
   })
  }
  for(let j=0;j<2;j++){
   const p=out(r(t,68+j*13,189+j*13)),R=j?133:157;
   at(0,0,(j?-1:1)*((1-p)*1.2+t*.00065+release*.53),p*(1-fade),()=>{
    const s=p*(1+kick*(j?.09:.14)+release*(j?.12:.32));g.scale(s,s);
    for(let i=0;i<12;i++){
     const a=i*T/12+.017+release*.12,b=(i+1)*T/12-.017-release*.12;
     arc(R,ink,j?5:8,a,b);arc(R,j?cream:gold,j?2:3,a,b);
     if(!j){arc(R-12,amber,1.5,a,b);arc(R+4,cream,1,a+.04,b-.04)}
     const n=j?4:10;
     for(let k=1;k<n;k++){
      const q=a+(b-a)*k/n,h=k===5?9:4;
      line([[(R-3)*C(q),(R-3)*S(q)],[(R-3-h)*C(q),(R-3-h)*S(q)]],k===5?white:gold,1.4)
     }
    }
    if(!j)for(let i=0;i<12;i++){
     const a=T*i/12;at(R*C(a),R*S(a),a,1,()=>{
      const L=i%3?12:35;
      poly([[-15,0],[0,-8],[L,0],[0,8]],gold);
      poly([[-10,0],[0,-5],[L*.66,0],[0,5]],deep);dot(0,0,2.7,white);
      if(i%3===0){line([[13,0],[L+10,0]],cream,1.6);dot(L+13,0,2,cream)}
     })
    }
   })
  }
 }
 // Paint tapered ribbons in coordinates measured backwards from the star.
 function comet(length,size,alpha,phase){
  at(0,0,0,alpha,()=>{
   const L=length,H=size;
   bloom(-L*.38,0,L*.72+55,H*1.6,gold,.23);
   const band=(pts,c)=>poly(pts.map(([x,y])=>[-x*L,y*H]),c);
   band([[0,-.28],[.12,-.48],[.42,-.26],[.33,-.35],[.94,-.13],[.71,-.11],[1,0],[.58,.09],[.8,.21],[.26,.34],[.11,.5],[0,.26]],deep);
   band([[0,-.27],[.16,-.39],[.54,-.19],[.39,-.23],[1,0],[.42,.12],[.68,.19],[.16,.39],[0,.25]],vio);
   band([[0,-.26],[.16,-.31],[.66,-.08],[.49,-.14],[.98,0],[.28,.18],[.39,.24],[0,.28]],gold);
   band([[0,-.17],[.23,-.2],[.16,-.13],[.81,-.03],[.53,.01],[.7,.03],[.14,.17],[0,.17]],white);
   for(let j=0;j<3;j++){
    const pts=[];for(let i=0;i<=40;i++){
     const p=i/40,v=p*(.84+j*.06),y=H*(.45+.27*p)*S(v*7+phase+j*2.1)*Math.sin(pi*p)**.58;
     pts.push([-v*L,y])
    }
    poly([...pts,...pts.map(([x,y],i)=>[x,y+(j===0?5:3)*S(i*pi/40)]).reverse()],j===0?cream:j===1?lilac:gold)
   }
   for(let j=0;j<34;j++){
    const p=rand(j+8),x=-p*L,y=(rand(j+111)-.5)*H*1.65;
    if(j%6===0)star(x,y,9,6,1.5,cream);else poly([[x,y],[x-3,y-1.6],[x-9-rand(j)*23,y+1],[x-3,y+1]],j%2?gold:lilac)
   }
  })
 }
 function core(k){
  g.save();g.scale(k,k);bloom(0,0,148,130,gold,.64);
  star(0,0,54,54,9,lilac,.73);star(0,0,102,83,22,ink);
  star(0,0,98,80,20,gold);star(0,0,81,69,15,white);
  poly([[0,-78],[0,-35],[16,-13]],cream);poly([[94,0],[32,0],[13,17]],amber);
  poly([[0,77],[0,31],[-14,14]],vio);star(0,0,48,45,15,white);
  g.restore()
 }
 function hit(u){
  if(u<0||u>510)return;
  const p=out(r(u,-17,190)),fade=1-r(u,34,215);
  bloom(0,0,235,171,cream,.4*fade);bloom(0,39,220,36,gold,.28*(1-r(u,30,310)));
  // A broken pressure ring expands perpendicular to the shot.
  at(0,0,0,1-r(u,35,290),()=>{
   g.scale(.48,1);const R=27+126*p;
   for(let j=0;j<7;j++){
    const a=j*T/7+.12,b=a+.38+rand(j)*.35;
    arc(R,j%2?lilac:cream,6*(1-p)+1,a,b);arc(R+11,gold,1.6,a+.17,b)
   }
  });
  for(let j=0;j<50;j++){
   const v=r(u,-6,250+rand(j+31)*240),a=(rand(j+1)-.5)*(j%4?1.65:5.8)-.17;
   const d=(43+rand(j+92)*238)*out(v),x=C(a)*d,y=S(a)*d+v*v*67;
   at(x,y,a+v*.52,1-r(v,.32,1),()=>{
    const L=(12+rand(j+66)*54)*(1-v);
    if(j%6===0)star(0,0,L*.38,L*.29,2,white);
    else{poly([[L,0],[-3,-4],[-L*.46,1],[-3,3]],j%3?gold:vio);poly([[L,0],[-2,-2],[-L*.3,0]],white)}
   })
  }
  for(let j=0;j<12;j++){
   const a=(rand(j+24)-.5)*1.6-.22,d=out(r(u,-12,174))*(48+rand(j+1)*139);
   at(d*C(a),d*S(a),a,1-r(u,26,193),()=>{
    const L=(42+rand(j+9)*97)*(1-r(u,10,200));
    poly([[-L*.55,0],[-3,-6],[L,0],[3,3]],j%3?gold:vio);
    poly([[-L*.44,0],[0,-3],[L*.83,0]],white)
   })
  }
  at(0,0,-.39,fade,()=>{
   const s=(.8+.29*out(r(u,0,43)))*(1-.48*r(u,48,210));g.scale(s,s);
   star(0,0,106,91,8,vio,.74);star(0,0,188,141,13,gold);
   star(0,0,174,132,8,white);star(0,0,74,69,6,cream,.74);
   star(0,0,65,60,4,white,.74);
   poly([[-98,1],[-22,-7],[-40,-30],[-9,-14],[0,-61],[9,-16],[52,-37],[23,-7],[117,0],[19,8],[34,21],[6,15],[0,49],[-7,13],[-43,29],[-17,5]],white);
   bloom(0,0,93,84,cream,.64)
  })
 }
 if(variant)return variant({make,g,bg,poses,light,pi,T,C,S,r,out,rand,at,stroke,poly,line,arc,dot,bloom,star,hit,ink,deep,vio,lilac,gold,cream,white});
 return function draw(t,far=false,count=1,shake=true){
  const X=476,Y=303,tx=far?1023:814,ty=far?426:407,A=Math.atan2(ty-Y,tx-X),D=Math.hypot(tx-X,ty-Y);
  const last=(count-1)*235,since=start=>t-Math.max(0,Math.min(last,235*Math.floor((t-start)/235)));
  const dt=since(205),u=since(305)-305,wind=since(99);
  const kick=out(r(dt,205,240))*(1-r(dt,240,370)),fade=r(t,last+390,last+755);
  const charge=r(wind,99,205)*(1-r(wind,205,237)),open=out(r(t,67,218));
  const lit=Math.max(charge,.68*kick),flash=u<0?0:1-r(u,38,223);
  const jolt=shake&&u>=0?Math.exp(-u/52)*Math.cos(u*.086)*(count>1?7:11):0;
  const dx=Math.round(jolt),dy=Math.round(jolt*.48);
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  g.translate(dx,dy);g.drawImage(bg,0,55,1280,489,0,55,1280,489);
  if(dy>0)g.drawImage(bg,0,55,1280,1,0,55-dy,1280,dy);
  if(dy<0)g.drawImage(bg,0,543,1280,1,0,544,1280,-dy);
  const night=open*(1-fade);g.fillStyle='rgba(18,12,42,'+.24*night+')';g.fillRect(-12,40,1304,510);
  const poseT=t-Math.min(last*.76,Math.max(0,t-265)*.76)-Math.min(38,Math.max(0,t-last-305))*(1-r(t-last,345,610));
  const f=Math.min(68,Math.round(10*r(poseT,0,15)+8*r(poseT,15,45)+7*r(poseT,45,70)+7*r(poseT,70,270)+Math.max(0,poseT-270)/20));
  const lamp=t<last+305?Math.min(269,Math.max(0,(t-65)*2)):270+t-last-305;
  light.actor(g,poses,f,X,Y,lamp,.58*night+.31*lit);
  bloom(tx,ty+36,213,47,gold,.23*flash);
  const gx=X-13*kick*C(A),gy=Y-13*kick*S(A);
  at(gx,gy,A,1,()=>{
   gate(t,charge,kick,fade);bloom(0,0,147,150,gold,lit*.37);
   if(wind<205&&charge>0)core(.73*charge)
  });
  for(let j=0;j<count;j++){
   const time=t-j*235,v=time-305;
   if(time<205||v>510)continue;
   const advance=r(time,205,305),pass=out(r(v,38,184)),head=D*advance**1.25+pass*202;
   const tail=D*r(v,32,166)+pass*188,len=Math.max(0,head-tail+12*kick);
   at(X,Y,A,1,()=>{
    at(head,0,0,1,()=>{
     comet(len,67,1-r(v,56,198),Math.min(time,305)*.014);
     if(v<0||v>38)at(0,0,0,v<0?1:1-r(v,40,144),()=>core((.73+.27*advance)*(1-.6*pass)))
    });
    at(D,0,0,1,()=>hit(v<0?-1:Math.max(0,v-38)));
    for(let k=0;k<35;k++){
     const p=rand(k+19),q=r(v,29+75*p,236+91*p);
     at(p*D+q*86,(rand(k+14)-.5)*(23+111*q),A,q*(1-q)*3,()=>star(0,0,9,5,1.3,k%3?cream:lilac))
    }
   })
  }
  if(flash>0)bloom(tx,ty,96,87,white,flash*.115);
  for(const [x,y] of [[743,456],[951,477]])g.drawImage(bg,x,y,148,18,x,y,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=starlight;
