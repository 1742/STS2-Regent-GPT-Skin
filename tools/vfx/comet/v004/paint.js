// Long Night v004. Only paint the two surfaces owned by the comet.
// The underlying v021 effect still owns the bow, trajectory and all impacts.
module.exports=function comet({g,at,fill,line,star,glow,r,rand,mix,slabs,seeds,surface},art,release){
 const ink='#211c42',gold='#ffce78',white='#fffbeb',ice='#a4eaff';
 const {slab,collapse}=art;
 let heatAge=0;
 art.collapse=(u,...args)=>{heatAge=u;collapse(u,...args)};
 // Paint the same nine cut pieces in flight and during compression. As the
 // faces burn off, reveal the ordinary rock so frame 19 can be shared.
 function facet(i,heat){
  const p=slabs[i],s=seeds[i],light=r(s[0]-.32*s[1],-90,87);
  const edge=p.map((v,k)=>mix(v,s,.18+.23*rand(i*31+k)));
  const tones=['#1e1c47','#36306c','#514896','#746ccc','#ada0ef','#b5d8ff','#fff2cc','#fffdf4'];
  const tone=t=>tones[Math.max(0,Math.min(7,Math.floor(t)))];
  fill(p,ink);
  for(let j=0;j<p.length;j++){
   const k=(j+1)%p.length,a=p[j],b=p[k],e=edge[j],f=edge[k];
   const l=2.6*light+rand(13*i+j)*2.7,shine=(b[1]-a[1])*.037;
   fill([a,b,f,e],tone(l+1.8+shine));
   fill([e,f,s],tone(l-.65+shine));
   fill([e,mix(f,e,.47),mix(s,f,.28)],tone(l+.4));
   if(surface.gain){
    // Offset the reflection across adjacent cuts while keeping the gold seams sharp.
    const t=surface.progress,delay=.46+(s[0]+.6*s[1])/224;
    const d=(t-delay-.29*(rand(31*i+j)-.5))/.15;
    const flash=surface.gain*Math.exp(-d*d);
    at(0,0,0,flash,()=>{
     fill([a,b,f,e],'#eaffffb8');
     fill([e,f,s],'#67dfff99');
     fill([e,mix(e,f,.68),mix(s,f,.16)],'#f2ffffb8');
     line([e,f],'#efffff',2.2)
    })
   }
   if(j%2===0)fill([a,mix(a,b,.8),mix(a,e,.51)],ice);
   line([a,b],ink,4.2);
   if(i===7||i===8||j%3===1){
    line([a,b],gold,2.7+heat*3);
    line([a,b],white,1.2+heat*2);
    if(j%2){
     const m=mix(a,b,.38);
     line([m,mix(m,s,.3),mix(m,e,.62),mix(m,s,.69)],white,1.25)
    }
   }
  }
  if(i===8)at(5,3,-.38,1,()=>{
   glow(68,'#ffbf73',.65);
   const pulse=surface.gain*Math.sin(Math.PI*surface.progress)**2;
   if(pulse)glow(75,'#fff9d8',pulse*.92);
   star(43+9*pulse,5,gold);star(32+13*pulse,3+2*pulse,white)
  })
 }
 art.moon=()=>slabs.forEach((_,i)=>facet(i,0));
 art.slab=(i,heat)=>{
  const fade=r(heatAge,65,200);
  if(fade>0)slab(i,heat);
  if(fade<1)at(0,0,0,1-fade,()=>facet(i,heat))
 };
 art.trail=(o,a,t)=>{
  const u=t-270,breaking=u>17;
  const fade=r(t,15,65)*(1-r(u,breaking?183:40,292));
  if(fade<=0)return;
  const phase=t*.012,reach=.86+.28*r(t,50,270);
  // Sample distance and normal on the same ellipse as the head.
  function pos(f,y){
   const v=a-f*reach,[x0,y0]=o.point(v),theta=o.tangent(v);
   return [x0-Math.sin(theta)*y,y0+Math.cos(theta)*y]
  }
  function ribbon(offset,width,color,alpha,seed){
   if(breaking)return release({pos,u,phase,at,fill,r,offset,width,color,alpha,seed});
   const top=[],bottom=[];
   for(let j=0;j<=42;j++){
    const f=j/42,flow=phase+f*9+seed;
    const y=offset*(1-.45*f)+(.14+f)*(16*Math.sin(flow)+7*Math.sin(2.4*flow));
    const w=width*(1-f**1.35)*(.93+.07*Math.cos(2*flow));
    top.push(pos(f,y-w));bottom.push(pos(f,y+w))
   }
   at(0,0,0,alpha,()=>fill(top.concat(bottom.reverse()),color))
  }
  at(0,0,0,fade,()=>{
   for(const side of [-1,1]){
    ribbon(54*side,69,'#5945c4',.24,side);
    ribbon(65*side,41,side<0?'#a075f3':'#536cea',.43,side);
    ribbon(72*side,19,side<0?'#d9c6ff':'#83caff',.64,side);
    ribbon(82*side,4,white,.91,side);
    ribbon(97*side,1.6,ice,.86,side*2)
   }
   ribbon(0,60,'#956af1',.63,0);
   ribbon(0,41,'#ffb6ac',.73,0);
   ribbon(0,26,'#ffdfaa',.92,0);
   ribbon(0,14,white,1,0);
   for(let i=0;i<39;i++){
    const y=(rand(i+60)-.5)*206;
    ribbon(y,.75+1.6*rand(i+14),[ice,white,gold][i%3],.26+.46*rand(i+92),i)
   }
   for(let i=0;i<102;i++){
    const f=(rand(i+101)+t*.00074)%1;
    const y=(i%2?1:-1)*(48+rand(i+9)*101)*(1-f*.37);
    at(...pos(f,y),o.tangent(a-reach*f),(1-f*.8)*(breaking?1-r(u,17,112):1),()=>{
     const c=i%3?white:gold;
     if(i%6===0)star(4+rand(i+77)*10,1.4,c);
     else fill([[-6-rand(i+17)*44,0],[0,-1.5],[3,0],[0,1.5]],c)
    })
   }
  })
 };
 return art
}
