// Offline Supermassive study. One v028 gesture and one inward impact.
function supermassive(g,bg,poses,make,variant=null){
 const pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin,cl=x=>Math.max(0,Math.min(1,x)),r=(x,a,b)=>cl((x-a)/(b-a)),out=x=>1-(1-cl(x))**3;
 const rand=i=>{const v=S(7.319*i+1.7)*43578;return v-Math.floor(v)};
 const white='#fff9e8',gold='#ffcd81',pink='#ecc5ce',ice='#e2dcff',purple='#9081bf',ink='#080611';
 function at(x,y,rot,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha*=cl(f);fn();g.restore()}
 function disk(x,y,R,col){g.beginPath();g.arc(x,y,R,0,tau);g.fillStyle=col;g.fill()}
 function poly(c,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
 function glow(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,c);v.addColorStop(.4,c+'54');v.addColorStop(1,c+'00');g.fillStyle=v;g.fillRect(-1,-1,2,2)})}
 function ring(R,col,w){g.beginPath();g.arc(0,0,R,0,tau);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 function star(x,y,l,c){at(x,y,.17,1,()=>poly(c,[[0,-l],[1,-1],[l*.6,0],[1,1],[0,l],[-1,1],[-l*.6,0],[-1,-1]]))}
 // Separate combatants and indicators from the preview plate before lensing.
 const plate=make(1280,720),b=plate.getContext('2d'),actors=make(1280,720),a=actors.getContext('2d'),labels=make(1280,720),label=labels.getContext('2d');
 b.drawImage(bg,0,0);
 for(const [x,y,w,h,hud] of [[240,491,160,27,1],[757,357,118,99,0],[969,380,117,95,0],[741,456,151,50,1],[949,475,153,49,1],[789,302,51,49,1],[982,323,84,44,1]]){
  const src=b.getImageData(x,y,w,h),dst=a.createImageData(w,h);
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const k=4*(j*w+i),[R,G,B]=src.data.subarray(k,k+3);
   if(Math.max(R,G,B)<(hud?93:64))continue;
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){let n=k+4*(v*w+u);dst.data.set(src.data.subarray(n,n+4),n)}
  }
  (hud?label:a).putImageData(dst,x,y);b.drawImage(bg,571,y,75,h,x,y,w,h)
 }
 const field=make(1280,720),f=field.getContext('2d');
 if(variant)return variant({g,bg,poses,plate,actors,labels,field,f,at,disk,poly,glow,ring,star,r,out,rand});
 // A thin disk seen nearly edge-on. Its far side bends over the silhouette.
 function belt(time){
  function curve(v,k,side){
   const x=v*k,z=Math.sqrt(Math.max(0,1-v*v));
   if(side===0)return [x,.105*k*z+.025*S(v*4)];
   const arch=Math.exp(-Math.pow(Math.abs(x)/(1.02+.13*(k-1)),2.7));
   return [x,side===-1?-z*(.085*k+arch*(.62+.25*k)):z*(.08*k+arch*(.89+.045*k))]
  }
  function ribbon(k,w,start,end,side,c,alpha){
   const pts=[],n=56;
   for(let j=0;j<=n;j++)pts.push(curve(start+(end-start)*j/n,k,side));
   for(let j=n;j>=0;j--)pts.push(curve(start+(end-start)*j/n,k-w*Math.pow(Math.max(0,S(pi*j/n)),.6),side));
   at(0,0,0,alpha,()=>poly(c,pts))
  }
  glow(0,0,3.5,.45,pink,.37);glow(0,0,2,2,purple,.43);
  for(const side of [-1,1]){
   ribbon(2.72,1.63,-1,1,side,'#675776',.86);
   ribbon(2.46,1.17,-1,1,side,side<0?pink:purple,.92);
   ribbon(2.02,.61,-1,1,side,side<0?white:ice,1);
   for(let j=0;j<62;j++){
    const k=1.22+rand(j)*1.74,p=(rand(j+83)+time*(.0008/k))%1;
    ribbon(k,.024+rand(j+5)*.14,Math.max(-1,2*p-1.42),Math.min(1,2*p-.86),side,[gold,white,ice,ink,roseColor][j%5],.84*S(pi*p))
   }
  }
  disk(0,0,1,'#04030a');ring(1,white,.021);ring(1.039,gold,.009);
  ribbon(2.85,1.7,-1,1,0,'#544869',1);
  ribbon(2.55,1.19,-1,1,0,pink,1);ribbon(2.21,.72,-1,1,0,white,1);
  for(let j=0;j<100;j++){
   const k=1.17+rand(j+17)*1.83,p=(rand(j+151)+time*.0015/k)%1;
   ribbon(k,.025+rand(j)*.17,Math.max(-1,1-2*p-.35),Math.min(1,1-2*p+.25),0,[gold,white,ice,ink,purple][j%5],S(pi*p))
  }
  ribbon(2.66,.21,-.98,.16,0,white,.94);ribbon(2.22,.16,-.97,.12,-1,gold,.88);
  glow(-1.06,.17,.8,.19,gold,.48);glow(1.08,.15,.55,.14,ice,.42)
 }
 const roseColor='#d99481';
 return function draw(ms,count=10,far=false,lens=true,shake=true){
  const u=ms-370,t=ms-Math.min(54,Math.max(0,u))*(1-r(u,54,420)),v=t-370;
  const mass=Math.sqrt(cl(count/24)),R=52+56*mass,X=far?1023:814,Y=far?427:408;
  const open=out(r(t,45,255)),fall=r(t,295,370)**2,keep=1-r(v,-5,10);
  const size=R*open*(1-.93*fall),cx=X,cy=Y-(91+R*.37)*open*(1-fall);
  const night=out(r(t,0,230))*(1-r(v,35,570)),kick=shake&&u>=0?Math.exp(-u/60)*C(u*.13):0;
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,488);g.clip();
  g.translate(Math.round(7*kick),Math.round(5*kick));
  f.drawImage(plate,0,0);const shade=f.createLinearGradient(0,0,0,543);shade.addColorStop(0,'rgba(12,8,35,'+.69*night+')');shade.addColorStop(.72,'rgba(12,8,35,'+.60*night+')');shade.addColorStop(1,'rgba(12,8,35,0)');f.fillStyle=shade;f.fillRect(0,0,1280,720);
  for(let j=0;j<215;j++){f.fillStyle='rgba(225,211,255,'+night*(.22+.56*rand(j))+')';f.fillRect(rand(j+31)*1280,60+rand(j+12)*398,j%9?1:2,1.5)}
  g.drawImage(field,0,0);
  if(lens&&size>2&&keep>0){
   for(let j=52;j>=0;j--){
    const p=j/52,d=size*(1+1.85*p),zoom=1+.85*(1-p)**3;
    at(cx,cy,0,1,()=>{g.beginPath();g.arc(0,0,d,0,tau);g.clip();g.scale(zoom,zoom);g.drawImage(field,cx-d,cy-d,2*d,2*d,-d,-d,2*d,2*d)})
   }
  }
  if(size>1)at(cx,cy,-.23,keep,()=>{g.scale(size,size);belt(t)});
  const frame=Math.min(68,Math.round(18*r(t,0,285)+8*r(t,285,370)+42*r(t,370,1210)));
  g.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,226,273,176,225);
  glow(356,336,66,66,gold,.31*r(t,120,295)*(1-r(t,310,405)));
  g.drawImage(actors,0,0);if(night<.31)at(0,0,0,1-night/.31,()=>g.drawImage(bg,240,491,160,27,240,491,160,27));
  at(0,0,0,1-r(night,0,.31),()=>g.drawImage(bg,720,270,410,256,720,270,410,256));
  for(let j=0;j<Math.round(42+mass*46);j++){
   const p=r(t,36+rand(j)*182,318+rand(j+19)*74);
   if(p<=0||p>=1)continue;
   const angle=rand(j+92)*tau+1.42*p*p,dist=(R+95+rand(j+7)*185)*(1-p**2)+size*.82;
   const x=cx+C(angle)*dist,y=cy+S(angle)*dist*.69;
   at(x,y,Math.atan2(.69*S(angle),C(angle))-.57*p,out(p*4)*(1-r(p,.84,1)),()=>{
    const k=(.33+rand(j+13)*.91)*(1-.65*p);g.scale(k,k);
    if(j%3){poly(j%2?ice:gold,[[-4,0],[2,-1.3],[8+90*p**3,0],[1,1.4]]);return}
    g.rotate(j+2*p);poly('#53465f',[[-12,-4],[-3,-14],[13,-7],[9,9],[-5,12]]);
    poly('#bea6ba',[[-12,-4],[-3,-14],[13,-7],[0,1]]);poly(white,[[-3,-14],[13,-7],[1,-7],[-9,-5]])
   })
  }
  const hit=u<0?0:1-r(v,12,154);
  at(X,Y,-.23,hit,()=>{
   glow(0,0,195,89,ice,.66);disk(0,0,16,ink);ring(17,white,2.5);
   poly(white,[[-164,0],[-16,-4],[0,-8],[17,-3],[169,0],[12,3],[0,6],[-18,3]]);
   star(0,0,42,white)
  });
  at(X,Y,0,u<0?0:r(v,0,36)*(1-r(v,87,430)),()=>{
   const radius=17+(R*.78-8)*out(r(v,0,68))*(1-r(v,68,445)**2);
   ring(radius,ice,1.5);
   for(let j=0;j<24;j++){const a=rand(j)*tau,d=radius*(1+rand(j+18)*.25);disk(C(a)*d,S(a)*d,1+rand(j+4),j%3?ice:gold)}
  });
  g.drawImage(labels,0,0);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=supermassive;
