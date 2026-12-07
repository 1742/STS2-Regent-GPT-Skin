// ImageGen atlas, in source pixel coordinates. Keep the original alpha and
// sample each painting directly in the browser and offline renderer.
function illustratedMeteor(atlas,previous){
 const rect={
  moon:[168,58,320,324],dust:[628,45,600,327],tail:[18,484,598,222],
  wave:[644,420,593,338],floor:[33,909,573,209],hit:[629,780,610,435]
 };
 return helpers=>{
  const {g,at,r,out,rand,slabs,line,star,fill}=helpers,base=previous(helpers);
  const sprite=(name,x,y,w,h)=>g.drawImage(atlas,...rect[name],x,y,w,h);
  const layer=typeof document==='undefined'
   ?require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas').createCanvas(2048,1200)
   :document.createElement('canvas');
  layer.width=2048;layer.height=1200;
  const brush=layer.getContext('2d');
  function moon(){sprite('moon',-94,-86,186,171)}
  function slab(j,heat){
   const p=slabs[j];g.save();g.beginPath();
   p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
   moon();
   // Keep hot fracture edges inside the painted body.
   g.beginPath();g.ellipse(0,0,81,74,0,0,Math.PI*2);g.clip();
   at(0,0,0,heat,()=>{line([...p,p[0]],'#ffd080',6);line([...p,p[0]],'#fff5d4',2)});
   g.restore()
  }
  function trail(o,a,t){
   const u=t-270,p=out((u-42)/270),len=(.65+.48*r(t,75,270))*(1-.38*p);
   const [sx,sy,w,h]=rect.tail;
   // Map successive cross sections of the painted plume to the actual ellipse.
   at(0,0,0,r(t,10,70)*(1-r(u,40,270)),()=>{
    // Fade the assembled plume once. Fading individual overlapping pieces
    // would expose their joins as bright bars.
    brush.clearRect(0,0,2048,1200);
    const n=64;
    for(let j=0;j<n;j++){
     const v=a-.03-p*.15-len*(1-j/n),[x,y]=o.point(v),[xx,yy]=o.point(v+len/n);
     const angle=o.tangent(v+len/(2*n)),s=Math.sin(angle),c=Math.cos(angle);
     const height=(188+6*Math.sin(t*.037+j*.28))*(1-.36*p);
     brush.save();brush.transform(xx-x,yy-y,-s,c,x+384,y+400);
     brush.drawImage(atlas,sx+w*j/n,sy,Math.min(w/n*1.4,w*(1-j/n)),h,0,-height/2,Math.min(1.4,n-j),height);
     brush.restore()
    }
    g.drawImage(layer,-384,-400)
   })
  }
  function ground(u,far){
   const p=out(u/155);
   at(0,6,0,1-r(u,390,914),()=>{
    g.beginPath();g.rect(-290,-52,580,113);
    g.moveTo(-54,-50);g.lineTo(56,-50);g.lineTo(56,-3);g.lineTo(-13,far?1:6);g.lineTo(-54,-2);g.closePath();
    if(!far){g.moveTo(146,-50);g.lineTo(265,-50);g.lineTo(265,16);g.lineTo(173,14);g.lineTo(158,1);g.closePath()}
    g.clip('evenodd');g.scale(.42+.58*p,.5+.5*p);sprite('floor',-212,-28,424,54)
   })
  }
  function plumes(u){
   for(const side of [-1,1]){
    // The faster leading billow outruns the lower, denser secondary curl.
    for(let j=0;j<2;j++){
     const age=r(u,48+j*65+(side<0?22:0),875+j*62),p=out(age),lift=age*age;
     const w=(j?169:298)*(.45+.55*p),h=(j?86:156)*(side<0?1.06:.86)*(.38+.62*p);
     at(side*(24+p*(j?155:side<0?273:294)),4-lift*74,side*(-.04-.13*age),r(age,0,.09)*(1-r(age,.39,1))*(j?.76:.97),()=>{
      g.scale(side,1);sprite('dust',-w*.68,-h*.91,w,h)
     })
    }
   }
  }
  function impact(u){
   for(const side of [-1,1]){
    const p=out(u/(side>0?328:397)),w=(74+335*p)*(side>0?1.09:.96),h=34+(side>0?86:134)*p;
    at(side*(6+39*p),36,0,1-r(u,125,427),()=>{
     g.scale(side,1);sprite('wave',0,-h,w,h)
    })
   }
   const p=out(u/430);
   for(let j=0;j<42;j++){
    const a=Math.PI*(1+rand(j)),d=(.15+p)*(50+rand(j+43)*238);
    at(Math.cos(a)*d+26*p,Math.sin(a)*d*.62+u*u*.00046,a+u*.002,1-r(u,86,312+j%6*58),()=>{
     if(j%4===0)star(7,1.5,'#fff4d4');
     else{fill([[-15,0],[2,-3],[8,1],[0,4]],'#5f526f');fill([[-15,0],[2,-3],[8,1]],'#ffdc99')}
    })
   }
   at(0,4,-.09,1-r(u,67,205),()=>{
    const k=.94+.18*out(u/74);g.scale(k,k);sprite('hit',-159,-102,318,204)
   })
  }
  return {...base,moon,slab,trail,ground,plumes,impact}
 }
}
if(typeof module!=='undefined')module.exports=illustratedMeteor;
