// The same rock shell as v002 feeds a shrinking core, then reverses the flow.
function singularity(scene){return accretion(scene,collapseFX)}
function collapseFX({g,at,disk,poly,glow,ring,star,r,out,rand,rock,cells,gold,hot,ice}){
 const T=2*Math.PI,C=Math.cos,S=Math.sin,black='#080614',violet='#967cda';
 function radius(t,R){
  const q=r(t,382,694),end=22+.073*R;
  return R+(end-R)*q*q*(3-2*q)-end*.28*r(t,764,820)**2
 }
 function sweep(d,a,l,w,color){
  const p=[];
  for(let j=0;j<=32;j++){const b=a+l*j/32;p.push([d*C(b),d*S(b)])}
  for(let j=32;j>=0;j--){const b=a+l*j/32,k=d-w*S(Math.PI*j/32);p.push([k*C(b),k*S(b)])}
  poly(color,p)
 }
 function draw({X,cy,R,size,t,v,m}){
  if(t<160)return;
  at(X,cy,0,1,()=>{
   if(v<0){
    // Stagger arrivals right up to detonation. Each trail curves into the core.
    for(let i=0;i<168;i++){
     const end=384+430*rand(i+80),q=r(t,end-205-100*rand(i+1),end);
     if(!q||q===1)continue;
     const a=i*2.4+1.23*q*q,d=size*.77+(160+235*rand(i+5))*(1-q*q);
     at(d*C(a),d*S(a)*.87,a-.55,out(q*4)*(1-r(q,.9,1)),()=>{
      const k=(.25+.63*rand(i+18))*(1-.75*q*q);
      poly(i%2?ice:gold,[[0,0],[16,-1.5],[24+77*q*q,0],[14,1.5]]);
      if(i%3===0){g.rotate(q*4+i);g.scale(k,k);rock(cells[i%43],q*q)}
     })
    }
    const h=r(t,532,685);
    if(!h)return;
    at(0,0,-.28,1,()=>{
     const d=size*(.04+1.06*h);
     glow(0,0,d*3.7,d*3.7,violet,.76*h);
     glow(0,0,d*4,d*.85,gold,h);
     disk(0,0,d+2,hot);disk(0,0,d,black);
     ring(d*1.12,gold,1.4);
     sweep(d*1.08,t*.012,3.7,4,hot);
     at(0,0,0,h,()=>{
      // The far side bends above the core. The near side crosses its lower edge.
      sweep(d*1.29,Math.PI,Math.PI,d*.19,gold);
      sweep(d*1.24,3.28,2.78,d*.11,hot);
      g.translate(0,d*.27);
      g.scale(1,.19);
      for(let j=0;j<14;j++)sweep(d*(1.32+.093*j),t*.016+j*2.4,2.8,3+j%6,j%3?gold:ice);
      g.fillStyle=black;g.fillRect(-d*1.02,-d*2.8,d*2.04,d*2.75);
      sweep(d*1.73,0,Math.PI,10,hot)
     })
    });
    return
   }
   const p=out(r(v,0,245)),d=28+R*1.74*p,fade=1-r(v,55,355);
   at(0,0,0,fade,()=>{
    glow(0,0,d*1.6,d*1.6,violet,.65);
    glow(0,0,d*1.28,d*1.28,gold,.8*(1-p));
    for(let i=0;i<37;i++){
     const a=i*2.4+.34*rand(i+90),b=d*(.41+.84*rand(i)),w=(3+rand(i+8)**3*30)*(1-p*.89);
     at(0,0,a,1,()=>poly([hot,gold,ice,violet][i%4],[[b*(.06+rand(i+66)*.48+p*.34),0],[b*.86,-w],[b+12+rand(i+3)*63,0],[b*.76,w*.41]]))
    }
    for(let j=0;j<22;j++)sweep(d*(.87+.16*rand(j)),j*2.4,.19+.81*rand(j+7),(5+j%12)*(1-.87*p),[ice,hot,gold][j%3]);
    at(0,0,-.28,1,()=>{g.scale(1,.24);sweep(d*1.66,0,3,12*(1-p)+2,hot);sweep(d*1.66,3.2,3,7,ice)})
   });
   at(0,0,0,1-r(v,5,115),()=>{
    glow(0,0,280,140,hot,.96);disk(0,0,35+42*p,hot);star(0,0,118,hot);
    poly(hot,[[-265,0],[0,-9],[265,0],[0,9]])
   });
   for(let i=0;i<104;i++){
    const q=r(v,0,340+rand(i+10)*330),a=i*2.4,l=(.73+1.52*rand(i+30))*R*out(q);
    at(C(a)*l,S(a)*l*.78+q*q*145,a+q*5,out(q*14)*(1-r(q,.38,.96)),()=>{
     const k=.12+.53*rand(i+4);g.scale(k,k);
     if(i%2)rock(cells[i%43],1-q);else star(0,0,10,hot)
    })
   }
  })
 }
 return {radius,draw}
}
if(typeof module!=='undefined')module.exports=scene=>require('./supermassive-v002.js')(scene,collapseFX);
