// Lunar Blast. One moon and a sustained pencil of light, with one travelling
// compression and one impact per hit. All samples are independent for scrubbing.
function lunar(g,bg,poses,make,silver=false,layersOnly=false){
 const tone=(original,regent)=>silver?regent:original;
 const tau=2*Math.PI,C=Math.cos,S=Math.sin,R=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),out=x=>1-(1-x)**3;
 const rand=i=>{const x=S(18.37*i+4)*47161;return x-Math.floor(x)};
 const ink=tone('#14182a','#231c31'),slate=tone('#394651','#52405c'),sea=tone('#527681','#86738f'),ice=tone('#a5f6fa','#e9dff4'),cyan=tone('#50dbe9','#bca6dc'),milk=tone('#e2ffff','#fff0da'),white=tone('#ffffff','#fffdf9');
 const P=(a,d)=>[C(a)*d,S(a)*d];
 const gold=silver?'#ffdc92':ice;
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=Math.min(1,f);fn();g.restore()}
 function poly(c,p){g.beginPath();for(const [x,y] of p)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()}
 function disc(c,x,y,d){g.beginPath();g.arc(x,y,d,0,tau);g.fillStyle=c;g.fill()}
 function glow(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(.36,c+'65');grad.addColorStop(1,c+'00');g.fillStyle=grad;g.fillRect(-1,-1,2,2)})}
 function arc(c,a,span,d,w,dr=0,n=16){
  const p=[],q=[];for(let i=0;i<=n;i++){const z=i/n,b=a+span*z,l=d+dr*z,v=w*S(Math.PI*z)*(1.38-z);
   p.push(P(b,l+v*.22));q.push(P(b,l-v))}
  poly(c,p.concat(q.reverse()))
 }
 function glint(x,y,s,c){poly(c,[[x-s,y],[x-s*.15,y-s*.15],[x,y-s*1.6],[x+s*.15,y-s*.15],[x+s,y],[x+s*.15,y+s*.15],[x,y+s*1.6],[x-s*.15,y+s*.15]])}
 function rock(x,y,s,a,k,hot){
  at(x,y,a,1,()=>{g.scale(s,s*(.57+.43*rand(k+73)));
   const d=.3+.5*rand(k),e=.26+.46*rand(k+12);
   poly(ink,[[-1,-.1],[-.6,-.77],[d,-1],[1,-.16],[e,.71],[-.39,.93]]);
   poly(slate,[[-.87,-.1],[-.55,-.69],[d,-.88],[.86,-.13],[e,.6],[-.36,.8]]);
   poly(hot?tone('#78bad5','#b19fc2'):sea,[[-.87,-.1],[-.55,-.69],[d,-.88],[.3,-.14],[-.36,.32]]);
   poly(hot?milk:ice,[[-.87,-.1],[-.55,-.69],[d,-.88],[-.36,-.46],[-.57,.06]]);
   poly(tone('#242a44','#392c46'),[[.3,-.14],[.86,-.13],[e,.6],[-.36,.8],[-.36,.32]])
  })
 }
 // The outer basalt stays still while successive broken shelves rotate
 // inside the crater. Off-axis placement gives the illuminated limb depth.
 function moon(t,charge,kick,turn){
  glow(0,0,295,295,cyan,.19+.17*kick);
  disc(ink,0,0,206);disc(tone('#83e7ed','#ebd6b1'),0,0,202);disc(tone('#25313e','#3c3047'),-3,-3,201);
  g.save();g.beginPath();g.arc(0,0,199,0,tau);g.clip();
  disc(tone('#405664','#60516b'),53,57,183);disc(tone('#1c2531','#2c2339'),-70,-75,171);
  for(let i=0;i<41;i++){
   const a=rand(i)*tau,d=115+rand(i+4)*92,s=5+rand(i+16)**2*34;
   at(...P(a,d),a,.87,()=>{g.scale(.37+.37*(1-d/210),1);
    poly(tone('#526772','#73647c'),[[-s,0],[-s*.48,-s],[s*.64,-s*.68],[s,s*.31],[0,s]]);
    poly(tone('#172430','#251c32'),[[-s,0],[-s*.48,-s],[s*.58,-s*.62],[s*.68,s*.16],[0,s*.7]]);
    poly(tone('#34444f','#473b54'),[[-s,0],[0,s*.7],[s*.68,s*.16],[0,s*.3]])})
  }
  at(47,31,.33,1,()=>{
   g.scale(.82,1);disc(tone('#172735','#2b213b'),0,0,148);
   const radii=[150,119,90,63,39],colors=[tone('#344954','#514358'),tone('#44626b','#73617d'),tone('#57828a','#9987ac'),tone('#77b9bd','#c5b4d2'),ice];
   for(let j=0;j<5;j++){
    const radius=radii[j]*(1-.1*charge+.08*kick),n=6+j%2;
    for(let i=0;i<n;i++){
     const b=i*tau/n+j*.68+turn*(.4+j*.21),d=radius*(.94+.09*rand(i+17*j));
     at(0,0,b,1,()=>{
      g.scale(d,d);
      poly(colors[j],[[.57,-.46],[.98,-.37],[1.04,-.05],[.86,.36],[.55,.59],[.68,.31],[.56,.39],[.72,.02]]);
      poly(j<2?sea:tone('#a0e1e5','#f4dfc9'),[[.98,-.37],[1.04,-.05],[.86,.36],[.55,.59],[.81,.28],[.94,-.04]]);
      poly(j<2?tone('#223240','#392d47'):tone('#385865','#5e4c70'),[[.57,-.46],[.98,-.37],[.8,-.28],[.72,.02],[.56,.39]]);
      if((i+j)%3!==1)at(0,0,0,.25+.6*charge,()=>poly(j<2?cyan:(silver?gold:milk),[[.72,.02],[.8,-.28],[.97,-.35],[.83,-.22],[.76,.11],[.56,.39]]))
     })
    }
   }
  });g.restore();
  arc(gold,-.41,2.58,203,5);arc(milk,.45,.85,203,2);
  for(let i=0;i<3;i++){
   const a=turn*.65+i*tau/3;
   at(47,31,.33,.85,()=>{g.scale(.8,1);arc(i===1?cyan:ice,a,1.47,218,19,-78,9);arc(milk,a+.13,.84,209,7,-46,6)})
  }
  glow(47,31,128,128,cyan,.32+.55*charge);
  disc(gold,47,31,9+charge*14+kick*13);disc(white,47,31,5+charge*12+kick*9);
  glint(47,31,17+kick*45,white)
 }
 function beam(L,t,ages,alpha,continuous,thin){
  // Each section samples the pulse slightly later toward the target.
  const profile=z=>{
   let p=0;
   for(const u of ages){const v=u+46*(1-z);p=Math.max(p,R(v,-16,3)*(1-R(v,32,155))**2)}
   return p
  };
  const edge=(z,side,scale)=>{const p=profile(z),w=(continuous?2.6*thin:0)*(1+z)+p*(11+27*z);
   return [L*z,side*w*scale*(1+.065*S(z*28+t*.041+side)+.042*S(z*55-t*.09))]};
  at(0,0,0,alpha,()=>{
   const end=out(R(t,178,240)),zs=Array.from({length:55},(_,i)=>end*i/54);
   const power=Math.max(...zs.map(profile));
   glow(L*end*.5,0,L*end*.69,20+power*63,cyan,(continuous?.18:0)+power*.46);
   for(const [c,k] of [[tone('#48bcd99c','#9981bf99'),1.42],[cyan,1.05],[ice,.87],[white,.55]]){
    poly(c,zs.map(z=>edge(z,-1,k)).concat(zs.map(z=>edge(z,1,k)).reverse()))
   }
   for(let i=0;i<23;i++){
    const z=(t*.0029+rand(i))%1;if(z<0||z>end)continue;
    const p=profile(z),side=i%2?1:-1,y=edge(z,side,1)[1]+side*(7+rand(i+6)*28);
    at(z*L,y,0,(continuous?.25:0)+p,()=>poly(i%3?(silver&&i%2?gold:ice):white,[[-16-p*55,0],[0,-1-p*2],[12,0],[-3,1+p]]))
   }
   for(const u of ages){
    const z=R(u,-54,48);at(L*z,0,0,R(u,-62,-35)*(1-R(u,0,48)),()=>{
     g.scale(.29,1);arc(silver?gold:milk,.4,2.9,50,7,24,12);arc(ice,3.9,2.1,59,10,-12,10)
    })
   }
  })
 }
 // Work in beam coordinates so the pressure front follows either target.
 function contact(u,j,k,angle,mode){
  const p=out(R(u,0,245)),flash=(1-R(u,12,112))**2;
  glow(0,26,212,59,cyan,.48*(1-R(u,0,290)));
  at(0,34,0,1-R(u,24,276),()=>{
   g.scale(k,.18*k);
   for(let i=0;i<5;i++)arc(i%2?cyan:ice,i*1.26+p*.25,1.12,40+142*p,15*(1-p)+3)
  });
  at(0,0,angle,k,()=>{
   g.scale(k,k);
   if(mode==='ring')at(25*p,0,0,1-R(u,40,227),()=>{
    g.scale(.44,1);
    const d=51+67*p;
    for(let i=0;i<3;i++){
     const a=i*2.09+.4*j+p*.48;
     arc(slate,a,1.99,d+3,40-25*p);
     arc(cyan,a,1.95,d,32-22*p);
     arc(white,a,1.86,d-2,20-15*p);
     arc(gold,a+.2,1.26,d+6,3)
    }
   });
   at(0,0,0,1-R(u,22,154),()=>{
    for(let i=0;i<16;i++){
     const n=i+39*j,s=i%2?1:-1,b=mode==='ring'?s*(.05+.52*rand(n)):s*(.77+1.12*rand(n));
     const d=(35+rand(n+2)*108)*(.65+p),w=(mode==='ring'?7:17)*(1-p*.75)*(.45+rand(n+9));
     at(0,0,b,1,()=>{
      const x=12+p*d*.44;
      poly(i%3?cyan:slate,[[x,-w],[d*.79,-w*.42],[d,0],[x,w]]);
      poly(i%5?white:gold,[[x,-w*.5],[d*.93,0],[x,w*.33]])
     })
    }
   });
   if(mode==='ring')at(0,0,0,1-R(u,14,115),()=>poly(white,[[-46,-12],[32,-15],[158+92*p,0],[23,14],[-46,12]]));
   glow(0,0,106,86,ice,.75*flash);
   at(0,0,0,flash,()=>{g.scale(1,.78);disc(white,0,0,28)})
  });
  for(let i=0;i<32;i++){
   const n=i+j*47,z=R(u,0,230+rand(n+1)*306),s=i%2?1:-1;
   const dx=mode==='ring'?32+rand(n)*201:s*(34+rand(n)*145);
   const dy=mode==='ring'?dx*S(angle)+s*rand(n+5)*104:-rand(n+5)*152;
   const x=dx*(.17+.83*out(z)),y=dy*out(z)-95*z+201*z*z;
   at(x*k,y*k,0,1-R(z,.36,1),()=>{
    if(i<16)rock(0,0,(4+rand(n+8)*(mode==='ring'?8:18))*(1-z),z*6+n,n,true);
    else at(0,0,Math.atan2(dy,dx),1,()=>poly(i%3?ice:gold,[[0,-2],[24*(1-z),0],[0,2],[-6,0]]))
   })
  }
 }
 function impact(u,j,final,angle,mode){
  if(u<0||u>650)return;
  if(mode!=='star')return contact(u,j,final?1.22:1,angle,mode);
  const hit=(1-R(u,24,146))**2,p=out(R(u,0,272)),k=final?1.18:1;
  glow(0,30,200,48,cyan,.42*(1-R(u,0,310)));
  for(const side of [-1,1])at(0,34,0,1-R(u,28,260),()=>{
   g.scale(side*k*(.22+.78*p),.7+p*.3);
   poly(tone('#659dbf','#a58eb4'),[[0,1],[76,-9],[145,-37],[110,-14],[164,-30],[128,-9],[51,4]]);
   poly(milk,[[0,0],[78,-8],[153,-37],[115,-17],[70,-3]])
  });
  for(let i=0;i<28;i++){
   const n=i+53*j,a=rand(n)*tau,d=52+rand(n+4)*126,z=R(u,0,210+rand(n+17)*362);
   const x=(C(a)*d+34)*(.42+.77*out(z)),y=S(a)*d*.48*(.68+.32*z)-4*z*(1-z)*(25+rand(n+36)*85)+z*z*123;
   at(x,y,0,1-R(z,.46,.96),()=>{
    if(i%4===0)glint(0,0,3+rand(n+5)*6,gold);
    else rock(0,0,(i<7?14+rand(n+12)*15:3+rand(n+11)*8)*(1-.55*z),a+z*5,n,true)
   })
  }
  at(0,0,0,1-R(u,32,153),()=>{
   g.scale(k*(1+.21*p),k*(1+.21*p));
   const pts=Array.from({length:24},(_,i)=>P(i*tau/24+j*.41,i%2?21+rand(i+j)*12:44+rand(i+32*j)*57));
   for(const [c,s] of [[ink,1.05],[ice,1],[white,.73]])poly(c,pts.map(([x,y])=>[x*s,y*s]));
   poly(white,[[-45,-11],[111,-39],[49,-9],[152,5],[32,11],[-87,49]])
  });
  glow(0,0,141,128,ice,.58*hit)
 }
 if(layersOnly)return {moon,beam,contact,glow,glint};
 // Extract only the HUD glyphs so their rectangular backgrounds never cover the beam.
 const labels=make(1280,720),h=labels.getContext('2d');
 for(const [x,y,w,b] of [[742,456,150,49],[950,476,150,47],[790,302,50,48],[982,323,83,44],[240,492,160,25]]){
  h.drawImage(bg,x,y,w,b,x,y,w,b);
  const src=h.getImageData(x,y,w,b),glyph=h.createImageData(w,b);
  for(let j=2;j<b-2;j++)for(let i=2;i<w-2;i++){
   const k=4*(j*w+i);if(Math.max(src.data[k],src.data[k+1],src.data[k+2])<95)continue;
   for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
    const n=k+4*(v*w+u);glyph.data.set(src.data.subarray(n,n+4),n)
   }
  }
  h.putImageData(glyph,x,y)
 }
 const mask=make(176,225),m=mask.getContext('2d');
 return function draw(t,count=4,far=false,gap=300,shake=true,continuous=true,mode='star',light=false){
  const first=240,last=first+(count-1)*gap,X=far?1024:814,Y=far?425:407;
  const ages=Array.from({length:count},(_,i)=>t-first-i*gap).filter(u=>u>=-190&&u<660);
  const env=count?out(R(t,0,167))*(1-R(t,last+132,last+559)):0;
  const kick=Math.max(0,...ages.map(u=>R(u,-42,-15)*(1-R(u,20,135))**2));
  const charge=Math.max(0,...ages.map(u=>R(u,-150,-42)*(1-R(u,18,150))));
  const hit=Math.max(0,...ages.map(u=>u<0?0:(1-R(u,4,138))**2));
  const impulse=shake?ages.reduce((v,u)=>v+(u<0?0:8*C(u*.113)*(1-R(u,0,148))**2),0):0;
  const turn=t*.00145+Array.from({length:count},(_,i)=>out(R(t-first-i*gap,-106,99))*.49).reduce((a,b)=>a+b,0);
  const mx=155,my=113-111*(1-out(R(t,0,166)))-42*(1-env),x=mx+47-kick*6,y=my+31-kick*3;
  const angle=Math.atan2(Y-y,X-x),L=Math.hypot(X-x,Y-y);
  const frame=Math.min(68,Math.round(Math.max(0,t)/20+12*R(t,0,165)));
  const pose=()=>g.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,226,273,176,225);
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  g.translate(Math.round(impulse*.7),Math.round(impulse));
  g.drawImage(bg,0,55,1280,489,0,55,1280,489);
  if(env>0){
   const sky=g.createLinearGradient(0,50,0,542);sky.addColorStop(0,tone('#10132bf5','#141123f5'));sky.addColorStop(.52,tone('#171a38b2','#261b39b2'));sky.addColorStop(1,tone('#10213812','#25172e12'));
   at(0,0,0,env,()=>{g.fillStyle=sky;g.fillRect(-12,42,1304,515);
    for(let i=0;i<82;i++){const sx=1280*rand(i),sy=62+rand(i+32)*252;if(i%13)disc(tone('#adcdda','#e3d6eb'),sx,sy,.4+rand(i+5));else glint(sx,sy,2+rand(i+9)*3,ice)}
   });
   at(x-47,y-31,0,env,()=>moon(t,charge,kick,turn));
   // A single spark links the closing palm to the aperture.
   const z=R(t,35,166);
   at(350+(x-350)*z+38*S(z*Math.PI),332+(y-332)*z,0,R(t,35,61)*(1-R(t,155,181)),()=>{
    glow(0,0,48,48,cyan,.8);glint(0,0,12,silver?gold:milk)
   });
   glow(328,329,139,157,cyan,.13*env+.14*kick)
  }
  if(light&&env){
   const pulse=Math.max(0,...ages.map(u=>u<0?0:(1-R(u,20,205))**2));
   const moonlight=.28*env+.54*kick;
   glow(311,475,204,52,cyan,moonlight*.52);
   glow(X,Y+37,265,72,ice,.46*pulse+.09*kick);
   glow(X,Y,176,145,milk,.46*pulse);
   at(x,y,angle,.16*kick,()=>glow(L/2,0,L*.59,108,cyan,1));
   m.clearRect(0,0,176,225);
   const sprite=()=>m.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,0,0,176,225);
   sprite();m.globalCompositeOperation='source-in';m.fillStyle=ink;m.fillRect(0,0,176,225);
   // Pin the shadow at the feet and shear away from each light.
   for(const [dx,f] of [[.35,moonlight],[-.77,pulse*.68]]){
    at(314,488,0,f,()=>{g.transform(1,0,-dx,-.21,0,0);g.drawImage(mask,-88,-215)})
   }
   at(X+75,Y+42,.08,pulse*.7,()=>glow(0,0,113,17,ink,1));
   pose();
   for(const [dx,dy,c,f] of [[4,4,ice,moonlight],[-5,0,milk,pulse*.8]]){
    if(!f)continue;
    m.globalCompositeOperation='source-over';m.clearRect(0,0,176,225);sprite();
    m.globalCompositeOperation='source-in';m.fillStyle=c;m.fillRect(0,0,176,225);
    m.globalCompositeOperation='destination-out';m.save();m.translate(dx,dy);sprite();m.restore();
    at(226,273,0,f,()=>g.drawImage(mask,0,0))
   }
   m.globalCompositeOperation='source-over';
   at(0,0,0,.13*moonlight+.16*pulse,()=>{g.globalCompositeOperation='screen';pose()})
  }else{
   pose();if(env)at(-1,-1,0,.09*env+.23*kick,()=>{g.globalCompositeOperation='screen';pose()});
  }
  if(count&&t>=first-62&&t<last+252){
   at(x,y,angle,1,()=>beam(L,t,ages,1-R(t,last+94,last+252),continuous,1-R(t,last+95,last+217)));
   if(continuous&&t>last+110)at(x,y,angle,1-R(t,last+110,last+247),()=>poly(white,[[0,0],[L,-1],[L,1]]))
  }
  for(let j=0;j<count;j++)at(X,Y,0,1,()=>impact(t-first-j*gap,j,j===count-1,angle,mode));
  if(env)g.drawImage(labels,0,0);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=lunar;
