// Keep v019's compression and rebound. Lift broad broken plates before release.
function stoneMeteor(ctx){
 const crush=typeof module==='undefined'?crushMeteor:require('./crush-v019.js');
 const {g,at,fill,r,out,rand}=ctx;
 const ink='#362b43',dark='#584964',mid='#907d99',pale='#c2aeba',rose='#e9cfd0',cream='#ffe3ac',lit='#fff5e2';
 // Uneven broken cap, dark side wall, broad mineral face and a short lit bevel.
 function rock(length,width,i,hot){
  const k=rand(i+9),b=rand(i+67);
  const A=[-.32,.28],B=[-.18,-.78],C=[.46+.25*k,-1],D=[.95,-.55+.26*b],
   E=[.82+.15*b,.22+.32*k],F=[.29,.85],G=[-.16,.71],M=[.34,-.12],N=[.69,.14];
  g.save();g.scale(length,width);
  fill([A,B,C,D,E,F,G],ink);
  g.scale(.95,.92);
  fill([A,B,C,M],hot?rose:mid);
  fill([C,D,N,M],hot?lit:pale);
  fill([D,E,N],hot?cream:rose);
  fill([M,N,E,F],i%3?mid:dark);
  fill([A,M,F,G],dark);
  fill([B,C,[.42,-.68],[-.08,-.52]],hot?lit:pale);
  fill([M,N,[.48,.13],F],pale);
  if(i%2)fill([C,[.48,-.41],[.61,-.48],M,[.56,-.59],[.49,-.56]],dark);
  else fill([A,[.1,.09],[.02,.22],[.18,.13]],mid);
  g.restore()
 }
 return crush(ctx,(u,flight,shadow)=>{
  // A broken rim stays planted for the initial heave. Each slab then
  // separates on its own arc, with the same position and tilt at release.
  const plates=[[-35,128,35,1.32,8],[37,154,37,1.04,0],[-67,119,26,.68,22],
   [65,112,25,.53,34],[-16,80,22,.88,0],[18,91,21,.73,14],
   [-82,75,18,.29,45],[85,73,17,.32,57],[-44,64,19,.42,10],[48,69,20,.38,4]];
  at(0,32,0,1-r(u,57,201),()=>{
   fill([[-142,2],[-55,-12],[-21,-9],[14,-23],[69,-10],[139,1],[36,10],[-53,8]],ink);
   fill([[-120,1],[-29,-6],[13,-16],[56,-6],[115,0],[18,4]],lit)
  });
  plates.forEach(([root,L,W,tilt,delay],i)=>{
   const age=u-delay;if(age<0)return;
   const side=Math.sign(root),rise=out(r(age,delay?0:-23,87)),release=88+Math.round(64*rand(i+55));
   const t=Math.max(0,age-release),duration=271+rand(i+81)*96;
   const f=flight(t,duration,L*.28,49+rand(i+13)*58,129+rand(i+46)*106);
   const scale=1-.69*r(t,0,duration),fade=1-r(t,duration*.85,duration*1.27+102);
   const x=root+side*f.x,y=33+i%3*2;
   shadow(x,y,30*scale,f.h,.36*fade*rise);
   at(x,y,0,fade*rise,()=>{
    g.beginPath();g.rect(-300,-420,600,427);g.clip();
    const split=r(t,0,145),length=L*(.34+.66*rise),width=W*(.52+.48*rise);
    const angle=-tilt+.19*(1-rise)+f.spin*(tilt+(i%3===0?-1.9:1.2+rand(i+11)));
    const cut=L*(.22+.22*rand(i+18)),slope=(i%2?1:-1)*.32;
    for(const cap of split>0&&i<6?[false,true]:[null]){
     g.save();
     g.translate(0,L*.448*(1-rise)-f.h-6);
     if(cap)g.translate(side*split*(43+rand(i)*54),-35*Math.sin(Math.PI*split));
     g.scale(side*scale,scale);g.rotate(angle);
     if(cap!==null){
      g.translate(cut,0);g.rotate(split*(cap?1.1:-.32));g.translate(-cut,0);
      const edge=cap?300:-300;
      g.beginPath();g.moveTo(edge,-100);g.lineTo(cut-100*slope,-100);
      g.lineTo(cut,0);g.lineTo(cut+12,3);g.lineTo(cut+100*slope,100);
      g.lineTo(edge,100);g.closePath();g.clip()
     }
     rock(length,width,i,true);g.restore()
    }
   })
  });
  for(let i=0;i<56;i++){
   const side=i%2?1:-1,age=u+(i<18?15:-18-i%8*12);
   if(age<0)continue;
   const duration=171+rand(i+38)*166,h=12+rand(i+13)**2*(i%6?59:144);
   const f=flight(age,duration,0,h,146+rand(i+19)*227);
   const x=side*(16+f.x)+17*f.spin,y=31+Math.sin(i*4)*9;
   const alpha=r(age,0,14)*(1-r(age,duration*.73,duration*1.29+60));
   const size=(6+rand(i+29)*20)*(1-.53*r(age,25,duration));
   at(x,y-f.h-3,0,alpha,()=>{
    g.scale(side,1);g.rotate(-.28+f.spin*(rand(i+99)-.5)*5);
    rock(size,size*(.28+.37*rand(i+64)),i+19,i%3===0)
   })
  }
 })
}
if(typeof module!=='undefined')module.exports=stoneMeteor;
