function spiralWake({g,poly,bloom,star,at,r,rand,white,cream,gold,vio,lilac,pi,T,S,C},body,solid=false,straight=solid){
 return (turn,speed,spin=0,engaged=0)=>{
  const length=700+speed*147,bend=straight?()=>0:d=>.00049*Math.max(0,d-340)**2;
  function strip(a,b,point,color){
   const p=[],q=[];
   for(let j=0;j<=52;j++){
    const [d,y,w]=point(a+(b-a)*j/52);
    p.push([-d,bend(d)+y-w]);q.push([-d,bend(d)+y+w])
   }
   poly(p.concat(q.reverse()),color)
  }
  if(!solid)bloom(-177,0,205,86,'#d8bcff',.31);
  for(const [w,off,c] of solid?[[16,0,"#44304e"],[13,0,"#ad91ce"],[10,-1,"#ffcb67"],[6,-2,"#fff5ca"]]:[[15,0,vio],[11,-1,gold],[8,0,white],[1.6,23,lilac],[1,-24,cream]]){
   strip(0,1,u=>[320+u*(length-320),off*(straight?1-u:S(pi*u)),w*(1-u)**.85],c)
  }
  // A continuous orbit winds across the core and tapers into the wake.
  const span=4.15*T;
  function orbit(u){
   const d=8+u*(length-8),a=turn+span*u;
   const radius=(10+59*r(d,0,355))*(1-.94*r(d,370,length));
   return [d,radius*C(a),(.4+Math.abs(S(a)))*(2.4+3*r(d,0,300))*(1-r(d,360,length))]
  }
  for(const front of [false,true]){
   if(front)body(g,spin,engaged);
   for(let j=-10;j<22;j++){
    const a=Math.max(0,(j*pi-turn)/span),b=Math.min(1,((j+1)*pi-turn)/span);
    if(b<=a||((j&1)===0)!==front)continue;
    for(const [off,w,c] of solid?[[0,1.44,"#35243e"],[0,1.12,front?"#efad49":"#9579ba"],[-.28,.63,front?"#fff6cf":"#d9c7ee"]]:[[0,1.2,front?gold:vio],[-.22,.72,front?white:lilac],[2,.09,cream]]){
     strip(a,b,u=>{const [d,y,h]=orbit(u);return [d,y+h*off,h*w]},c)
    }
   }
  }
  for(let i=0;i<70;i++){
   const u=.09+.89*rand(i),[d,y]=orbit(u),h=bend(d)+y+(rand(i+111)-.5)*27;
   const k=(1-.56*u)*(3+8*rand(i+39));
   at(-d,h,straight&&i%4?0:-.46,1,()=>{
    if(i%4===0)star(0,0,k,k*1.38,k*.22,i%3?cream:white);
    else poly([[2,0],[0,-1],[-k*2,straight?0:-k*.74],[0,1]],i%2?gold:lilac)
   })
  }
  if(!solid)bloom(-4,0,51,37,gold,.42);star(-4,0,17,11,2,white)
 }
}
if(typeof module!=='undefined')module.exports=spiralWake;
