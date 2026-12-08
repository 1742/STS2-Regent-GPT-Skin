// Offline silhouette study. Coordinates describe painted screen shapes only.
function bladeStudy(g,poses){
 const names=['星芒刺剑','星仪直剑','王冠大剑','星碑巨剑','月白横刀','弦月长刀'];
 const tags=['A','B','C','D','E','F'];
 const ink='#282036',gold='#efc579',pale='#fff4cb',silver='#f6f3ff',violet='#9888c8',deep='#514473';
 function at(x,y,k,a,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore()}
 function poly(p,c,w=0,l=ink){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(w){g.strokeStyle=l;g.lineWidth=w;g.stroke()}}
 function line(p,c,w){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function star(x,y,r,c){poly([[x-r,y],[x-r*.2,y-r*.2],[x,y-r*1.23],[x+r*.2,y-r*.2],[x+r,y],[x+r*.2,y+r*.2],[x,y+r*1.23],[x-r*.2,y+r*.2]],c)}
 function ring(x,y,w,h,a,c,l){g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
 function blade(i){
  const W=[5,11,18,31,8,10][i],L=[162,151,151,156,153,168][i],bend=[0,0,0,0,4,30][i],one=i>=4;
  const radius=[.44,.64,.74,.81,.87,.87][i],y=t=>-bend*t*t;
  const edge=(t,s)=>[t*L,y(t)+s*W*(t<=radius?1-(i===3?.04:.29)*t:(1-t)/(1-radius)*(1-(i===3?.04:.29)*radius))+(one?W*t**8:0)];
  const side=s=>Array.from({length:41},(_,j)=>edge(j/40,s));
  const outer=[...side(-1),...side(1).reverse()];
  poly(outer,deep,4);poly(outer,silver,1.7,gold);
  poly([...side(-.78),...side(.14).reverse()],violet);
  poly([...side(-.60),...side(-.22).reverse()],deep);
  if(one)poly([...side(-1),...side(-.48).reverse()],ink);
  line(side(.72).slice(0,35),pale,1.4);
  poly([[3,-W*.71],[L*.48,y(.48)-W*.12],[16,W*.54],[2,W*.53]],deep);
  line([[5,-W*.58],[L*.48,y(.48)-W*.12],[16,W*.54]],gold,1.3);
  for(const t of [.12,.23,.35])star(t*L,y(t)-W*.07,t===.12?W*.33:1.6,pale);
  if(i===3)for(const s of [-1,1])poly([[5,s*27],[80,s*28],[110,s*24],[81,s*33],[26,s*37]],gold,1.6);
  const h=[38,42,52,58,43,49][i];
  poly([[-h,0],[-h+9,-4],[-5,-4],[6,0],[-5,4],[-h+9,4]],deep,1.8,gold);
  for(let j=11;j<h-6;j+=7)line([[-j,-3],[-j-3,3]],gold,1.1);
  star(-h,0,6,gold);
  const R=[17,20,26,31,13,15][i];
  ring(0,0,R*.62,R,-.25,gold,2);ring(0,0,R*.42,R*.88,.62,pale,.9);
  if(i===0)ring(-13,4,19,12,-.44,gold,1.7);
  if(!one)for(const s of [-1,1]){
   poly([[-9,0],[-4,s*R*.72],[i===0?1:18,s*R*1.27],[6,s*R*.55],[20,s*R*.38],[4,0]],gold,1.6);
   poly([[0,s*3],[0,s*R*.65],[11,s*R],[5,s*R*.48]],pale);
   if(i===2||i===3)poly([[4,s*R*.69],[31,s*R*1.14],[19,s*R*.62]],gold,1.6);
  }
  else for(const s of [-1,1])poly([[-5,0],[-3,s*R],[4,s*R*1.22],[3,0]],gold,1.2);
  poly([[-12,0],[0,-10],[15,0],[0,10]],ink,1.8,gold);star(0,0,7,pale);
 }
 const {pts,length}=(typeof module==="undefined"?bladeOrbit:require("./blade-orbit.js"))();
 function scene(i,n,t,scale=1){
  const swords=Array.from({length:n},(_,j)=>{
   const f=(t+j/n)%1,[x,y]=pts.find(p=>p[2]>=f*length);
   return {x:(87.7143+x*2.14732)/1.5*.92+11,y:(79.5227+y*.998972)/1.5+36,back:f>.25&&f<.78,a:.055*Math.sin(f*19)}
  });
  const draw=b=>swords.filter(s=>s.back===b).forEach(s=>at(s.x,s.y,.83*scale,s.a,()=>blade(i)));
  g.fillStyle='#121420';g.beginPath();g.ellipse(0,-6,95,13,0,0,7);g.fill();
  draw(true);g.drawImage(poses,0,0,352,450,-84,-217,176,225);draw(false)
 }
 function label(s,x,y,size,c){g.fillStyle=c;g.font=size+'px "Microsoft YaHei",sans-serif';g.fillText(s,x,y)}
 function board(n=3,t=.12,scale=1){
  g.fillStyle='#11141f';g.fillRect(0,0,1320,1110);
  label('君王之剑   /   环绕轮廓对照',36,53,30,pale);label('REGENT     •     FORM STUDY     01',977,49,15,'#c4b8db');
  for(let i=0;i<6;i++)at(24+i%2*646,81+Math.floor(i/2)*340,1,0,()=>{
   g.fillStyle='#202333';g.fillRect(0,0,628,322);
   label(tags[i],22,43,22,gold);label(names[i],59,43,22,silver);
   at(76,154,1.02,-.34,()=>blade(i));
   at(371,275,.55/(1+.52*Math.max(0,scale-1)),0,()=>scene(i,n,t,scale));
   label('造型放大',24,294,15,'#b4afc4');label(n+' 剑环绕示意',484,302,15,'#b4afc4')
  })
 }
 return {names,board,scene,blade,period:length/60}
}
if(typeof module!=='undefined')module.exports=bladeStudy;
