// The selected artwork remains intact during the approach. At contact the winding
// is projected around a tapered core so its near and far faces can trade places.
function drillingLance(tools,img){
 const {g,poly,star,at,pi,T,C,S,r}=tools;
 const base=typeof module==='undefined'?spiralLance:require('./lance-v001.js');
 const wake=typeof module==='undefined'?spiralWake:require('./lance-wake.js');
 function body(ctx,spin,mix){
  if(mix<1)at(0,0,0,1-mix,()=>g.drawImage(img,-366,-46,370,92));
  if(!mix)return;
  at(-362,0,0,mix,()=>{
   const ink='#381632';
   function ribbon(front){
    // Follow a half turn at a time. Pitch and height fall together at the tip.
    for(let j=-4;j<13;j++){
     if((j%2===0)!==front)continue;
     const shift=spin%T;
     function face(lo,hi,color){
      const a=[],b=[];
      for(let k=0;k<=32;k++){
       const f=k/32,z=pi*f,center=(j*pi+pi/2+shift)/(T*4.65);
       const u=center+(f-.5)*1.46/4.65,x=48+365*u-52*u*u;
       const h=Math.max(0,1-(x-18)/350),R=40*h;
       const y=(front?-1:1)*R*.61*C(z)-2*h;
       const w=R*.65*S(z)**.86;
       a.push([x,y+w*lo]);b.push([x,y+w*hi])
      }
      poly(a.concat(b.reverse()),color)
     }
     face(-1.1,1.1,ink);face(-1,1,front?'#c17a48':'#a86442');
     if(front){face(-1,.64,'#ffcf69');face(-.98,.23,'#fff0c5');face(-.93,-.65,'#f0cfd4')}
    }
   }
   g.save();g.beginPath();g.moveTo(52,-44);g.quadraticCurveTo(15,0,45,44);g.lineTo(355,44);g.lineTo(355,-44);g.closePath();g.clip();
   ribbon(false);
   poly([[21,-33],[362,0],[21,29]],ink);
   poly([[21,-30],[352,0],[21,20]],'#703278');
   poly([[21,-29],[350,0],[21,-6]],'#b56cb1');
   poly([[21,6],[350,0],[21,26]],'#48153e');
   ribbon(true);g.restore();
   // Keep the crescent socket, its star and the bright point from the source.
   g.save();g.beginPath();g.moveTo(-5,-46);g.lineTo(54,-46);g.quadraticCurveTo(23,0,48,46);g.lineTo(-5,46);g.clip();
   g.drawImage(img,-4,-46,370,92);g.restore();
   poly([[331,-4],[362,0],[331,4]],'#ffd177');
   poly([[331,-3],[362,0],[337,0]],'#fff4cf');
   star(24,-2,10,14,2,'#fff6d4')
  })
 }
 return base(tools,null,1,wake(tools,body),true)
}
if(typeof module!=='undefined')module.exports=drillingLance;
