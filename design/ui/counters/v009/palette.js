const palettes=[
 {name:'原配色',gold:'#ffda88',ice:'#b9e9ff',goldFace:'#402d47',blueFace:'#343456',star:'#555997',starText:'#effbff'},
 {name:'浓金 · 电蓝',gold:'#ffbf00',ice:'#00acff',goldFace:'#241333',blueFace:'#101d56',star:'#1459cb',goldEdge:'#ff9400',blueEdge:'#296eff',energyText:'#ffcf19',starText:'#68e3ff',lav:'#ae8aff',sea:'#157ecc'},
 {name:'琥珀金 · 宝石蓝',gold:'#ffcb08',ice:'#00caff',goldFace:'#e49400',blueFace:'#063fa6',star:'#087df3',goldEdge:'#ff9500',blueEdge:'#128aff',energyText:'#fff6c9',starText:'#cefcff',lav:'#b398ff',sea:'#157ecc'}
];
function drawPanel(c,bg,p,t,en,stars){
 c.save();c.fillStyle='#191725';c.fillRect(0,0,320,474);
 c.drawImage(bg,0,278,320,196);
 for(const large of [true,false]){
  c.save();c.translate(large?193:129,large?112:333);
  const k=large?2.34:1.22;c.scale(k,k);
  paint(c,1,t,en,3,stars,null,{...p,lamps:false});
  c.restore();
 }
 c.restore();
}
if(typeof module!=='undefined')module.exports={palettes,drawPanel};
