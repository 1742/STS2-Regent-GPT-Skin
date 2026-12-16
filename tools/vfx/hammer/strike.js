// Hammer v001. All positions are in the 1280 x 720 preview arena.
function hammer(g,bg,poses,make,variant=null){
 const light=(typeof module==='undefined'?impactStudy:require('../shared/impact.js'))(make,{},true,()=>{});
 const {sin:S,cos:C,PI}=Math,cl=x=>Math.max(0,Math.min(1,x)),r=(t,a,b)=>cl((t-a)/(b-a)),out=x=>1-(1-x)**3,smooth=x=>x*x*(3-2*x);
 const rand=i=>{const x=S(1.742+i*42.392)*43758.443;return x-Math.floor(x)};
 const ink='#20182f',dark='#383153',steel='#777599',silver='#d8d9f3',white='#fffce7',gold='#ffc96a',edge='#fff1b4',brass='#b36741',blue='#86ebff',vio='#af9ff9';
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=cl(f);fn();g.restore()}
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function fill(c,b,w){g.fillStyle=c;g.fill();if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke()}}
 function poly(p,c,b,w=2){path(p);g.closePath();fill(c,b,w)}
 function line(p,c,w=1){path(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function star(x,y,w,h,c){poly([[x-w,y],[x-w*.16,y-h*.14],[x,y-h],[x+w*.16,y-h*.14],[x+w,y],[x+w*.16,y+h*.14],[x,y+h],[x-w*.16,y+h*.14]],c)}
 function glow(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);const d=g.createRadialGradient(0,0,0,0,0,1);d.addColorStop(0,c);d.addColorStop(.4,c+'66');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(-1,-1,2,2)})}
 function ring(x,y,w,h,a,b,c,k,tilt=0){g.beginPath();g.ellipse(x,y,w,h,tilt,a,b);g.strokeStyle=c;g.lineWidth=k;g.stroke()}
 function metal(t,heat){
  // Long fluted haft, wrapped grip and a spear-shaped counterweight.
  g.save();g.scale(.86,1);
  poly([[-394,0],[-343,-22],[-325,-12],[-115,-16],[-69,-37],[-61,36],[-113,17],[-328,12],[-343,21]],dark,ink,5);
  poly([[-391,0],[-342,-19],[-318,-8],[-342,-9]],silver);
  poly([[-388,0],[-344,15],[-321,4],[-345,8]],brass);
  poly([[-359,0],[-341,-6],[-330,0],[-342,6]],blue);
  poly([[-324,-11],[-104,-15],[-79,-25],[-115,-5],[-324,-5]],steel);
  line([[-318,-10],[-111,-14],[-76,-28]],silver,2);
  line([[-317,9],[-133,12],[-84,24]],brass,3);
  for(let i=0;i<9;i++){const x=-312+i*13;poly([[x,-10],[x+6,-10],[x+18,10],[x+12,10]],i%3?steel:brass)}
  for(const x of [-327,-196,-127,-107]){
   const h=x>-150?19:15;
   poly([[x,-h],[x+9,-h-1],[x+10,h],[x,h]],gold,ink);
   line([[x+2,-h+1],[x+2,-2]],edge,3);line([[x+4,3],[x+4,h]],brass,5)
  }
  star(-157,0,23,5,edge);
  g.restore();
  glow(0,0,172,173,'#9188ff',.48);
  // The far bevel and underside stay dark so the striking face reads as solid.
  poly([[-92,-92],[-65,-114],[58,-114],[96,-88],[85,-54],[72,-43],[72,43],[98,66],[94,101],[64,119],[-69,119],[-99,98],[-99,69],[-74,44],[-74,-48]],dark,ink,6);
  poly([[54,-111],[94,-87],[80,-51],[67,-40],[66,44],[94,69],[89,99],[58,116],[39,85]],steel);
  poly([[61,-92],[81,-79],[65,-44],[65,44],[88,76],[57,88]],ink);
  poly([[70,-51],[77,-58],[76,42],[68,37]],'#6667ba');
  poly([[-96,97],[90,97],[63,117],[-69,117]],ink);
  poly([[-80,102],[70,102],[57,110],[-66,110]],heat>.3?gold:vio);
  const gem=[[-69,-59],[-28,-76],[44,-65],[57,-41],[57,41],[34,72],[-47,66],[-68,41]];
  poly(gem,'#524d9b',gold,4);
  g.save();path(gem);g.clip();
  poly([[-70,-63],[37,-69],[58,-22],[-34,54],[-69,35]],'#6974d3');
  poly([[-69,35],[57,-44],[53,27],[-11,69],[-51,60]],'#67c6ee');
  poly([[-64,49],[-19,25],[16,31],[62,-15],[51,46],[-9,70]],'#ac9cef');
  poly([[-62,-42],[-44,-52],[-57,17]],blue);
  poly([[52,-31],[46,27],[26,47],[53,35]],blue);
  glow(-5,0,74,74,blue,.86);
  for(let i=0;i<48;i++){let x=rand(i)*116-64,y=rand(i+53)*117-58,k=(i%9?1.5:5)*(.85+.3*S(i+t*.014));star(x,y,k,k*1.4,white)}
  ring(-5,0,54,17,.2,5.9,edge,1.6,-.59);ring(-5,0,32,32,0,5.3,silver,1.3);
  star(-5,0,37,48,'#448fc4');star(-5,0,31,44,white);star(-5,0,8,15,blue);
  g.restore();
  // Paired forged caps with gold corners, silver facets and a central clasp.
  for(const s of [-1,1])at(0,0,0,1,()=>{
   g.scale(1,s);
   poly([[-98,72],[-78,47],[-80,28],[-52,50],[-18,57],[-6,43],[9,56],[39,49],[67,27],[65,47],[93,69],[90,98],[57,104],[-72,104],[-98,95]],dark,ink,4);
   poly([[-97,72],[-78,47],[-80,28],[-52,50],[-17,57],[-41,67],[-68,58],[-85,80]],gold);
   poly([[-79,31],[-54,53],[-24,58],[-55,58]],edge);
   poly([[8,56],[38,49],[67,27],[64,49],[92,69],[63,62],[48,69]],gold);
   poly([[14,56],[41,49],[65,30],[46,55]],edge);
   poly([[-97,75],[-71,87],[-41,77],[-6,91],[32,76],[58,86],[92,70],[90,98],[56,104],[-71,104],[-98,95]],steel);
   poly([[-96,78],[-70,90],[-41,78],[-57,97],[-89,94]],silver);
   poly([[-40,79],[-6,92],[31,78],[18,97],[-61,97]],silver);
   poly([[33,79],[58,87],[90,72],[61,99]],dark);
   line([[-96,95],[-71,103],[56,103],[90,96]],s<0?white:gold,3);
   poly([[-27,66],[-6,42],[15,65],[-6,88]],gold,ink);
   poly([[-19,66],[-6,50],[7,65],[-6,80]],dark);star(-6,65,8,12,blue);
   line([[-90,76],[-68,62],[-39,70]],brass,3);line([[18,69],[44,60],[63,65]],brass,3)
  });
  if(heat>0)at(0,0,0,heat,()=>{glow(0,106,158,60,'#ff982e',.85);line([[-69,117],[63,117],[92,99]],white,5)})
 }
 const hit=340;
 function pose(p,X,Y){
  const q=1-p;
  return [205*q*q*q+3*384*q*q*p+3*(X-74)*q*p*p+X*p**3,196*q**3+3*133*q*q*p+3*126*q*p*p+(Y-116)*p**3,-1.31+1.34*p];
 }
 function sweep(X,Y,p,u){
  const a=Math.max(0,p-.86)+.84*out(r(u,12,310));
  if(p<=a)return;
  function band(offset,width,color,f){
   const l=[],h=[];
   for(let i=0;i<=52;i++){const z=i/52,v=a+(p-a)*z,[x,y]=pose(v,X,Y),[nx,ny]=pose(v+.0001,X,Y),b=Math.atan2(ny-y,nx-x),w=width*z**.8;
    for(const [arr,k] of [[l,offset-w],[h,offset+w]])arr.push([x+S(b)*k,y-C(b)*k])
   }
   at(0,0,0,f*(1-r(u,22,262)),()=>poly(l.concat(h.reverse()),color))
  }
  band(0,96,'#7264c4',.28);band(43,53,vio,.48);band(65,22,silver,.85);band(72,8,white,1);
  for(let i=0;i<14;i++)band(-91+rand(i)*198,i%4?1.5:3,i%3?white:gold,.84)
 }
 function sparks(X,Y,u){
  if(u<0)return;
  const flash=1-r(u,32,190),wave=out(r(u,0,360));
  glow(X,Y,269,130,'#ffb243',flash*.84);
  glow(X,Y+26,335,46,'#ff9323',.63*(1-r(u,40,470)));
  for(const s of [-1,1])at(X,Y+12,0,1-r(u,40,330),()=>{
   g.scale(s*(.18+wave),.5+.5*wave);
   poly([[0,0],[132,-5],[197,-19],[258,-52],[211,-15],[163,-5],[242,-7],[119,4]],gold);
   poly([[17,1],[142,-5],[209,-19],[170,-5],[112,0]],white);
   ring(0,0,282,32,-.45,.88,edge,2)
  });
  for(let i=0;i<206;i++){
   const s=i%2?1:-1,k=rand(i+19),v=u-55*rand(i+39)**3,life=190+480*rand(i+51);
   if(v<0||v>=life)continue;
   const a=.04+rand(i+85)**2*1.06,speed=.48+1.72*k,dx=s*C(a)*speed,dy=-S(a)*speed+.10;
   const d=v/(1+.0017*v),x=X+s*(18+52*rand(i+7))+dx*d;
   let y=Y+dy*d+.00135*v*v,vy=dy/(1+.0017*v)**2+.0027*v;
   const floor=Y+16+rand(i+172)*36;
   if(y>floor){y=floor-(y-floor)*.22;vy*=-.22}
   const w=.6+rand(i+9)*2.4,L=(i%4?6:38)*(1.3+k)*(1-r(v,0,life))+.6;
   at(x,y,Math.atan2(vy,dx/(1+.0017*v)**2),1-r(v,life*.46,life),()=>{
    poly([[-L,0],[-2,-w],[4,0],[-2,w]],i%4?'#ff982b':'#ff6c19');
    poly([[-L*.68,0],[0,-w*.57],[3,0],[0,w*.57]],v<life*.54?white:gold);
    if(i%13===0)glow(0,0,13,9,'#ffac2c',.75)
   })
  }
  at(X,Y,0,flash,()=>{star(0,0,220,26,gold);star(0,0,162,18,white);glow(0,0,110,44,white,1)})
 }
 if(variant)return variant({g,bg,poses,light,S,C,PI,r,out,smooth,rand,at,poly,line,glow,ring,sparks});
 return function draw(t,far=false,shake=true){
  const X=far?1023:814,Y=far?430:411,u=t-hit,appear=out(r(t,23,125)),fade=1-smooth(r(u,201,508));
  const p=r(t,148,hit)**1.94,bounce=out(r(u,62,246)),wind=1-smooth(r(t,61,151));
  let [x,y,a]=pose(p,X,Y);x+=wind*35-bounce*51;y+=wind*36-bounce*81+smooth(r(u,238,502))*18;a+=wind*.23-bounce*.20;
  const night=appear*(1-r(u,118,640));
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  if(shake)light.camera(g,bg,u+270);
  g.fillStyle='rgba(23,13,41,'+night*.33+')';g.fillRect(-12,40,1304,530);
  glow(x,y,224,196,'#958aff',.32*appear*fade);
  sweep(X,Y,p,u);
  at(x,y,a,appear*fade,()=>{const k=.79+.21*appear;g.scale(k,k);metal(t,u<0?0:1-r(u,38,244))});
  if(u>164)for(let i=0;i<66;i++){
   const z=r(u,164+rand(i)*190,510+rand(i+5)*230);
   if(z<=0||z>=1)continue;
   const k=(2+rand(i+13)*6)*(1-z);
   star(x-70+rand(i+7)*146+(rand(i+8)-.5)*100*z,y-95+rand(i+18)*186-112*z,k,k*1.4,i%3?silver:gold)
  }
  const h=t-Math.min(62,Math.max(0,u)),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,x,y,t<hit?Math.min(269,Math.max(0,t)):270+u,.76);
  sparks(X,Y,u);
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=hammer;
