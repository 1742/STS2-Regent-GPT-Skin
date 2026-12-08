// Two magnetic poles sweep around one compact star. The pulse shell is unchanged.
function pulsarCore({g,at,poly,dot,ray,glow,swoop}){
 const ink='#211e38',indigo='#514b80',ice='#b8e2ff',lilac='#b1a5ed',gold='#f6d293',white='#fffdf3';
 const tau=Math.PI*2;
 return (t,size,alpha,flash)=>at(0,0,0,alpha,()=>{
  const phase=t*.0067,tilt=-1.13+.31*Math.sin(phase);
  const scale=Math.pow(size/70,.77);
  g.scale(scale,scale);
  glow(0,0,169,158,lilac,.46);
  at(0,0,tilt,1,()=>{
   // Narrow jets taper into broken streaks, leaving the wave front readable.
   for(const side of [0,Math.PI])at(0,0,side,1,()=>{
    const L=118+flash*58+8*Math.cos(phase*2+side);
    glow(62,0,L*.88,28,ice,.45+flash*.22);
    poly(indigo,[[18,-13],[79,-7],[L,0],[76,8],[18,12]]);
    poly(ice,[[19,-10],[L*.72,-3],[L+12,0],[55,6],[19,9]]);
    poly(white,[[22,-5],[L+27,0],[22,4]]);
    poly(lilac,[[53,-12],[L*.78,-8],[68,-8]]);
    poly(gold,[[58,11],[L*.83,5],[84,11]]);
    for(let i=0;i<4;i++){
     const q=(t/380+i*.25)%1;
     at(44+q*L,(i%2?1:-1)*(14+q*4),0,Math.sin(q*Math.PI),()=>ray(i%2?ice:white,0,0,9,1.4))
    }
   });
   // Thin paired magnetic arcs curl back from the poles.
   for(const side of [1,-1])for(const up of [1,-1]){
    g.save();g.scale(side,up);
    const h=58+5*Math.sin(phase*2+side);
    g.beginPath();g.moveTo(33,0);g.bezierCurveTo(113,12,66,h*1.45,9,h*.8);
    g.bezierCurveTo(62,h*1.42,106,16,33,4);g.fillStyle=up===side?ice:'#978bd3';g.fill();
    g.restore()
   }
   function belt(front){
    g.save();g.rotate(Math.PI/2);g.scale(1,.23);
    const a=front?0:Math.PI;
    swoop(ink,a,Math.PI,100,19);swoop(gold,a,Math.PI,99,12);swoop(white,a,Math.PI,98,5);
    swoop(ice,a+.19,2.3,111,2.6);g.restore()
   }
   belt(false);
   dot(ink,0,0,43);dot(ice,0,0,40);dot(indigo,0,0,36);
   for(let i=0;i<6;i++)swoop(i%2?ice:lilac,phase+i*tau/6,1.45,35,9);
   dot(white,0,0,23+flash*5);glow(0,0,75,75,ice,.65);
   belt(true);
   at(0,0,0,flash,()=>{ray(white,0,0,222,3);ray(white,0,0,4,54)})
  })
 })
}
if(typeof module!=='undefined')module.exports=pulsarCore;
