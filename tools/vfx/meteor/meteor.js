// Offline battle study. Reuse the selected left-leaning orbit and the v028 frame clock.
function meteorStudy(g,bg,poses,geometry,paint=null,fx=null,staged=false){
 const pi=Math.PI,tau=2*pi,C=Math.cos,S=Math.sin;
 const sat=x=>Math.min(1,Math.max(0,x)),r=(x,a,b)=>sat((x-a)/(b-a)),out=x=>1-(1-sat(x))**3;
 const rand=i=>{let v=S(i*87.367+1.32)*43758.54;return v-Math.floor(v)};
 const dark='#21192e',gold='#ffbd62',pale='#fff2bc',white='#fffff4',lav='#c4abee';
 const mix=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p];
 function at(x,y,a,f,fn){
  if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=sat(f);fn();g.restore()
 }
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function fill(p,c){path(p);g.closePath();g.fillStyle=c;g.fill()}
 function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function line(p,c,w){path(p);stroke(c,w)}
 function star(l,w,c){fill([[l,0],[w,w],[0,l*.66],[-w,w],[-l,0],[-w,-w],[0,-l*.66],[w,-w]],c)}
 function glow(size,c,f){
  at(0,0,0,f,()=>{let a=g.createRadialGradient(0,0,0,0,0,size);
   a.addColorStop(0,c+'ff');a.addColorStop(.26,c+'86');a.addColorStop(.63,c+'24');a.addColorStop(1,c+'00');
   g.fillStyle=a;g.fillRect(-size,-size,size*2,size*2)})
 }
 // Partition a single uneven silhouette. Shared boundaries become hot seams,
 // then the exact same slabs separate, preserving the silhouette at first contact.
 const outline=[[-102,-13],[-88,-57],[-62,-66],[-46,-89],[-8,-96],[16,-88],[39,-92],[75,-68],[84,-46],[101,-25],[97,10],[83,48],[53,74],[24,86],[-10,91],[-36,78],[-60,76],[-82,52],[-91,22]];
 const seeds=[[-66,-35],[-18,-65],[44,-51],[74,0],[37,52],[-21,55],[-68,27],[-8,-3],[24,6]];
 function clip(poly,a,b){
  const m=mix(a,b,.5),side=p=>(p[0]-m[0])*(b[0]-a[0])+(p[1]-m[1])*(b[1]-a[1]);
  const res=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],u=side(p),v=side(q);
   if(u<=0)res.push(p);if((u<=0)!==(v<=0))res.push(mix(p,q,u/(u-v)))
  });return res
 }
 const slabs=seeds.map(s=>seeds.reduce((p,b)=>s===b?p:clip(p,s,b),outline));
 const stone=['#241e37','#332942','#45344f','#584362','#715577','#927497','#b79aae','#e1b99e','#ffdd99'];
 function slab(i,heat){
  const p=slabs[i],s=seeds[i],inner=p.map((v,j)=>mix(v,s,.14+.28*rand(16*i+j)));
  fill(p,dark);
  for(let j=0;j<p.length;j++){
   const k=(j+1)%p.length,a=p[j],b=p[k],m=inner[j],n=inner[k];
   const l=(s[0]+s[1]*.72)/90,edge=(b[1]-a[1]-.7*(b[0]-a[0]))/Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1]));
   const tone=z=>stone[Math.max(0,Math.min(8,Math.round(z)))];
   fill([a,b,n,m],tone(3+l*2+edge*2+rand(i+j)*2));
   fill([m,n,s],tone(1.7+l*1.5+rand(9*i+j)*2));
   fill([a,m,mix(a,b,.57)],tone(1+l+edge*2));
   if(j%2===0)line([mix(m,n,.1),mix(m,n,.6)],'#c0a0bb99',1.5);
   if(j%3===0){
    const v=mix(a,b,.42),w=mix(v,s,.39);
    line([v,w,[w[0]-5,w[1]+3],mix(w,s,.62)],heat>.4?pale:'#221a30',1.7)
   }
   const hot=heat*.9+.12;
   line([a,b],dark,4.8);
   if(j%3||heat>.25){line([a,b],gold,1.6+hot*4);line([a,b],white,.55+hot*1.8)}
  }
  if(heat>.15)at(...s,0,heat*.48,()=>glow(38,'#ff963b',1))
 }
 // Layered scalloped silhouettes, lit on the side facing the impact.
 function cloud(x,y,size,side,age,seed,alpha){
  at(x,y,side*age*.36,alpha,()=>{
   g.scale(side*size,size*(.52+.45*rand(seed+41)));
   const curl=.16*S(seed+age*5);
   g.beginPath();g.moveTo(-2.5,.6);
   g.bezierCurveTo(-1.1,.43,-1.34,-.15,-.78,-.32);
   g.bezierCurveTo(-.55,-1.45,.88,-1.18,1,-.38);
   g.bezierCurveTo(1.83,-.16,1.35,.92,.47,.68);
   g.bezierCurveTo(-.24,1.02,-1.2,.38,-2.5,.6);
   g.fillStyle='#392d48';g.fill();
   g.beginPath();g.moveTo(-1.92,.49);
   g.bezierCurveTo(-.95,.22,-1.31,-.38,-.53,-.39);
   g.bezierCurveTo(-.36,-1.32,.91,-.96,.8,-.2);
   g.bezierCurveTo(.28,-.76,-.56,-.23,-.01,.17+curl);
   g.bezierCurveTo(-.69,-.12,-.81,.45,-1.92,.49);
   g.fillStyle='#71577d';g.fill();
   g.beginPath();g.moveTo(-1.13,-.06);g.quadraticCurveTo(-.96,-.36,-.58,-.41);
   g.bezierCurveTo(-.36,-1.07,.27,-1.1,.61,-.63);
   stroke(age<.38?gold:'#bb98bc',.046);
   at(.44,-.16,age*2,1,()=>{g.beginPath();g.arc(0,0,.32,-.67,1.94);stroke('#97799d',.064)});
   fill([[-2,.76],[-.2,.56],[.31,.67]],'#5a486e')
  })
 }
 function rail(o,t){
  at(0,0,0,(staged?r(t,78,111):r(t,0,55))*(1-r(t,295,735)),()=>{
   g.beginPath();g.ellipse(o.cx,o.cy,o.a,o.b,o.angle,0,tau);stroke('#20172d',4);stroke(staged?'#f4efff':gold,1.8);
   for(let i=0;i<240;i++){
    const a=tau*i/240;
    at(...o.point(a),o.tangent(a),i%5?.5:1,()=>{line([[0,4],[0,i%5?7:12]],staged?white:pale,1.2);if(i%15===0)star(8,2,white)})
   }
  })
 }
 function trail(o,a,t){
  const u=t-270,release=out((u-42)/392),length=(.57+.61*r(t,40,270))*(1-.48*release);
  // Each strip samples the same ellipse as the leading body, including the distant target.
  function strip(width,offset,len,c,seed){
   const edge=sign=>Array.from({length:91},(_,i)=>{
    const f=i/90,v=a-length*(len*f+.15*release),[x,y]=o.point(v),angle=o.tangent(v);
    const noise=.83+.11*S(17*f+t*.024+seed)+.06*S(37*f-t*.017);
    const thin=1-release*(1-sat(f*3))**2;
    const d=(offset*(1+release*.39)+sign*width*noise*thin*(1-.52*release))*(1-f)**.76;
    return [x-S(angle)*d,y+C(angle)*d]
   });fill([...edge(1),...edge(-1).reverse()],c)
  }
  at(0,0,0,r(t,0,45)*(1-r(u,48,275)),()=>{
   strip(124,0,1.15,'#362745cc',1);strip(111,0,1,'#926eac',2);
   strip(98,0,.94,'#ffd082',2);strip(87,0,.9,'#fff8dd',3);
   strip(69,0,.85,'#a978ad',1);strip(59,0,.77,'#463250',1);
   strip(21,-34,.76,'#fee3a5',6);strip(11,53,.62,white,2);
   strip(5,-114,.79,pale,4);strip(3,117,.65,lav,1);
   for(let i=0;i<62;i++){
    const f=(rand(i)+t*.0017)%1,v=a-length*f;
    at(...o.point(v),o.tangent(v),1-f,()=>at(0,(i%2?1:-1)*(80+rand(i+15)*75)*(1-.55*f),0,1,()=>{
     if(i%6===0)fill([[-13,0],[2,-7],[11,4],[-3,7]],dark);
     line([[-9-rand(i+32)*36,0],[3,0]],i%3?pale:gold,1+i%3)
    }))
   }
  })
 }
 function ground(u){
  const p=out(u/265),f=1-r(u,410,960);
  at(0,0,0,f,()=>{
   g.scale(1,.23);glow(230,'#e89955',.65*(1-r(u,90,570)));
   for(let i=0;i<18;i++){
    const a=i*2.4,d=(103+rand(i)*110)*p;
    at(0,0,a,1,()=>{
     const v=[[0,0],[d*.31,6],[d*.45,-13],[d*.7,10],[d,4]];
     line(v,'#20162b',10);line(v,gold,3);line(v.slice(0,3),white,2);
     line([v[2],[d*.6,-28],[d*.72,-30]],gold,1.7)
    })
   }
   for(let j=0;j<2;j++){
    const radius=26+(j?231:286)*out(u/(j?420:330));
    at(0,0,0,1-r(u,85,370),()=>{g.beginPath();g.arc(0,0,radius,0,tau);stroke(j?gold:pale,j?3:7)})
   }
  })
 }
 function waves(u){
  const p=out(u/360),life=1-r(u,90,385);
  for(const side of [-1,1])at(0,0,0,life,()=>{
   g.scale(side*(side===1?1.12:1),1);
   const d=38+209*p;
   // Curved pressure fronts lift away from the impact, leaving a gap in the middle.
   for(let j=0;j<3;j++)at(0,0,0,1-j*.22,()=>{
    const x=d-j*32,y=-22-j*17;
    g.beginPath();g.moveTo(x*.16,-3);g.quadraticCurveTo(x*.87,-8,x,y-38*p);
    g.quadraticCurveTo(x*.83,-20,x*.45,-18-j*3);g.closePath();
    g.fillStyle=j===0?white:j===1?gold:lav;g.fill();
    line([[x*.55,-7],[x+23,-27-j*7]],pale,1.6)
   })
  })
 }
 function debris(u){
  const p=out((u-18)/385);
  for(let i=0;i<96;i++){
   const a=pi+rand(i)*pi,d=(45+rand(i+97)*226)*(.17+p);
   const x=C(a)*d+34*p,y=S(a)*d*.7+u*u*.00047;
   at(x,y,a+u*.003*(i%2?1:-1),1-r(u,90+i%5*20,335+i%9*44),()=>{
    const l=7+rand(i+44)*26;
    if(i%6===0){star(6,1.4,pale);return}
    fill([[-l,0],[2,-4],[8,1],[0,5]],dark);fill([[-l,0],[2,-3],[8,1]],i%3?gold:lav);
    line([[1,-2],[7,1]],white,1.3)
   })
  }
 }
 function flash(u){
  at(0,0,-.26,1-r(u,54,208),()=>{
   glow(193,'#ffab44',.9);
   const pts=Array.from({length:40},(_,i)=>{const a=tau*i/40,d=i%2?27:62+rand(i)*80;return [C(a)*d,S(a)*d*.64]});
   fill(pts,dark);fill(pts.map(([x,y])=>[x*.84,y*.84]),gold);
   star(151,22,white);at(0,0,1.12,1,()=>star(105,16,white));glow(83,'#fff9cc',1)
  })
 }
 const orbits=[false,true].map(far=>{
  const o=geometry(far,true);let hit=o.end,start=o.end;
  while(Math.hypot(o.point(hit)[0]-o.x,o.point(hit)[1]-o.y)<77)hit-=.0005;
  while(start>o.end-pi&&o.point(start)[1]>20&&S(o.tangent(start))>0)start-=.002;
  return {...o,start,hit}
 });
 const art=paint?.({g,at,fill,line,star,glow,r,out,rand,slabs,seeds,mix});
 return function draw(t,far=false,number=true,overview=false,night=true,exportLayer=false){
  const wall=t;if(fx)t=fx.clock(wall);
  // v017 compresses the approach only. Contact and recovery keep their clocks.
  const flight=staged&&t<270?(t-110)*270/160:t;
  const gain=staged ? .56 : 1;
  const o=orbits[+far],u=t-270,q=r(flight,0,270),a=o.start+(o.hit-o.start)*(.74*q+.26*q**4);
  const [x,y]=o.point(a),angle=o.tangent(a),turn=-.61+.81*q;
  const active=t>=0&&u<960;
  if(!exportLayer){
  g.save();g.fillStyle='#101320';g.fillRect(0,0,1280,720);
  if(overview){g.translate(640,360);g.scale(.51,.51);g.translate(-o.cx,-o.cy)}
  g.drawImage(bg,0,0);if(fx&&!overview)fx.camera(g,bg,wall);
  g.save();
  if(!overview){path([[0,55],[1280,55],[1280,544],[880,544],[880,566],[305,566],[305,720],[0,720]]);g.clip()}
  if(!art)rail(o,t);
  else {if(active)art.sky(t,night);rail(o,t)}
  if(active&&!art){
   const shade=r(t,0,130)*(1-r(u,55,330));
   g.fillStyle='rgba(16,9,32,'+.19*shade+')';g.fillRect(0,0,1280,720);
   at(x,y,0,shade,()=>glow(320,'#f6a65f',.52));
   at(o.x,o.y-44,0,u>=0?1-r(u,40,250):0,()=>{g.scale(1,.61);glow(301,'#ffcd82',.68)})
  }
  // v028 closes at frame 18 and sheds sparks at 25. Ease back to normal speed.
  const poseFrame=10*r(t,0,15)+8*r(t,15,45)+7*r(t,45,70)+7*r(t,70,270)+Math.max(0,t-270)/20;
  const i=staged?Math.min(68,Math.round(poseFrame)):Math.min(68,Math.round(Math.min(Math.max(t,0)*4/3,Math.max(t,0)+90)/20));
  if(active)fx?.illuminate(g,o,a,x,y,angle,flight,false,gain);
  if(fx)fx.actor(g,poses,i,x,y,wall<270?flight:wall,gain);else g.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225);
  }else{
   fx.illuminate(g,o,a,x,y,angle,flight,false,gain);
  }
  if(active){
   if(!exportLayer)at(350,330,0,(staged?r(t,15,45)*(1-r(t,60,113)):r(t,80,270)*(1-r(u,40,205))),()=>glow(119,'#ffcd7d',art ? .17 : .47));
   if(u>=0)at(o.x,o.y+34,0,1,()=>{
    if(art)art.ground(u,far);else ground(u);
    if(art?.plumes)art.plumes(u);
    else for(const side of [-1,1])for(let j=0;j<5;j++){
     const seed=j+side*11,age=r(u,24+j*13,550+rand(seed+47)*290),p=out(age);
     (art?.cloud??cloud)(side*(32+p*(93+j*30)), -7-p*(11+45*rand(seed))-age*(22+47*rand(seed+9)),
      (14+34*p)*(1+.28*C(seed*4))*(1-.5*r(age,.52,1)),side,age,seed,r(age,0,.07)*(1-r(age,.36,1)))
    }
   });
   if(u<350)(art?.trail??trail)(o,a,flight);
   const heat=r(u,-8,18)*(1-r(u,105,330)),split=r(u,55,650),p=out(split);
   const bowFade=art?.collapse?1-r(u,5,52):1-r(u,55,110);
   if(u<110)at(x,y,angle,r(flight,10,62)*bowFade,()=>{
    if(art)return art.bow();
    glow(170,'#ffac58',.8);g.beginPath();g.arc(0,0,104,-1.53,1.53);stroke(gold,12);stroke(white,6);
    g.beginPath();g.arc(0,0,115,-.92,1.11);stroke(pale,2)
   });
   // Outer pieces fly sideways. Central pieces break down faster at the point of contact.
   const whole=art&&u<0;
   if(whole)at(x,y,turn,r(flight,10,62),art.moon);
   if(u>=0&&art?.chips)at(x,y,0,1,()=>art.chips(u));
   if(u>=0&&art?.collapse)art.collapse(u,x,y,turn,o);
   else for(let j=0;!whole&&j<seeds.length;j++){
    const [sx,sy]=seeds[j],dx=sx*C(turn)-sy*S(turn),dy=sx*S(turn)+sy*C(turn);
    const dir=dx<0?-1:1,travel=dir*(63+rand(j+17)*120)*(art?.wide?1.78:1)+29;
    const px=x+dx+p*travel,py=y+dy+28*p-(30+rand(j+55)*110)*(art?.wide?1.37:1)*4*split*(1-split)+split*split*156;
    at(px,py,turn+split*(rand(j+2)-.5)*5,r(flight,10,62)*(1-r(u,230+j%4*38,510+j%4*53)),()=>{
     const size=1-p*(art?.wide?(j>6 ? .44 : .12):(j>6?.77:.35));g.scale(size,size);g.translate(-sx,-sy);(art?.slab??slab)(j,heat)
    })
   }
   if(u>=0)at(o.x,o.y,0,1,()=>{
    if(art)return art.impact(u);
    at(0,34,0,1,()=>waves(u));debris(u);flash(u)
   })
   fx?.illuminate(g,o,a,x,y,angle,flight,true,gain);
  }
  if(exportLayer)return {x,y,angle,targetX:o.x,targetY:o.y};
  g.restore();
  if(!overview){
   // Keep the actual bars on top. No health changes are simulated.
   g.drawImage(bg,743,456,148,18,743,456,148,18);
   g.drawImage(bg,951,477,148,18,951,477,148,18)
  }else{
   g.strokeStyle='#b5b6cb';g.lineWidth=2;g.strokeRect(0,0,1280,720);
   at(o.cx,o.cy,0,1,()=>star(14,3,white))
  }
  if(number&&wall>=180)at(o.x+14,o.y-50-51*out(r(wall,180,370)),0,1-r(wall,460,710),()=>{
   g.font='bold 55px Georgia';g.textAlign='center';g.lineWidth=7;g.strokeStyle=dark;g.strokeText('6',0,0);g.fillStyle=wall<220?'#ff7960':pale;g.fillText('6',0,0)
  });
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=meteorStudy;
