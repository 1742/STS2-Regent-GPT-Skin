// v003. The two dies share one contact plane. All times are preview milliseconds.
function forgePress({g,bg,poses,light,S,C,PI,r,out,smooth,rand,at,poly,line,glow,ring},art=null){
 const ink='#191623',night='#292538',steel='#555169',mid='#868099',silver='#c8c6d3',rim='#f6eee1';
 const brass='#ac7844',gold='#edbc6c',pale='#ffebae',white='#ffffea',ice='#bceeff';
 function mirror(s,fn){g.save();g.scale(s,1);fn();g.restore()}
 const dies=art?.({g,at,glow,line});
 function dial(t,k){
  glow(0,0,249,41,'#bda6ff',.44);
  for(let i=0;i<3;i++){
   const R=133+21*i,a=t*.0015*(i===1?-1:1);
   for(let j=0;j<6;j++){
    const b=a+j*PI/3;
    ring(0,0,R,R*.185,b,b+.91,i===1?rim:gold,i===1?1.8:1);
    const x=R*C(b),y=R*.185*S(b);
    poly([[x-9,y],[x,y-3],[x+9,y],[x,y+3]],pale)
   }
  }
  for(let i=0;i<72;i++){
   const a=i*PI/36-t*.0008,R=161+(i%6?4:12);
   line([[161*C(a),30*S(a)],[R*C(a),R*.185*S(a)]],silver,1)
  }
  glow(0,-5,167,31,'#ffae4b',k*.65)
 }
 function anvil(h){
  // Long tapered horn, square heel, waisted body and broad stepped foot.
  poly([[-221,1],[-125,-3],[-113,-13],[141,-13],[160,-4],[160,28],[101,35],[66,47],[50,63],[56,76],[100,90],[106,110],[-103,110],[-98,88],[-55,75],[-49,59],[-62,43],[-100,33],[-158,24]],ink,ink,4);
  poly([[-217,1],[-122,-2],[-112,-12],[140,-12],[157,-4],[125,4],[-118,6]],silver);
  poly([[-217,1],[-118,6],[-95,29],[-157,22]],mid);
  poly([[-217,1],[-118,6],[-146,12]],rim);
  poly([[-151,20],[-105,17],[-95,31]],steel);
  poly([[-116,6],[125,4],[125,27],[77,37],[45,56],[42,73],[67,85],[-79,85],[-44,74],[-39,58],[-55,39],[-96,30]],night);
  poly([[125,4],[158,-4],[158,27],[125,32]],steel);
  poly([[-114,6],[123,5],[123,15],[-100,18]],mid);
  poly([[-114,6],[39,5],[-83,14]],rim);
  poly([[-98,21],[-31,24],[-15,57],[-31,73],[-40,58],[-55,38]],steel);
  poly([[118,19],[63,26],[28,55],[29,75],[45,78],[42,59],[76,37]],mid);
  poly([[-95,90],[-44,74],[40,74],[97,91],[78,97],[-79,97]],steel);
  poly([[-95,90],[-45,75],[-21,75],[-71,93]],silver);
  poly([[41,76],[96,91],[76,94]],mid);
  line([[-99,102],[78,102],[100,98]],brass,3);
  line([[-114,20],[-43,24],[-9,53],[28,25],[122,19]],gold,1.8);
  poly([[-19,55],[-9,42],[1,55],[-9,70]],brass);
  poly([[-12,54],[-9,48],[-6,54],[-9,63]],ice);
  line([[-210,1],[-117,5],[125,3],[158,-4]],rim,2);
  at(0,0,0,h,()=>{glow(0,1,202,46,'#ff962f',.94);line([[-149,2],[125,2],[158,-4]],pale,4)})
 }
 function ram(t,h){
  // The vertical guides extend beyond the arena. The bevels converge on the flat die.
  poly([[-78,-590],[78,-590],[78,-184],[-78,-184]],ink);
  for(const s of [-1,1])mirror(s,()=>{
   poly([[27,-590],[71,-590],[71,-178],[27,-147]],s<0?steel:night);
   poly([[56,-590],[69,-590],[69,-173],[56,-158]],s<0?silver:mid);
   line([[32,-590],[32,-161]],brass,2);
   for(let j=0;j<6;j++){
    const y=-246-j*62;
    poly([[37,y],[52,y-15],[52,y-9],[37,y+6]],s<0?mid:steel)
   }
  });
  poly([[-6,-590],[7,-590],[7,-184],[0,-163],[-6,-184]],'#8983cf');
  line([[0,-590],[0,-174]],ice,2);
  poly([[-100,-237],[100,-237],[100,-207],[148,-167],[148,-130],[105,-47],[105,-26],[96,-17],[96,0],[-96,0],[-96,-17],[-105,-26],[-105,-47],[-148,-130],[-148,-167],[-100,-207]],ink,ink,4);
  poly([[-98,-235],[98,-235],[98,-214],[-98,-214]],steel);
  poly([[-98,-235],[98,-235],[78,-228],[-98,-228]],silver);
  line([[-98,-211],[98,-211]],gold,2);
  for(const s of [-1,1])mirror(s,()=>{
   poly([[16,-202],[96,-202],[146,-165],[146,-132],[102,-49],[36,-49],[9,-74],[48,-135]],s<0?mid:steel);
   poly([[16,-202],[96,-202],[146,-165],[91,-173],[47,-143]],s<0?silver:mid);
   poly([[91,-173],[146,-165],[146,-133],[114,-128]],s<0?rim:silver);
   poly([[91,-173],[114,-128],[79,-64],[36,-49],[51,-132]],s<0?steel:night);
   poly([[114,-128],[146,-133],[102,-49],[79,-64]],s<0?silver:mid);
   poly([[16,-202],[47,-143],[9,-74],[29,-143]],night);
   line([[14,-201],[42,-141],[7,-72]],s<0?pale:gold,2);
   line([[52,-193],[91,-193],[122,-174]],brass,2);
   line([[138,-127],[98,-55],[44,-55]],rim,1.4);
   for(let j=0;j<5;j++)line([[87+j*3,-155+j*6],[94+j*3,-160+j*6]],gold,1.4)
  });
  // Recessed crystal glows through a narrow opening in the press.
  poly([[0,-214],[28,-142],[0,-71],[-28,-142]],'#494174');
  poly([[0,-210],[0,-140],[-25,-142]],'#aca8ec');
  poly([[0,-140],[24,-142],[0,-75]],'#89c9ef');
  poly([[0,-201],[7,-144],[0,-81],[-7,-142]],ice);
  poly([[0,-180],[3,-141],[0,-100],[-3,-141]],white);
  glow(0,-142,68,96,'#a2daff',.38+.07*S(t*.023));
  poly([[-102,-43],[102,-43],[102,-28],[91,-19],[-91,-19],[-102,-28]],steel);
  poly([[-102,-43],[102,-43],[55,-35],[-102,-32]],silver);
  line([[-98,-27],[-87,-20],[87,-20],[98,-27]],gold,2);
  poly([[-94,-15],[94,-15],[94,-2],[-94,-2]],night);
  line([[-94,-2],[94,-2]],rim,3);
  at(0,0,0,h,()=>{glow(0,-3,185,65,'#ff963a',1);line([[-94,-2],[94,-2]],white,6)})
 }
 function blast(u){
  if(u<0)return;
  const hot=1-r(u,48,197),spread=out(r(u,0,236));
  glow(0,0,362,111,'#ff9834',hot*.96);
  glow(0,0,244,32,white,hot);
  for(const s of [-1,1])mirror(s,()=>{
   at(0,0,0,hot,()=>{
    const L=205+265*spread;
    poly([[0,-12],[112,-7],[L,0],[125,6],[0,12]],'#ffb538');
    poly([[0,-6],[120,-4],[L-26,0],[120,3],[0,6]],white)
   });
   at(95+spread*226,0,0,1-r(u,26,325),()=>{
    poly([[-95,-3],[-16,-10],[43,-27],[73,-45],[48,-22],[-1,-5]],pale);
    poly([[-39,4],[40,9],[68,21],[33,12]],gold);
    line([[33,-16],[72,-37],[92,-58]],rim,1.6)
   })
  });
  // Jets leave both edges of the gap. Longer streaks cool into falling flecks.
  for(let i=0;i<312;i++){
   const s=i%2?1:-1,v=u-67*rand(i+8)**3,life=185+535*rand(i+95);
   if(v<0||v>=life)continue;
   const k=rand(i+31),a=(rand(i+15)**2)*(i%5?.64:1.16)-.15,speed=.52+2.64*k;
   const dx=s*speed*C(a),dy=-speed*S(a),d=v/(1+.002*v),gravity=.00078;
   const x=s*(78+30*rand(i+61))+dx*d,y=dy*d+gravity*v*v;
   const w=.55+2.2*rand(i+14),L=(i%4?10:65)*(.45+k)*(1-v/life)**2;
   at(x,y,Math.atan2(dy+2*gravity*v*(1+.002*v)**2,dx),1-r(v,life*.51,life),()=>{
    poly([[-L,0],[0,-w],[3,0],[0,w]],'#ff7922');
    poly([[-L*.72,0],[0,-w*.55],[2,0],[0,w*.55]],v<life*.48?white:gold);
    if(i%11===0)glow(0,0,15,7,'#ffb13b',.8)
   })
  }
 }
 return function draw(t,far=false,shake=true){
  const X=far?1023:814,feet=far?461:442,u=t-320,contact=feet-46;
  const rise=out(r(t,36,175)),lift=r(t,257,320)**2,drop=r(t,188,320)**2.65;
  const release=smooth(r(u,74,408)),sink=smooth(r(u,118,615));
  const low=feet-9+95*(1-rise)-37*lift+151*sink;
  const hover=dies?252:235;
  const high=contact-(contact-hover)*(1-drop)-(hover-24)*(1-out(r(t,28,160)))-420*release;
  const show=out(r(t,15,102)),fade=1-smooth(r(u,237,620)),heat=u<0?0:1-r(u,59,325);
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  if(shake)light.camera(g,bg,u+270);
  g.fillStyle='rgba(20,14,36,'+.32*show*fade+')';g.fillRect(-13,40,1306,530);
  const floor=feet+68;
  at(X,floor,0,show*fade,()=>dial(t,heat));
  g.save();g.beginPath();g.rect(X-236,0,429,floor+4);g.clip();
  at(X,low,0,show*fade,()=>{if(dies)dies.anvil(heat);else{g.scale(1,.74);anvil(heat)}});
  g.restore();
  at(X,high,0,show,()=>(dies?.ram??ram)(t,heat));
  if(t>205&&u<42)at(X,high,0,r(t,205,309)*(1-r(u,0,42)),()=>{
   for(let i=0;i<24;i++){
    const x=(i%2?1:-1)*(117+rand(i)*47),y=-18-rand(i+27)*165;
    poly([[x,y],[x+1.6,y-24],[x,y-93-rand(i+3)*96]],i%3?silver:gold)
   }
  });
  glow(X,high,185,94,'#b7c6ff',.18*show*(1-heat));
  const h=t-74*r(u,0,74),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,X,high,t<320?Math.min(269,Math.max(0,t)):270+u,1.1);
  at(X,contact,0,1,()=>blast(u));
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=forgePress;
