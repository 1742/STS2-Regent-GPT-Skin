// Seeking Edge preview. One sequence per play, independent of hit count.
module.exports=function({C,g,bg,rift,orbit,actor,sword,dust,at,poly,glow,star,shard,s,sat,list,firstArea,contact,artOnly}){
 const W='#ffffff',ice='#e6ebf7',finish=.545;
 // Onset, centre, angle, reach on either side, shear, sweep direction.
 const original=[
  [.205,805,396,-.56,338,487,9,1],
  [.247,1022,419,.79,434,268,-8,-1],
  [.284,902,404,.26,460,477,8,1],
  [.322,801,410,1.16,364,218,-7,1],
  [.346,1017,408,-1.01,210,416,10,-1],
  [.374,930,365,-.22,366,430,-6,-1],
  [.405,875,390,.64,448,323,7,1],
  [.427,1082,388,-.48,357,291,5,1],
  [.447,740,374,-1.13,249,328,-5,-1],
  [finish,910,411,.058,486,530,19,1]
 ];
 // Spread intersections across the opposing half independently of target positions.
 const field=[
  [.205,555,405,1160,108,9,1],
  [.247,826,89,1233,491,-8,-1],
  [.284,495,159,1265,265,8,1],
  [.322,575,95,835,512,-7,1],
  [.346,1015,520,1195,76,10,-1],
  [.374,535,492,1268,316,-6,-1],
  [.405,566,254,1114,507,7,1],
  [.427,821,503,1043,73,5,1],
  [.447,579,456,815,72,-5,-1],
  [finish,429,287,1370,389,19,1]
 ].map(([t,x,y,u,v,k,dir])=>{
  const half=Math.hypot(u-x,v-y)/2;
  return [t,(x+u)/2,(y+v)/2,Math.atan2(v-y,u-x),half,half,k,dir]
 });
 const strokes=(firstArea?original:field).map(([time,x,y,a,l,r,k,dir])=>({time,x,y,a,l,r,k,dir,c:Math.cos(a),b:Math.sin(a),last:time===finish}));
 // One continuous veil across the arena and both UI bands. Feather it out
 // above the cards, and keep the whole enemy field readable through it.
 const veil=C(1280,720),v=veil.getContext('2d');
 const gradient=v.createLinearGradient(0,0,0,720);
 for(const [y,a] of [[0,.52],[115,.76],[335,.76],[410,.62],[480,.35],[555,.09],[640,0],[720,0]])
  gradient.addColorStop(y/720,'rgba(6,5,20,'+a+')');
 v.fillStyle=gradient;v.fillRect(0,0,1280,720);
 v.globalCompositeOperation='destination-out';
 const windowLight=v.createRadialGradient(920,310,66,920,310,380);
 windowLight.addColorStop(0,'rgba(0,0,0,.24)');windowLight.addColorStop(1,'transparent');
 v.fillStyle=windowLight;v.fillRect(0,0,1280,720);
 // Sample the clean arena once per pixel after adding all active cuts.
 // Each side slides along its own seam. A later cut cannot erase an earlier one.
 if(artOnly)return {veil,strokes,draw:t=>strokes.forEach(q=>slash(q,t))};
 const src=new Uint32Array(rift.plate.getContext('2d').getImageData(0,0,1280,720).data.buffer);
 const tile=C(704,480),h=tile.getContext('2d'),im=h.createImageData(704,480),dst=new Uint32Array(im.data.buffer);
 const mask=new Float32Array(dst.length);
 for(let y=64,j=0;y<544;y++)for(let x=576;x<1280;x++,j++)
  mask[j]=s((x-576)/138)*s((1280-x)/95)*s((y-64)/(firstArea?185:62))*s((544-y)/67);
 function split(t,jx=0,jy=0){
  const close=1-s((t-.70)/.19);
  if(t<.22||!close)return;
  const active=strokes.filter(q=>t>q.time).map(q=>({...q,d:q.k*s((t-q.time)/.063)*close*(1+.34*s((t-finish)/.06))}));
  for(let y=64,j=0;y<544;y++)for(let x=576;x<1280;x++,j++){
   let dx=-jx,dy=-jy;
   for(const q of active){
    const side=(y-q.y)*q.c-(x-q.x)*q.b;
    const d=(side<0?-1:1)*q.d*Math.max(0,1-Math.abs(side)/185);
    dx+=q.c*d;dy+=q.b*d
   }
   dst[j]=src[(y+Math.round(dy*mask[j]))*1280+x+Math.round(dx*mask[j])]
  }
  h.putImageData(im,0,0);g.drawImage(tile,576,64)
 }
 function slash(q,t){
  const age=t-q.time;
  if(age<0)return;
  const u=1-(1-sat(age/(q.last?.045:.056)))**2,hot=1-s((age-.009)/(q.last?.16:.082));
  const fade=1-s((t-(q.last?.82:.66+q.time*.13))/(q.last?.29:.21));
  const a=q.dir>0?-q.l:q.r,b=q.dir>0?q.r:-q.l,end=a+(b-a)*u;
  at(q.x,q.y,q.a,fade,()=>{
   // Old strokes settle into a fine silver line while the next one opens.
   const middle=(a+end)/2,half=Math.abs(end-a)/2;
   if(half<1)return;
   const line=(w,col)=>poly([[a,0],[middle,-w],[end,0],[middle,w]],col);
   glow(middle,0,half,q.last?36:13,ice,hot*(q.last?.53:.35));
   line(1.22+hot*3,'#090b18cc');
   line(.62+hot*(q.last?4:1.8),W);
   if(hot>0){
    const x=a+(b-a)*(.2+.58*u);
    glow(x,0,108,34,W,hot*.59);
    star(x,0,78*hot,(q.last?30:11)*hot);
    poly([[a*.67,6],[middle,3+hot],[end*.8,2]],'#ffffff88')
   }
  })
 }
 function burst(t){
  const age=t-finish;if(age<0)return;
  const flash=1-s(age/.135);
  for(const [x,y] of [[806,406],[1023,419]]){
   glow(x,y,184,105,ice,.5*flash);
   at(x,y,.058,flash,()=>star(0,0,125,36));
   for(let i=0;i<34;i++){
    const v=sat((age-i%5*.007)/(.27+(i%8)*.043)),a=i*2.4+x,d=(1-(1-v)**3)*(43+i*31%124);
    at(x+d*Math.cos(a),y+.74*d*Math.sin(a)+55*v*v,a,s(v/.08)*(1-s((v-.32)/.68)),()=>{
     const w=(3+i*11%15)*(1-.64*v);
     if(i%7===0)star(0,0,w,w*.38);
     else shard(0,0,v*2.7,w,w*.29,ice,'#838da6')
    })
   }
  }
 }
 return function draw(clock,n){
  const raw=clock-.72,t=raw-.055*sat((raw-finish-.038)/.059);
  const dark=s((t+.02)/.19)*(1-s((t-.65)/.43));
  const shake=raw<finish?0:7*(1-s((raw-finish)/.22));
  const phase=Math.min(0,t)+Math.max(0,t-.96);
  const blades=list(n,i=>{
   const f=(1+.068+phase/orbit.period+i/n)%1,[x,y]=orbit.point(f);
   return {i,x:374.47+x*1.317,y:529.015+y*.66598+2*Math.sin(2*Math.PI*(phase/4+i/n)),back:f>.25&&f<.78}
  });
  function blade({x,y,i}){
   const vanish=s((t-.07)/.105),home=t-.91-.017*i;
   at(x,y,0,1,()=>{
    if(home>=0){
     const p=s(home/.31),light=4*p*(1-p);
     dust(home,true,i);glow(-45,0,27,27,W,light*.7);star(-45,0,15*light,19*light);sword(0,light,p);return
    }
    if(t>.22)return;
    const light=s(t/.095)*(1-s((t-.115)/.09));
    at(0,0,0,1-vanish,()=>{g.scale(1+.24*vanish,1-.96*vanish);sword(s(t/.09),light,1,true)});
    glow(0,0,110,19,W,light*.45);star(0,0,104*light,2*light)
   })
  }
  g.save();g.imageSmoothingQuality='high';g.drawImage(bg,0,0);
  const jx=shake*Math.cos(115*raw),jy=.6*shake*Math.sin(148*raw);
  if(!firstArea){
   g.drawImage(rift.plate,0,0);split(t,jx,jy);
   at(0,0,0,dark,()=>g.drawImage(veil,0,0));
   blades.filter(b=>b.back).forEach(blade);
   actor(t,clock);
   blades.filter(b=>!b.back).forEach(blade);
   at(jx,jy,0,1,()=>{for(const q of strokes)slash(q,t);if(contact)burst(t)});
   g.drawImage(rift.labels,0,0);g.restore();return
  }
  g.save();g.beginPath();g.rect(0,55,1280,489);g.clip();
  g.translate(shake*Math.cos(115*raw),.6*shake*Math.sin(148*raw));
  g.drawImage(rift.plate,0,0);split(t);
  const shade=g.createRadialGradient(915,409,65,915,409,338);
  shade.addColorStop(0,'rgba(6,5,20,'+dark*.41+')');
  shade.addColorStop(1,'rgba(6,5,20,'+dark*.78+')');
  g.fillStyle=shade;g.fillRect(-10,0,1300,720);
  glow(920,400,423,235,'#8086aa',dark*.16);
  blades.filter(b=>b.back).forEach(blade);
  actor(t,clock);
  blades.filter(b=>!b.back).forEach(blade);
  for(const q of strokes)slash(q,t);
  burst(t);g.restore();
  g.drawImage(rift.labels,0,0);
  // Keep the interface fixed while the battle area shakes.
  g.fillStyle='rgba(6,5,20,'+dark*.48+')';g.fillRect(0,0,1280,55);g.fillRect(0,544,1280,176);
  g.restore()
 }
}
