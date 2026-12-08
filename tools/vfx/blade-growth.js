// v002 uses the approved artwork. Keep the compass compact while broadening
// the crystal profile independently. Cache this projection once per setting.
function bladeGrowth(make,bg,small,large,idle){
 const float=typeof module==='undefined'?bladeFloat:require('./blade-float.js');
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 let cached,ratio;
 function project(thickness){
  if(cached&&ratio===thickness)return cached;
  ratio=thickness;
  const c=make(612,176),g=c.getContext('2d');
  g.imageSmoothingQuality='high';
  // Map the original horizontal axis to y=88. Retain the original negative
  // spaces, including both diagonal gaps and the open star at the base.
  for(let x=0;x<c.width;x++){
   const sx=x<144?x*188/144:188+(x-144)*812/468;
   const k=1.04+(thickness-1.04)*smooth((sx-181)/38);
   const h=large.height*k*178*4/1000;
   g.drawImage(large,sx,0,x<144?188/144:812/468,160,x,88-h/2,1,h)
  }
  return cached=c
 }
 return g=>{
  const draw=float(g,bg,small,idle);
  function render(t,phase,n=0,thickness=1.60,width=150,old=false){
   const cycle=t%14,level=n||Math.min(5,1+Math.floor(cycle/2.5));
   const age=n?10:cycle-(level-1)*2.5;
   const spread=smooth(age/.85),appear=smooth(age/.42);
   if(old){draw(t,level,phase);return level}
   // Carry the preceding layout forward at each transition. The incoming
   // blade starts halfway across the free gap while neighbours drift apart.
   if(!n)for(let k=2;k<=level;k++)phase+=(k-2)/(2*k*(k-1));
   const tex=project(thickness);
   draw(t,level,phase,width,{spread,appear,paint(ctx,w,a){
    const k=w/612*(.82+.18*a);
    ctx.drawImage(tex,-306*k,-88*k,612*k,176*k)
   }});
   return level
  }
  render.project=project;
  render.period=draw.period;return render
 }
}
if(typeof module!=='undefined')module.exports=bladeGrowth;
