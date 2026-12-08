// Sampled from the stock Regent HUD in assets/game/0.2.28/battle.png.
const vanilla={
 lamps:false,ink:'#301820',iv:'#fff6e2',energyText:'#fff6e2',starText:'#fff6e2',
 energyOutline:'#784000',starOutline:'#003f79',textStroke:3.4,
 gold:'#fb6b1d',goldEdge:'#da410d',ice:'#60cfff',blueEdge:'#21bafa',star:'#9ae7ff',
 goldStops:[[0,'#ffbc46'],[.46,'#ffbc46'],[.72,'#fea02f'],[.92,'#fb772f'],[1,'#e75214']],
 blueStops:[[0,'#60cfff'],[.72,'#60cfff'],[1,'#3fc4ff']]
};
function panel(c,bg,stock,j,t,en,stars){
 c.save();c.fillStyle='#191725';c.fillRect(0,0,320,474);
 if(!j){
  c.imageSmoothingQuality='high';
  c.drawImage(stock,41,532,137,118,0,0,320,276);
  c.drawImage(stock,0,524,320,196,0,278,320,196);
 }else{
  c.drawImage(bg,0,278,320,196);
  for(const big of [true,false]){
   c.save();c.translate(big?193:129,big?112:333);
   const k=big?2.34:1.22;c.scale(k,k);
   paint(c,2,t,en,3,stars,null,j===1?{lamps:false,starText:'#effbff'}:vanilla);
   c.restore();
  }
 }
 c.restore();
}
if(typeof module!=='undefined')module.exports=panel;
