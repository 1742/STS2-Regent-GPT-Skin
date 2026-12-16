// Reuse the meteor's split facets. Each root is timed by the actual beam
// crossing, then fractured by the nearest following fire plume.
function breathCrystals({g,at,poly,r,rand,rig},dense=false){
 const meteor=typeof module==='undefined'?crystalMeteor:require('../meteor/crystal.js');
 const out=p=>1-(1-Math.min(1,2.1*p))**3;
 function build(far,times){
  const X=far?1024:815;
  const blasts=times.map(t=>({x:rig.pose(t,far).end,t:t+72}));
  blasts.push({x:X,t:550});
  const row=[];
  function add(x,i,front,final,infill=false){
   let lo=220,hi=530;
   for(let j=0;j<16;j++){
    const m=(lo+hi)/2;
    if(rig.pose(m,far).end<x)lo=m;else hi=m
   }
   const start=x<=468?224:hi,ground=rig.pose(start,far).ground;
   const blast=final?blasts.at(-1):blasts.reduce((a,b)=>Math.abs(x-b.x)<Math.abs(x-a.x)?b:a);
   const seed=i*61+19,R=n=>rand(seed+n);
   const side=final?(x<X?-1:1):(R(2)<.28?-1:Math.sign(x-blast.x)||1);
   const size=(final?1.55:1)*(front ? .67 : 1)*(far&&Math.abs(x-815)<57 ? .55 : 1);
   const h=(41+R(3)*58)*size,w=(18+R(4)*18)*size,dx=side*h*(.12+.85*R(5));
   const y=ground+(front?7:-5)+R(6)*6;
   const split=Math.max(start+55,blast.t+9+R(7)*29);
   const duration=230+R(8)*115,reach=(65+R(9)*121)*(final?1.34:1);
   const plate=meteor({g,at,fill:poly,r,out,rand:R,platesOnly:true,facetIndex:i,
    contactPlates:[[0,h,dx,w,1,1,split-start-1]]},true,(_,burst)=>burst);
   function flight(age,unused,height){
    const p=r(age,0,duration),b=r(age,duration,duration*1.29);
    return {x:reach*(p+.16*b),h:height*(1-p)+4*(36+R(10)*65)*p*(1-p)+37*b*(1-b),spin:(p+.2*b)*(2+R(11)*2)}
   }
   row.push({y,draw(t){
    if(t<start||t>split+520)return;
    at(x,y-32,0,1,()=>plate(t-start,flight));
    for(let j=0;j<(infill?1:final?6:3);j++){
     const n=15+j*7,u=t-split-R(n)*26,p=r(u,0,185+R(n+1)*220);
     if(!p||p===1)continue;
     const d=(R(n+2)-.5)*340*p,alt=h*.44*(1-p)+4*p*(1-p)*(27+R(n+3)*96);
     at(x+d,y-alt,p*(R(n+4)-.5)*12,1-r(p,.57,1),()=>{
      let k=(.32+R(n+5)*.7)*(1-.48*p);g.scale(k,k);
      poly([[-6,0],[1,-17],[7,1],[-1,9]],'#392940');
      poly([[-4,0],[1,-14],[1,2],[-1,7]],'#fff7dd');
      poly([[1,-14],[5,1],[1,2]],j%2?'#e2b8bf':'#aa94c2')
     })
    }
   }})
  }
  let i=0;
  for(let x=468;x<X-42;x+=16+rand(i+91)*12){add(x,i++,false,false);if(rand(i+33)>.36)add(x+8,i++,true,false)}
  for(const d of [-44,-23,-7,13,34,51])add(X+d,i++,false,true);
  // Interleave extra facets without changing the previous roots or blast timing.
  if(dense){
   let j=1000;
   for(let x=478;x<X-46;x+=19+rand(j)*8)add(x,j++,rand(j+12)<.48,false,true);
   for(const d of [-55,-33,2,24,43])add(X+d,j++,true,true,true)
  }
  return row.sort((a,b)=>a.y-b.y)
 }
 const rows=[];
 return (t,far,times)=>{for(const p of rows[+far]??=build(far,times))p.draw(t)}
}
if(typeof module!=='undefined')module.exports=breathCrystals;
