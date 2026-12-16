// Back-cast star. Keep the path, brush marks and particles in the same curved coordinates.
function backStar({g,bg,poses,light,pi,T,C,S,r,out,rand,at,stroke,poly,line,arc,dot,bloom,star,hit,ink,deep,vio,lilac,gold,cream,white},fan=false,clean=false,exportLayers=false){
 const silver='#f5eeff',lav='#c3aff3';
 const gap=fan?155:235,size=fan ? .64 : 1,width=fan ? .52 : 1;
 function path(far,n){
  const X=far?1023:814,Y=far?426:407;
  // Each cubic starts around the caster and bends relative to the target.
  const [sx,sy,ax,ay,bx,by]=[
   [232,351,191,43,X-293,71],
   [324,219,457,159,X-178,Y-54],
   [201,261,301,99,X-104,17],
   [192,390,375,508,X-249,Y-105]
  ][n];
  function point(p){
   const q=1-p;
   return [sx*q**3+3*ax*q*q*p+3*bx*q*p*p+X*p**3,sy*q**3+3*ay*q*q*p+3*by*q*p*p+Y*p**3]
  }
  return (p,w=0)=>{const [x,y]=point(p),[a,b]=point(p+.0001),ang=Math.atan2(b-y,a-x);return [x-w*S(ang),y+w*C(ang),ang]}
 }
 const paths=[false,true].map(f=>Array.from({length:fan?4:1},(_,n)=>path(f,n)));
 function strip(P,a,b,width,offset,c){
  if(b<=a)return;
  const pts=Array.from({length:55},(_,i)=>{const f=i/54,p=a+(b-a)*f;return [p,width(f),offset(f)]});
  poly([...pts.map(([p,w,k])=>P(p,k-w)),...pts.reverse().map(([p,w,k])=>P(p,k+w))],c)
 }
 function halo(t,alpha){
  at(255,328,-.42,alpha,()=>{
   g.scale(.77,1);
   for(let j=0;j<3;j++){
    const R=88+j*13+24*(1-out(r(t,18,127))),a=t*.001*(j%2?-1:1)+j*.74;
    for(let k=0;k<3;k++){
     const q=a+k*T/3;
     arc(R,j===1?lilac:gold,j===1?1.6:1,q,q+1.47);
     if(j===2)for(let n=1;n<18;n++){
      const z=q+n*.078;line([[R*C(z),R*S(z)],[(R+(n%5?4:9))*C(z),(R+(n%5?4:9))*S(z)]],cream,1)
     }
     star(R*C(q),R*S(q),9,13,2,cream,q)
    }
   }
  })
 }
 function head(k){
  g.save();g.scale(k,k);bloom(0,0,142,131,'#dfbaff',.57);bloom(0,0,93,90,gold,.68);
  // A bright four-point core with small broken satellites and a thin orbital crescent.
  star(0,0,60,71,7,lav,.75);
  poly([[86,0],[23,16],[0,88],[-19,23],[-116,0],[-19,-23],[0,-88],[23,-16]],ink);
  poly([[82,0],[21,14],[0,83],[-17,21],[-110,0],[-17,-21],[0,-83],[21,-14]],gold);
  poly([[71,0],[15,10],[0,68],[-12,16],[-103,0],[-12,-16],[0,-68],[15,-10]],white);
  poly([[-110,0],[-17,21],[0,83],[-11,15]],lav);
  star(0,0,47,48,17,white);
  for(const side of [-1,1])at(0,side*5,side<0?pi:0,1,()=>{
   g.beginPath();g.ellipse(0,0,46,52,0,.38,1.26);stroke(cream,2);
   star(32,36,8,10,2,white)
  });
  g.restore()
 }
 function shot(P,t){
  if(t<20||t>836)return;
  const u=t-305,v=Math.max(0,u-38),q=r(t,73,305),p=.54*q+.46*q*q;
  const sparkle=clean ? 1-r(t,260,305) : 1;
  const [x,y,a]=P(p),[X,Y,A]=P(1),f=r(t,20,80)*(1-r(v,22,216));
  const length=fan ? .54 : .68,start=Math.max(0,p-length)+(length-.01)*out(r(v,0,275));
  at(0,0,0,(fan ? .42 : .68)*r(t,71,152)*(1-r(v,0,fan?170:326)),()=>{
   const end=Math.min(1,p+.13);
   strip(P,0,end,()=>.83,()=>0,cream);
   for(let i=0;i<64;i++){
    const z=i/64;if(z>end)break;
    line([P(z,4),P(z,i%5?7:13)],gold,1);
    if(i%8===0)at(...P(z),sparkle,()=>star(0,0,6,8,1.3,white))
   }
  });
  at(0,0,0,f,()=>{
   const W=width*out(r(t,75,218))*(1-r(v,50,231));
   const ribbon=(w,k,c,l=0)=>strip(P,start+(p-start)*l,p,z=>W*w*z**1.25*(1-.48*z**14),z=>W*k(z),c);
   ribbon(47,z=>0,deep);ribbon(40,z=>-3*z,vio);
   ribbon(29,z=>4*z,lilac);ribbon(20,z=>-3*z,gold,.09);ribbon(12,z=>0,white,.13);
   for(let i=0;i<5;i++){
    const side=i%2?1:-1;
    ribbon(i===0?4:2,z=>side*(17+i*8)*S(pi*z)*(.45+.7*z)+S(z*8+i)*9*z,i%2?cream:silver,.04*i)
   }
   for(let i=0;i<(fan?48:75);i++){
    const z=rand(i),b=start+(p-start)*z,w=(rand(i+85)-.5)*(38+112*z)*W;
    at(...P(b,w),W/width,()=>{
     g.scale(size,size);
     if(i%6===0){g.globalAlpha*=sparkle;star(0,0,9,6,1.6,cream)}
     else poly([[-8-rand(i+38)*29,0],[0,-2],[4,0],[0,1.5]],i%2?gold:silver)
    })
   }
  });
  if(exportLayers)return [x,y,a,.58+.47*q,r(t,20,77)];
  if(u<0)at(x,y,a,r(t,20,77),()=>head((clean ? .51 : size)*(.58+.47*q)));
  if(u<0)return;
  impact(X,Y,v,P)
 }
 function impact(X,Y,v,P){
  at(X,Y,.26,1,()=>{if(fan)g.scale(.82,.82);hit(v)});
  // Sweep the forward fan along the floor, with light peeling off the original arc.
  at(X,Y+33,0,1-r(v,60,360),()=>{
   if(fan)g.scale(.8,.8);
   const h=out(r(v,-12,247));
   for(const s of [-1,1])at(0,0,0,1,()=>{
    g.scale(s*h*(s>0?1:.56),.45+.55*h);
    poly([[0,0],[86,-6],[165,-25],[223,-59],[183,-25],[119,-7],[57,3]],lilac);
    poly([[31,1],[112,-8],[160,-19],[116,-4]],white);
    poly([[107,2],[186,-15],[209,-24],[179,-10]],gold)
   })
  });
  if(clean)return;
  for(let i=0;i<(fan?32:52);i++){
   const k=rand(i+74),z=r(v,45*k,216+rand(i)*215);
   at(...P((fan ? .46 : .22)+(fan ? .54 : .78)*k+.105*z,(rand(i+7)-.5)*(35+144*z)),r(z,0,.1)*(1-r(z,.28,1)),()=>star(0,0,11,5,1.6,i%2?lilac:cream))
  }
 }
 if(exportLayers)return {halo,head,impact,trail:(lane,t)=>shot(paths[0][lane],t)};
 return function draw(t,far=false,count=1,shake=true){
  const lanes=paths[+far],P=n=>lanes[n%lanes.length],last=(count-1)*gap,active=a=>Math.min(count-1,Math.max(0,Math.floor((t-a)/gap))),latest=a=>t-active(a)*gap;
  const u=latest(305)-305,b=latest(60),q=r(b,73,305),[x,y]=P(active(60))(.54*q+.46*q*q);
  const j=shake&&u>=0?11*Math.exp(-u/51)*C(u*.085):0,dx=Math.round(j*.76),dy=Math.round(j*.7);
  const fade=1-r(t,last+340,last+820),night=out(r(t,16,165))*fade;
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();g.translate(dx,dy);
  g.drawImage(bg,0,55,1280,489,0,55,1280,489);
  if(dy>0)g.drawImage(bg,0,55,1280,1,0,55-dy,1280,dy);
  if(dy<0)g.drawImage(bg,0,543,1280,1,0,544,1280,-dy);
  g.fillStyle='rgba(17,12,38,'+.29*night+')';g.fillRect(-10,42,1300,512);
  halo(t,r(t,12,66)*(1-r(t,last+171,last+456))*.84);
  for(let n=0;n<count;n++)shot(P(n),t-gap*n);
  const h=t-.76*Math.min(last,Math.max(0,t-265)),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,x,y,t<last+305?Math.min(269,Math.max(0,t*3)):t-last-35,.65);
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=backStar;
