// Separate the traveling light, contact flash and slower floor reflection.
// Draw only in the battle layer. The existing opaque art keeps its ink edges.
function meteorLight(g,o,a,x,y,angle,t,front,gain=1){
 const u=t-270,r=(v,l,h)=>Math.max(0,Math.min(1,(v-l)/(h-l)));
 const travel=r(t,12,65)*(1-r(u,0,140)),hit=u<0?0:(1-r(u,8,208))**2;
 const after=u<0?0:(1-r(u,60,540))**2;
 const pearl='#ffe9df',violet='#c4b8f5',white='#fff7ed';
 function spill(cx,cy,w,h,rot,c,p){
  if(p<.001)return;
  g.save();g.translate(cx,cy);g.rotate(rot);g.scale(w,h);
  const f=g.createRadialGradient(0,0,0,0,0,1);
  f.addColorStop(0,c);f.addColorStop(.33,c+'88');f.addColorStop(1,c+'00');
  g.globalAlpha=p*gain;g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
 }
 g.save();g.globalCompositeOperation='screen';
 const dx=Math.cos(angle),dy=Math.sin(angle),X=o.x,Y=o.y;
 if(!front){
  // The tail follows the same curve as the head.
  for(let j=1;j<=6;j++){
   const b=a-j*66/o.a,[px,py]=o.point(b);
   spill(px,py,167,188,o.tangent(b),violet,.23*travel*(1-j/8))
  }
  spill(x,y,219,196,angle,violet,.36*travel);
  spill(x+86*dx,y+86*dy,155,194,angle,pearl,.40*travel);
  spill(x,Y+34,266,64,0,pearl,.25*r(y,100,350)*travel);
  spill(X,Y,307,224,0,pearl,.31*hit);
  spill(X,Y+34,332,77,0,violet,.21*after);
  spill(X,Y+34,207,45,0,pearl,.28*after)
 }else{
  // Catch the leading arc, leaving the shaded half of the moon intact.
  for(const d of [-.85,-.4,0,.4,.85]){
   const b=angle+d;
   spill(x+99*Math.cos(b),y+99*Math.sin(b),74,36,b+Math.PI/2,pearl,.34*travel)
  }
  spill(x,y,43,37,angle,white,.23*travel);
  spill(X,Y+4,151,79,-.22,white,.57*hit);
  spill(X,Y+29,219,23,0,pearl,.23*after);
  const p=1-(1-r(u,0,350))**3;
  for(const side of [-1,1]){
   const reach=side*(.22+.78*p)*(side>0?1.08:1);
   spill(X+166*reach,Y+21-13*p,116,29,-side*.19,pearl,.52*after);
   spill(X+209*reach,Y+8-14*p,95,46,-side*.25,violet,.36*after)
  }
 }
 g.restore()
}
if(typeof module!=='undefined')module.exports=meteorLight;
