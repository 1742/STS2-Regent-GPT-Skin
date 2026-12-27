// Recede from the impact toward the sky. The white spine burns out first,
// then the two shoulders peel away and leave intermittent threads.
module.exports=function release({pos,u,phase,at,fill,r,offset,width,color,alpha,seed}){
 const core=offset===0,thread=width<3;
 const delay=core?14:thread?77:48;
 const side=Math.sign(offset)||1;
 const front=(u-delay)/(core?146:192);
 const peel=r(u,22,213);
 const top=[],bottom=[];
 function flush(){
  if(top.length>1)at(0,0,0,alpha,()=>fill(top.concat(bottom.reverse()),color));
  top.length=bottom.length=0
 }
 for(let j=0;j<=105;j++){
  const f=j/105,flow=phase+f*9+seed;
  const ripple=Math.sin(34*f+seed*2.3)+.48*Math.sin(71*f+seed);
  const gap=f-front+peel*(.076*ripple+.04*side);
  if(gap<-.08){flush();continue}
  const split=1-r(gap,-.08,.27);
  const wave=offset*(1-.45*f)+(.14+f)*(16*Math.sin(flow)+7*Math.sin(2.4*flow));
  const y=wave+side*peel*(core?9:26+38*split)+peel*split*12*ripple;
  const w=width*(1-f**1.35)*(.93+.07*Math.cos(2*flow))*
   r(gap,-.08,.13)*(1-peel*(thread?.13:.51));
  top.push(pos(f,y-w));bottom.push(pos(f,y+w))
 }
 flush()
}
