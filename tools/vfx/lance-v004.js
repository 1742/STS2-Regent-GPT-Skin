// Sample the orthographic turntable on the same clock as the outer spiral.
// Earlier previews pause on impact. Continuous mode shares one clock across hits.
function spinningLance(tools,atlas,deeper=false,foreground=false,continuous=false){
 const base=typeof module==='undefined'?spiralLance:require('./lance-v001.js');
 const wake=typeof module==='undefined'?spiralWake:require('./lance-wake.js');
 const {T,r}=tools;
 function phase(t,count,gap,launch,exit){
  if(continuous&&count>1){
   // Integrate the launch ramp so angular velocity reaches 7.5 turns/s
   // exactly at contact and never resets between hits.
   const ramp=Math.max(0,Math.min(108,t-197));
   const turns=.0026*(t-160)+.0049*(ramp*ramp/216+Math.max(0,t-305));
   return T*(turns+.83*exit)
  }
  // Keep the initial acceleration continuous at contact, then pause on each beat.
  let turns=deeper
   ? .0026*(Math.min(t,305)-160)+.56*launch+.00055*Math.max(0,t-305)+.83*exit
   : .00055*(t-160)+.36*launch+.54*exit;
  for(let i=0;i<count;i++){
   const u=t-305-i*gap;
   const q=r(u,28,275);
   turns+=.97*(1-(1-q)**2)+.18*r(u,28,gap)-.00055*Math.min(28,Math.max(0,u))
  }
  return T*turns
 }
 function body(g,angle){
  const i=((Math.round(48*angle/T)%48)+48)%48;
  g.drawImage(atlas,i%4*740,Math.floor(i/4)*184,740,184,-366,-46,370,92)
 }
 return base(tools,null,1,wake(tools,body,false,true),true,phase,deeper,foreground,continuous)
}
if(typeof module!=='undefined')module.exports=spinningLance;
