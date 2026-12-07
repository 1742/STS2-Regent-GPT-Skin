// Faceted astral hammer. The gate anchors the swing while the haft extends to reach the target.
function prismHammer({g,bg,poses,light,S,C,PI,r,out,smooth,rand,at,poly,line,glow,ring,sparks}){
 const bone='#fff7e5',ivory='#e7dfde',lav='#b9b1d0',slate='#655d7c',shadow='#342d47',black='#191726',ore='#d6a766',pale='#ffe4a4',ice='#c1f5ff';
 function gate(t,f){
  at(478,327,-.12,f,()=>{
   glow(0,0,85,148,'#ead9ff',.55);
   for(let j=0;j<3;j++){
    const x=32+j*9,y=74+j*17,a=t*.002*(j===1?-1:1);
    for(let i=0;i<4;i++){
     const b=a+i*PI/2;
     ring(0,0,x,y,b,b+1.32,j===1?bone:ore,j===1?2:1);
     const u=x*C(b),v=y*S(b);
     poly([[u-4,v],[u,v-9],[u+4,v],[u,v+9]],bone)
    }
   }
   for(let i=0;i<40;i++){const a=i*PI/20+t*.001,k=i%5?1.04:1.12;line([[43*C(a),96*S(a)],[43*k*C(a),96*k*S(a)]],pale,1)}
   poly([[-31,0],[0,-61],[25,0],[0,61]],shadow);
   poly([[-25,0],[0,-52],[5,0],[0,52]],ivory);
   poly([[0,-52],[21,0],[0,52],[6,0]],ore)
  })
 }
 function block(t,h){
  // A continuous dark recess divides two massive, chamfered silver dies.
  poly([[-86,-92],[-63,-111],[61,-111],[99,-84],[99,91],[64,116],[-65,116],[-86,97]],black);
  poly([[56,-106],[97,-83],[97,89],[56,110]],shadow);
  poly([[67,-69],[88,-59],[88,66],[67,78]],'#151520');
  line([[77,-48],[77,51]],ore,1.5);
  poly([[-75,-56],[48,-62],[48,60],[-75,55]],'#292339');
  for(const s of [-1,1])at(0,0,0,1,()=>{
   g.scale(1,s);
   poly([[-89,55],[-41,55],[-14,79],[15,55],[59,55],[99,70],[99,92],[63,115],[-66,115],[-89,98]],slate);
   poly([[-89,55],[-41,55],[-14,79],[15,55],[59,55],[59,101],[-71,101],[-89,90]],s<0?ivory:lav);
   poly([[-89,55],[-41,55],[-14,79],[-72,92]],s<0?bone:ivory);
   poly([[-14,79],[15,55],[59,55],[23,95],[-71,101]],s<0?lav:slate);
   poly([[59,55],[99,70],[99,91],[60,101]],shadow);
   poly([[59,55],[99,70],[69,71]],slate);
   poly([[-89,90],[-71,101],[60,101],[99,91],[63,115],[-66,115],[-89,98]],s<0?ivory:black);
   line([[-88,92],[-71,104],[60,104],[96,94]],s<0?bone:ore,2);
   line([[-87,50],[-39,50],[-14,72],[13,50],[58,50],[96,63]],ore,2);
   poly([[-85,41],[-85,7],[-65,25],[-36,49],[-42,44]],slate);
   poly([[-85,41],[-85,7],[-75,33],[-43,44]],ivory);
   poly([[56,42],[56,8],[16,44]],slate);
   line([[-74,86],[-65,91],[36,91]],s<0?ore:ivory,1);
   for(let i=0;i<7;i++)line([[22+i*4,78],[18+i*4,82]],shadow,1)
  });
  // Narrow luminous cut through the central void. No outlined badge or star pattern.
  glow(-14,0,92,76,'#a68fff',.59);
  poly([[-81,0],[-16,-62],[53,0],[-16,62]],'#53457b');
  poly([[-81,0],[-16,-62],[-31,1]],lav);
  poly([[-31,1],[-16,-62],[53,0]],'#8c88c8');
  poly([[-31,1],[53,0],[-16,62]],'#574f89');
  poly([[-81,0],[-31,1],[-16,62]],'#a5bbef');
  poly([[-16,-59],[-9,-5],[45,0],[-11,4],[-16,58],[-22,5],[-77,0],[-21,-5]],ice);
  poly([[-16,-44],[-13,-2],[33,0],[-14,2],[-16,42],[-18,2],[-61,0],[-18,-2]],bone);
  glow(-16,0,64,40,ice,.32+.12*S(t*.026));
  if(h>0)at(0,0,0,h,()=>{glow(0,110,184,72,'#ffad60',.9);line([[-66,115],[63,115],[99,92]],bone,5)})
 }
 function wave(X,Y,p,u){
  if(p<.08||u>430)return;
  const flight=out(r(u,22,480)),f=r(p,.08,.85)*(1-r(u,125,430));
  at(X+flight*330,Y-135*(1-p),0,f*r(p,.55,1),()=>{
   // A vertical crescent peels away from the outer edge and travels past contact.
   const end=1-r(u,106,440)*.68;
   function band(d,w,c,alpha){
    const a=[],b=[];
    for(let i=0;i<=48;i++){
     const z=i/48,q=z*end,k=Math.sin(PI*z)**.8;
     const x=91+242*q-465*q*q+d*k,y=-5-445*q;
     a.push([x,y]);b.push([x-w*k,y])
    }
    at(0,0,0,alpha,()=>poly(a.concat(b.reverse()),c))
   }
   band(0,95,'#73628b',.64);band(0,61,'#c8b6f4',.96);band(0,34,bone,1);
   band(-66,6,ore,1);band(12,2,ivory,.88);band(-105,2,lav,.7);
   for(let i=0;i<9;i++){
    const q=rand(i+5)*.85,x=121+242*q-465*q*q+rand(i)*38,y=-410*q-30;
    poly([[x,y],[x+7,y-6],[x+3,y-21],[x+14,y-7]],i%2?ivory:ore)
   }
  })
 }
 function shards(X,Y,u){
  if(u<0)return;
  for(let i=0;i<17;i++){
   const s=i%2?1:-1,k=rand(i+2),z=r(u,22*k,510+rand(i+17)*190),rise=out(r(z,0,.28)),fall=smooth(r(z,.34,1));
   const x=X+s*(22+40*k+(57+105*rand(i+25))*z),y=Y+27+rand(i+9)*15-24*rise+42*fall;
   at(x,y,s*(.24+rand(i+7)*1.08+z*.43),rise*(1-fall),()=>{
    const h=(32+86*k)*(1-fall),w=h*(.13+rand(i+37)*.17);
    poly([[-w,0],[-w*.74,-h*.57],[0,-h],[w,-h*.33],[w*.6,0]],shadow);
    poly([[-w*.74,-h*.57],[0,-h],[w*.18,-h*.24],[-w,0]],i%3?lav:ivory);
    poly([[0,-h],[w,-h*.33],[w*.18,-h*.24]],i%2?bone:ore);
    line([[-w*.74,-h*.57],[0,-h]],bone,1.6)
   })
  }
 }
 return function draw(t,far=false,shake=true){
  const X=far?1023:814,Y=far?430:411,u=t-300,p=r(t,157,300)**2.15;
  const show=out(r(t,20,155)),fade=1-smooth(r(u,186,475)),bounce=out(r(u,78,260));
  const reach=X-478,tilt=Math.atan2(Y-116-327,reach);
  const a=tilt-(.48+.06*r(t,75,160))*(1-p)-bounce*.13;
  const L=(reach/C(tilt))*(Math.min(.72,224/reach)*(1-p)+p)*(.36+.64*show);
  const x=478+L*C(a),y=327+L*S(a);
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  if(shake)light.camera(g,bg,u+270);
  g.fillStyle='rgba(19,14,37,'+.32*show*(1-r(u,170,640))+')';g.fillRect(-12,40,1304,530);
  gate(t,out(r(t,5,90))*(1-r(u,275,665)));
  at(0,0,0,show*fade,()=>{
   line([[355,326],[478,327]],pale,1);ring(406,327,10,28,-.12,t*.001+5.4,ivory,1.4,-.16);
   glow(406,327,42,52,pale,.36)
  });
  glow(360,328,117,97,'#e4ceff',.37*show*fade);
  glow(x,y,235,220,'#bfb3ff',.32*show*fade);
  wave(X,Y,p,u);
  at(478,327,a,show*fade,()=>{
   poly([[-16,0],[18,-22],[55,-12],[L-66,-17],[L-54,21],[45,11],[14,22]],shadow);
   poly([[0,0],[20,-19],[52,-9],[L-58,-16],[L-58,-3],[48,1]],ivory);
   poly([[0,0],[48,1],[L-58,-3],[L-58,6],[48,5]],slate);
   line([[29,9],[L-54,13]],ore,2);
   for(const k of [36,48,L-105,L-99])line([[k,-16],[k,16]],pale,2);
   if(u>=0)glow(L*.52,0,L*.6,35,pale,.65*(1-r(u,52,250)))
  });
  at(x,y,(a-tilt)*.85,show*fade,()=>{const k=.48+.52*show;g.scale(k,k);block(t,u<0?0:1-r(u,60,258))});
  const h=t-Math.min(75,Math.max(0,u)),i=Math.min(68,Math.round(10*r(h,0,15)+8*r(h,15,45)+7*r(h,45,70)+7*r(h,70,270)+Math.max(0,h-270)/20));
  light.actor(g,poses,i,x,y,t<300?Math.min(269,Math.max(0,t)):270+u,1.13);
  shards(X,Y,u);sparks(X,Y,u);
  for(const [bx,by] of [[743,456],[951,477]])g.drawImage(bg,bx,by,148,18,bx,by,148,18);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=prismHammer;
