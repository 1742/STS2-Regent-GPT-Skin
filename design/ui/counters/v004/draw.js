const tau=Math.PI*2,ink='#241d37',iv='#fff4e5',gold='#ffda88',ice='#b9e9ff',lav='#c4b6eb';
function paint(c,i,t,en=3,max=3,stars=12,showHoops=true,part=null,bright=false){
 function lightDisk(colors){
  let g=c.createRadialGradient(-6,-7,2,0,0,29);
  colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));
  return g;
 }
 const save=(x,y,r,f)=>{c.save();c.translate(x,y);c.rotate(r);f();c.restore()};
 const line=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 function fill(col,edge,w){c.fillStyle=col;c.fill();if(edge)line(edge,w)}
 function circle(x,y,r,col,edge,w){c.beginPath();c.arc(x,y,r,0,tau);fill(col,edge,w)}
 function arc(r,a,b,col,w){c.beginPath();c.arc(0,0,r,a,b);line(col,w)}
 function gem(x,y,r,col){save(x,y,0,()=>{c.beginPath();c.moveTo(0,-r);for(let j=0;j<4;j++){let a=j*Math.PI/2,u=Math.cos(a),v=Math.sin(a);c.quadraticCurveTo(r*.14*(u+v),r*.14*(v-u),r*u,r*v)}fill(col,ink,.65)})}
 function earth(x,y,r){save(x,y,-.28,()=>{
  circle(0,0,r,bright?lightDisk(['#7beaff','#41c4ff','#318fe7']):'#427db3',ink,1.6);c.save();c.clip();
  const land=[[[ -17,36],[10,37],[32,31],[43,12],[52,11],[41,-6],[33,-25],[19,-35],[11,-16],[8,2],[-13,6],[-18,19]], [[-10,36],[-8,54],[16,59],[28,72],[68,73],[104,77],[158,68],[176,58],[141,49],[125,30],[105,9],[87,22],[78,6],[68,26],[50,26],[43,13],[34,34],[17,43]], [[-167,66],[-131,69],[-94,74],[-59,55],[-80,26],[-84,10],[-105,23],[-128,51]], [[-81,9],[-60,11],[-35,-6],[-48,-24],[-69,-55],[-76,-15]], [[113,-22],[136,-12],[153,-27],[144,-39],[114,-34]], [[-53,60],[-72,79],[-20,82],[-28,67]]];
  for(let poly of land)for(let wrap of [-360,0,360,720]){
   let pts=poly.map(([u,v])=>[u+wrap-29-t%12*30,v]);
   for(let edge of [-90,90]){let out=[];for(let j=0;j<pts.length;j++){let [a,b]=pts[j],[x,y]=pts[(j+1)%pts.length],inside=a*edge<=8100;if(inside)out.push([a,b]);if(inside!==(x*edge<=8100))out.push([edge,b+(y-b)*(edge-a)/(x-a)])}pts=out}
   if(pts.length<3)continue;c.beginPath();for(let j=0;j<pts.length;j++){let [a,b]=pts[j],[x,y]=pts[(j+1)%pts.length];for(let k=0;k<10;k++){let u=(a+(x-a)*k/10)*tau/360,v=(b+(y-b)*k/10)*tau/360;c.lineTo(r*Math.cos(v)*Math.sin(u),-r*Math.sin(v))}}fill(bright?'#acfbe3':'#91dfc7')
  }
  arc(r*.94,3.5,4.9,iv,r*.045);c.restore();arc(r,0,tau,ice,.7)
 })}
 const pi=Math.PI, tilt=-.59, year=-tau*t/24,month=-tau*t/6;
 function point(a,b,angle,u){let x=a*Math.cos(u),y=b*Math.sin(u);return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)]}
 function ellipse(a,b,angle,start,end,color,w=1.15){c.beginPath();c.ellipse(0,0,a,b,angle,start,end);line(ink,w+1.6);line(color,w)}
 // The crossed hoops are instrument parts. Only the continuous orbital tracks carry bodies.
 function hoop(s,front){let a=(s?-1:1)*tau*t/(s?8:12);ellipse(43,21,.85+.36*Math.sin(a),front?0:pi,front?pi:tau,s?lav:'#e5bd79',1.1)}
 function face(s,kind){
 let a=(s?-1:1)*tau*t/(s?8:12);
 circle(0,0,31,s?'#343456':'#402d47',ink,2);
 if(bright&&kind==='sun')circle(0,0,28,lightDisk(['#ffe497','#ffbd51','#ed792e']));
 if(kind==='earth'){save(0,0,0,()=>{earth(0,0,28);if(!bright)circle(0,0,28,'#17244349');arc(25,3.45,4.45,ice,1.2)})}
 if(kind==='moon'){lunar(0,0,28,sunDir);circle(0,0,28,'#34305469');save(0,0,a,()=>{for(let [x,y,r] of [[-14,-14,4],[-7,-20,2],[16,11,5],[9,17,2],[-18,8,2]])circle(x,y,r,'#362c5c44','#ddd9ff55',.65)})}
 arc(28.8,0,tau,s?'#9789d4':'#e7a060',1);
 }
 function rim(s,a){
 let light=s?ice:gold;
 save(0,0,a,()=>{for(let j=0;j<3;j++){arc(31,.06,1.72,light,2.4);gem(31,0,3.4,iv);c.rotate(tau/3)}});
 }
 function dial(s,kind){
 if(showHoops)hoop(s,false);
 face(s,kind);rim(s,(s?-1:1)*tau*t/(s?8:12));
 if(showHoops)hoop(s,true);
 if(!s)sunBadge();
 }
 function sunBadge(){save(0,-30,0,()=>{gem(0,0,10,gold);circle(0,0,4.6,gold,ink,.8);circle(0,0,3.1,iv)})}
 function lunar(x,y,r,dir){save(x,y,dir,()=>{circle(0,0,r,'#514d78',ink,1.4);c.beginPath();c.arc(0,0,r,-pi/2,pi/2);c.bezierCurveTo(-r*.23,r*.49,-r*.23,-r*.49,0,-r);fill('#f6eddb');arc(r,0,tau,lav,.8)})}
 function num(v,x,y,h,col){c.font='bold '+h+'px KreonUI, Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=ink;c.lineWidth=3.1;c.strokeText(v,x,y);c.fillStyle=col;c.fillText(v,x,y)}
 let center=i?[-60,39]:point(58,32,tilt,pi),[ex,ey]=i?point(51,36,.43,year-.65):center;
 let [mx,my]=i?point(13,10,-.4,month-.8):point(29,24,-.4,month-1.55);
 let sunDir=Math.atan2(-ey-my,-ex-mx);
 const track=(front)=>ellipse(i?51:58,i?36:32,i ? .43 : tilt,front?0:pi,front?pi:tau,front?gold:'#c4a6c2');
 // The game rotates and positions these layers independently at display time.
 if(part!==null){
   if(part>=16)return face(true,'earth');
   return [()=>track(false),()=>track(true),()=>face(false,'sun'),sunBadge,
     ()=>rim(false,0),()=>rim(true,0),()=>hoop(false,false),()=>hoop(false,true),
     ()=>hoop(true,false),()=>hoop(true,true),()=>ellipse(29,24,-.4,0,tau,ice,1.12),
     ()=>lunar(0,0,6.2,0)][part]();
 }
 track(false);dial(false,'sun');track(true);
 save(center[0],center[1],0,()=>{c.scale(.71,.71);dial(true,i?'moon':'earth')});
 if(i){save(ex,ey,0,()=>{ellipse(13,10,-.4,0,tau,ice,.8);earth(0,0,6.7)})}
 else{save(ex,ey,0,()=>ellipse(29,24,-.4,0,tau,ice,1.12))}
 lunar(ex+mx,ey+my,i?3.6:6.2,sunDir);
 num(en,-5,-1,en>9?21:30,en?gold:'#cdbac0');num('/'+max,12,4,14,iv);
 num(stars,center[0],center[1],stars>99?14:20,ice);
}
if(typeof module!=='undefined')module.exports=paint;
