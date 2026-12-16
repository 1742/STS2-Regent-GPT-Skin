// A field of independent falls. Positions describe the arena, not enemy anchors.
export function shower({g,bg,poses,targets,at,path,fill,star,glow,tail,art,r,ease,rand,ink,slate,blue,ice,white}){
 // landing ms, x, floor y, apparent size. Depth determines occlusion.
 const rain=[
  [178,933,362,.33],[209,661,395,.43],[249,1114,382,.52],
  [277,788,433,.87],[318,1004,402,.61],[364,1181,458,.42],
  [403,706,475,.58],[448,897,421,1.18],[481,1092,478,.74],
  [520,589,420,.36],[565,985,361,.38],[612,1165,411,.64],
  [671,816,485,.49],[727,1037,445,.97],[789,650,379,.31],
  [849,945,481,.46],[927,1137,377,.26]
 ].map(([time,x,y,k],i)=>({time,x,y,k,i,angle:.41+.14*rand(i+7),duration:Math.min(time-68,146+rand(i+22)*87)})).sort((a,b)=>a.y-b.y);
 function fall(m,t){
  const {time,x,y,k,i,angle,duration}=m,u=t-time;
  if(u < -duration||u>730)return;
  const p=r(u,-duration,0),d=(1-p**1.32)*(y+58);
  const X=x+(d+35*k)*Math.tan(angle),Y=y-d-35*k;
  const heat=r(p,.36,1)*(1-r(u,0,130));
  glow(X,Y,154*k,144*k,ice,.37*heat);
  glow(x,y,216*k,38*k,blue,.54*r(p,.65,1)*(1-r(u,80,401)));
  // A spent tail pulls into the contact patch while later streaks keep moving.
  at(X,Y,angle-.47,r(p,0,.12)*(1-r(u,0,100)),()=>{
   g.scale(1,1-.77*r(u,0,99));tail(k,1,u<0&&k>.54)
  });
  if(u<0)return;
  at(x,y,0,1,()=>{
   g.scale(k,k);
   const f=ease(u/114),fade=1-r(u,22,166);
   glow(0,-37,211,148,ice,.58*fade);
   at(0,0,0,1-r(u,192,705),()=>{
    g.scale(.37+.63*f,.55+.45*f);
    fill([[-167,5],[-92,-11],[-52,-6],[11,-21],[94,-8],[163,5],[62,13],[5,19],[-56,13]],ink);
    fill([[-147,3],[-50,-5],[-18,3],[80,-6],[40,3],[118,7],[6,10]],blue);
    fill([[-81,0],[9,-5],[61,0],[-14,6]],ice)
   });
   // Broad blue backlight and a broken white edge echo the original portrait.
   at(0,0,0,fade,()=>{
    g.scale(.66+.53*f,(.58+.49*f)*(1-.63*r(u,37,165)));
    const teeth=[[-144,-46],[-68,-27],[-105,-122],[-48,-66],[-59,-148],[-12,-83],[66+rand(i)*39,-207-rand(i+3)*43],[35,-84],[132,-155],[65,-53],[168,-89],[83,-12],[130,0],[4,9],[-88,1]];
    for(const col of [blue,ice,white]){fill(teeth,col);g.scale(.78,.74)}
   });
   for(const side of [-1,1]){
    at(0,0,0,1-r(u,65,294),()=>{
     g.scale(side*(.15+1.06*ease(u/250)),1);
     fill([[4,2],[96,-7],[199,-44],[150,-19],[219,-35],[137,-9],[69,1]],ice)
    });
    for(let j=0;j<3;j++){
     const n=i*19+j+side*6,age=r(u,26+j*16,422+rand(n)*190),q=ease(age);
     art.cloud(side*(31+q*(73+j*37)),4-23*q-17*age,(12+30*q)*(1-.45*age),side,age,n,.72*r(age,0,.15)*(1-r(age,.28,1)))
    }
   }
   for(let j=0;j<19;j++){
    const n=i*37+j,side=j%2?1:-1,p=r(u,-12+j%4*9,278+rand(n)*278);
    const h=33+rand(n+82)*145,reach=54+rand(n+63)*177;
    at(side*(16+reach*(1-(1-p)**2)),1-4*h*p*(1-p)+12*p*p,side*(.3+4*p),r(p,0,.055)*(1-r(p,.56,1)),()=>{
     const s=(j<6 ? .71 : .19)+rand(n+33)*(j<6 ? .77 : .26);
     g.scale(s,s);fill([[-24,-7],[-10,-24],[18,-16],[24,3],[5,16],[-19,10]],ink);
     fill([[-24,-7],[-10,-24],[18,-16],[0,0]],slate);fill([[-24,-7],[-10,-24],[16,-16],[-9,-18]],ice);
     fill([[0,0],[18,-16],[24,3],[5,16]],j%3?slate:blue)
    })
   }
  })
 }
 function distant(t){
  for(let i=0;i<68;i++){
   const start=55+rand(i+29)*727,p=r(t,start,start+186+rand(i+11)*100),y=-31+p*(251+rand(i+14)*148);
   at(556+rand(i)*926-y*.51,y,0,r(p,0,.13)*(1-r(p,.67,1)),()=>tail(.035+rand(i+5)*.127,1,false))
  }
 }
 return (t,front=null)=>{
  if(front!==null){
   if(!front)distant(t);
   for(const m of rain)if((m.y>=444)===front)fall(m,t);
   return
  }
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,54,1280,488);g.clip();
  let kick=0,light=0;
  for(const m of rain){
   const u=t-m.time;
   if(u>=0){
    kick+=m.k**2*Math.exp(-u/43)*Math.cos(u*.091);
    light+=m.k*(1-r(u,0,176))
   }
  }
  g.translate(-2.7*kick,4.4*kick);
  g.drawImage(bg,0,54,1280,488,0,54,1280,488);
  g.drawImage(bg,0,54,1280,1,0,43,1280,11);g.drawImage(bg,0,541,1280,1,0,542,1280,10);
  const night=r(t,20,143)*(1-r(t,770,1390));
  const sky=g.createLinearGradient(0,45,0,488);sky.addColorStop(0,'#060d2afa');sky.addColorStop(.53,'#341842c9');sky.addColorStop(1,'#15163115');
  at(0,0,0,night,()=>{g.fillStyle=sky;g.fillRect(-8,42,1296,507)});
  for(let i=0;i<45;i++)at(42+rand(i)*1200,61+rand(i+73)*229,0,night*.61,()=>star(i%8?1.5:4,.73,white));
  distant(t);
  const frame=Math.min(68,Math.round(10*r(t,0,15)+8*r(t,15,45)+7*r(t,45,70)+7*r(t,70,270)+Math.max(0,t-270)/20));
  g.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,226,273,176,225);
  glow(340,352,143,166,ice,.13*Math.min(1,light));
  let next=0;
  for(const [x,y,mask] of targets){
   while(next<rain.length&&rain[next].y<y)fall(rain[next++],t);
   const back=Math.min(1,rain.reduce((v,m)=>v+(t>=m.time?m.k*(1-r(t-m.time,18,180))*(1-r(Math.hypot(x-m.x,y-m.y),20,214)):0),0));
   if(t>=65&&t<1560)at(720,275,0,1,()=>{
    path(mask);g.clip();g.drawImage(bg,-720,-275);g.fillStyle='rgba(18,13,46,'+back*.61+')';g.fill();
    g.strokeStyle='rgba(160,243,255,'+back+')';g.lineWidth=4;g.stroke()
   })
  }
  while(next<rain.length)fall(rain[next++],t);
  for(const [x,y] of targets){g.save();g.beginPath();g.roundRect(x-71,y+16,142,11,5);g.rect(x-19,y+12,38,19);g.clip();g.drawImage(bg,0,0);g.restore()}
  g.restore()
 }
}
