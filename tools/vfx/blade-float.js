function bladeFloat(g,bg,sword,idle){
 const {pts,length}=(typeof module==='undefined'?bladeOrbit:require('./blade-orbit.js'))();
 const tau=Math.PI*2;
 function point(f){
  const d=f*length;let l=0,r=pts.length-1;
  while(r-l>1){const m=(l+r)>>1;if(pts[m][2]<d)l=m;else r=m}
  const a=pts[l],b=pts[r],u=(d-a[2])/(b[2]-a[2]||1);
  return [a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]
 }
 function draw(t,n,phase,width=178,style=null){
  g.imageSmoothingQuality='high';g.drawImage(bg,0,0);
  const items=Array.from({length:n},(_,i)=>{
   // Insert the new copy in the closing gap. Split the phase correction
   // evenly between both ends so existing copies never cross one another.
   const u=style?.spread??1,delta=n>1?1/(n-1)-1/n:0;
   const shift=(1-u)*(i-(n-2)/2)*delta;
   const fresh=i===n-1&&n>1;
   const offset=style?.offsets?.[i]??(i/n+(fresh?0:shift));
   const f=(phase+offset+1)%1,[x,y]=point(f),w=tau*(t/4+offset);
   const alpha=fresh?(style?.appear??1):1;
   return {i,x:310+(.92*(87.7143+x*2.14732)+16)/1.5,y:490+(79.5227+y*.998972)/1.5-14+2*Math.sin(w),alpha,a:style?0:.043*Math.sin(w+.7),back:f>.25&&f<.78}
  });
  function pass(back){for(const s of items)if(s.back===back){
   g.save();g.translate(s.x,s.y);g.rotate(s.a);
   g.shadowColor='rgba(13,5,26,.85)';g.shadowBlur=3;g.shadowOffsetY=1;
   g.globalAlpha=s.alpha;
   if(style)style.paint(g,width,s.alpha,s.i);
   else g.drawImage(sword,-width*.5,-width*.08,width,width*.16);
   g.restore()
  }}
  g.fillStyle='rgba(12,8,25,.34)';g.beginPath();g.ellipse(309,488,54,6,0,0,Math.PI*2);g.fill();
  pass(true);
  const i=Math.floor(t*20)%480,j=i%80;
  if(style?.actor)style.actor();
  else g.drawImage(idle[Math.floor(i/80)],j%10*192,Math.floor(j/10)*225,192,225,215,275,192,225);
  pass(false)
 }
 draw.point=point;draw.period=length/60;return draw
}
if(typeof module!=='undefined')module.exports=bladeFloat;
