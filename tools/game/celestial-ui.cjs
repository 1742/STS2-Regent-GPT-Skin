const tau=Math.PI*2;
function paint(c,i,t,en=3,max=3,stars=12,part=null,p={}){
 const {ink='#241d37',iv='#fff4e5',gold='#ffda88',ice='#b9e9ff',lav='#c4b6eb'}=p;
 const save=(x,y,r,f)=>{c.save();c.translate(x,y);c.rotate(r);f();c.restore()};
 const line=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 function fill(col,edge,w){c.fillStyle=col;c.fill();if(edge)line(edge,w)}
 function circle(x,y,r,col,edge,w){c.beginPath();c.arc(x,y,r,0,tau);fill(col,edge,w)}
 function arc(r,a,b,col,w){c.beginPath();c.arc(0,0,r,a,b);line(col,w)}
 function gem(x,y,r,col){save(x,y,0,()=>{c.beginPath();c.moveTo(0,-r);for(let j=0;j<4;j++){let a=j*Math.PI/2,u=Math.cos(a),v=Math.sin(a);c.quadraticCurveTo(r*.14*(u+v),r*.14*(v-u),r*u,r*v)}fill(col,ink,.65)})}
 function earth(x,y,r){save(x,y,-.38,()=>{circle(0,0,r,p.sea??'#5089b5',ink,1.6);c.save();c.clip();c.rotate(t*tau/12);c.beginPath();c.moveTo(-r,-r);for(let [a,b] of [[.4,-1],[.2,-.38],[-.23,-.18],[.13,.16],[-.33,.76],[-.51,.18],[-1,.12]])c.lineTo(a*r,b*r);fill('#9ee6cc');circle(r*.88,r*.45,r*.45,'#90d4bd');arc(r*.85,3.6,5.4,iv,r*.16);c.restore();arc(r,0,tau,ice,.65)})}
 function moon(x,y,r){save(x,y,-.45,()=>{circle(0,0,r,'#585381',ink,1);c.beginPath();c.arc(0,0,r,-1.4,1.7,true);c.bezierCurveTo(-r*.12,r*.35,-r*.08,-r*.52,r*.17,-r*.986);fill(iv);arc(r,0,tau,lav,.55)})}
 function rail(col){c.beginPath();c.ellipse(0,0,44,17,0,0,tau);line(ink,2.9);line(col,1.35)}
 function bead(x,y,col){circle(x,y,2.6,col,ink,.7)}
 function orbit(a,col,phase){save(0,0,a,()=>{rail(col);bead(44*Math.cos(phase),17*Math.sin(phase),col)})}
 function petals(light,mid,a){
 save(0,0,a,()=>{for(let j=0;j<6;j++){c.beginPath();c.moveTo(-19,-23);c.quadraticCurveTo(-17,-42,2,-39);c.lineTo(23,-27);c.lineTo(23,-15);c.lineTo(1,-28);c.quadraticCurveTo(-8,-32,-19,-18);fill(j%2?mid:light,ink,1.5);c.beginPath();c.moveTo(-12,-32);c.quadraticCurveTo(-5,-39,3,-35);c.lineTo(16,-27);line(iv,1.4);c.rotate(tau/6)}});
 }
 // B exports its orbital lines and beads. C uses the first two slots for its rotating petals.
 if(part!==null){
  if(i===2&&part<2)return petals(part?ice:gold,part?(p.blueEdge??'#9689ce'):(p.goldEdge??'#e8a362'),0);
  if(part<3)return rail([gold,ice,lav][part]);
  if(part<6)return bead(0,0,[gold,ice,lav][part-3]);
  if(part>=16)return earth(0,0,7.4);
  if(part===10)return circle(0,0,33,ink,ink,2);
 }
 // Widen the moving band inward, keeping the outside diameter and star dial fixed.
 function band(s){return (s?p.blueRim:p.goldRim)??p.rimWidth??2.3}
 function faceColor(s,base){
  const stops=s?p.blueStops:p.goldStops;
  if(!stops)return base;
  const g=c.createRadialGradient(-2,-2,0,0,0,31);
  for(const [at,color] of stops)g.addColorStop(at,color);
  return g;
 }
 function ring(s){
 let a=t*tau/(s?-8:12),light=s?ice:gold,mid=s?(p.blueEdge??'#9689ce'):(p.goldEdge??'#e8a362'),dark=s?(p.blueFace??'#343456'):(p.goldFace??'#402d47');
 if(part===6||part===7){circle(0,0,31,faceColor(s,dark),ink,2);arc(31.3-band(s),0,tau,mid,1)}
 if(part===8||part===9){rim(s,light,0,false);return}
 if(part===null){
 c.save();if((s?stars:en)==0)c.globalAlpha=.55;
 circle(0,0,33,ink,ink,2);
 if(i===0){
 save(0,0,a,()=>{for(let j=0;j<(s?8:12);j++){let r=s?(j%2?33:44):(j%3?37:43);c.beginPath();c.moveTo(-8,-29);c.lineTo(0,-r);c.lineTo(8,-29);fill(mid,ink,1.8);c.beginPath();c.moveTo(0,-r+1);c.lineTo(0,-30);c.lineTo(-7,-30);fill(light);c.rotate(tau/(s?8:12))}});
 }else if(i===1){
 orbit(-.55+.38*Math.sin(a),light,a);orbit(.77+.45*Math.cos(a),lav,-a);
 }else{
 petals(light,mid,a);
 }
 circle(0,0,31,faceColor(s,dark),ink,2);arc(31.3-band(s),0,tau,mid,1);
 rim(s,light,a,true);
 }
 if(s){save(0,0,0,()=>{c.beginPath();c.moveTo(0,-24);for(let j=0;j<4;j++){let a=j*Math.PI/2,u=Math.cos(a),v=Math.sin(a);c.quadraticCurveTo(6*(u+v),6*(v-u),24*u,24*v)}fill(p.star??'#555997')})}
 else if(part===null&&p.lamps!==false){for(let j=0;j<max&&max<=8;j++){let z=(j-(max-1)/2)*.27;circle(22*Math.sin(z),22*Math.cos(z),1.75,j<en?gold:'#70576c')}}
 if(part===null)c.restore();
 }
 function rim(s,light,a,globe){
 save(0,0,a,()=>{for(let j=0;j<3;j++){arc(31.95-band(s)/2,.09,1.57,light,band(s));gem(30.7,0,3.3,iv);c.rotate(tau/3)}
 if(s){moon(0,-31,7.5);gem(0,30,5,iv)}
 else{if(globe)earth(0,-32,7.4);gem(0,31,9,gold);circle(0,31,4.4,gold,ink,.7);circle(0,31,2.8,iv)}});
 }
 if(part!==null)return ring(part===7||part===9);
 function num(v,x,y,h,col){c.font='bold '+h+'px KreonUI, Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=(x===0?p.starOutline:p.energyOutline)??ink;c.lineWidth=p.textStroke??2.7;c.strokeText(v,x,y);c.fillStyle=col;c.fillText(v,x,y)}
 ring(false);num(en,-5,-2,en>9?23:31,en?(p.energyText??gold):(p.lamps===false?'#ff9996':'#c7acaf'));num('/'+max,12,3,14,iv);
 save(-42,36,0,()=>{c.scale(.7,.7);ring(true);num(stars,0,-1,stars>99?21:30,stars||p.lamps!==false?(p.starText??iv):'#ff9996')});
}
if(typeof module!=='undefined')module.exports=paint;
