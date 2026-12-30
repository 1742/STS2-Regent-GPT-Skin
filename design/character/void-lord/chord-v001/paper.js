'use strict'
// Construction under the painted arcade. Each plate has its own ink front,
// so the foundations, arches and ornament are exposed on successive strokes.
const underdrawing=(()=>{
 const sheets=[],ochre='#865341',lead='#433748',slate='#526172'
 const {arc,line,radial,dot}=compass
 function register(g,x,y,size=9){
  line(g,[[x-size,y],[x+size,y]],lead,1.15)
  line(g,[[x,y-size],[x,y+size]],lead,1.15)
  dot(g,[x,y],1.65,lead)
 }
 function note(g,x,y,name,size=17){
  g.save();g.translate(x,y);g.rotate(-.072)
  g.fillStyle=lead;g.font='italic '+size+'px Cambria,Georgia,serif';g.fillText(name,0,0);g.restore()
 }
 function init(){
  for(let i=0;i<5;i++)sheets.push(surface(1280,720))
  const [grid,base,vault,rose,proof]=sheets
  // Perspective rays share the long axis of the old colonnade.
  const V=[605,393]
  for(let x=-930;x<2400;x+=143)line(grid,[V,[x,566]],slate,.85)
  for(let y of [405,419,442,477,529])line(grid,[[0,y],[1280,y]],slate,.8)
  for(let y of [42,122,217,266,306])for(let x of [0,1280])line(grid,[V,[x,y]],slate,.83,[15,4,2,4])
  register(grid,...V,16);note(grid,612,383,'v')
  for(const x of [60,172,269,377,518,602,693,870,968,1116,1220]){
   line(base,[[x,54],[x,420]],slate,.95,[14,5,2,5])
   register(base,x,393,7)
  }
  for(const y of [103,134,196,269,315]){
   line(base,[[0,y],[1280,y]],slate,.84)
   for(let x=12;x<1280;x+=16)line(base,[[x,y],[x,y+(x%64===12?8:3)]],slate,.72)
  }
  for(const [x,y,r] of [[1116,268,133],[529,240,75],[173,277,111],[87,284,153],[1116,268,76]]){
   const o=[x,y]
   for(const dr of [0,5,15]){
    arc(vault,o,r+dr,PI,TAU,lead,dr===0?2:1)
    for(const sign of [-1,1]){
     const u=x+(r+dr)*sign
     line(vault,[[u,y],[u,394]],lead,1.1)
     for(let b of [0,6,12,113,119])line(vault,[[u-10,y+b],[u+10,y+b]],lead,1)
    }
   }
   for(let j=0;j<=24;j++){
    const a=PI+j*PI/24
    line(vault,[radial(o,r,a),radial(o,r+15,a)],lead,.85)
    if(!(j%4))line(vault,[o,radial(o,r+23,a)],slate,.8,[7,3])
   }
   register(vault,...o,11)
  }
  for(const [x,y,r] of [[1116,223,92],[172,212,80]]){
   const o=[x,y]
   for(let j=0;j<6;j++){
    const a=j*TAU/6,p=radial(o,r,a)
    arc(rose,p,r,a+PI*2/3,a+PI*4/3,lead,1.5)
    line(rose,[p,radial(o,r,a+TAU/3)],slate,1)
    register(rose,...p,6)
   }
   for(const k of [.5,1,1.05,1.21])arc(rose,o,r*k,0,TAU,lead,k===1?1.8:1)
   for(let j=0;j<120;j++){
    const a=j*TAU/120
    line(rose,[radial(o,r*1.05,a),radial(o,r*(j%5?1.095:1.21),a)],lead,.96)
   }
   register(rose,x,y,14)
   for(let j=0;j<28;j++){
    const a=PI*1.2+j*.022
    line(proof,[radial(o,r*1.23,a),radial(o,r*(1.25+j*.005),a+.045)],ochre,1.3)
   }
  }
  for(const [x,y,w] of [[41,333,219],[985,99,260],[464,114,167]]){
   line(proof,[[x-13,y],[x+w+13,y]],lead,1)
   for(let u of [x,x+w]){
    line(proof,[[u,y-18],[u,y+18]],lead,1)
    line(proof,[[u-6,y+6],[u+6,y-6]],lead,2)
   }
   note(proof,x+w*.5-8,y-7,'2r')
  }
  note(proof,1013,343,'MP = MT',21);note(proof,49,363,'PT ⊥ OT',19)
  note(proof,424,197,'m',22);note(proof,1163,365,'∠PTO = 90°',16)
  note(proof,456,509,'R² = h² + (PT / 2)²',21)
  for(let i=0;i<85;i++)line(proof,[[709+i*3,132],[719+i*3,119+5*Math.sin(i*.12)]],slate,.9)
 }
 function draw(g,a,f){
  // Stagger from vanishing point to the margins, then lift the later marks first.
  for(let i=0;i<a.count;i++){
   const t=f-a.cards[i].hit,fill=sequence.s(t,i?-14:-19,14)
   const alpha=[.32,.24,.38,.44,.62][i]*fill*(1-sequence.s(f-a.last,22-i,47-i*2))
   if(!alpha)continue
   g.save();g.globalAlpha=alpha
   if(fill<1){
    g.beginPath();g.ellipse(605,359,765*fill,550*fill,0,0,TAU);g.clip()
   }
   g.drawImage(sheets[i].canvas,0,0);g.restore()
  }
 }
 return {init,draw}
})()
