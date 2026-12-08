const LancePath=typeof module==='undefined'?Path2D:require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas').Path2D;
// Hand-shaped flat colour planes, in local 720p preview units.
function flatLance(g){
 g.save();g.translate(-362,0);
 const ink='#291e36',dark='#45325b',purple='#82649d',lav='#c0a3d3',
       ochre='#bd6943',gold='#f6bb57',ivory='#fff0bb',shine='#fffbe2';
 function paint(d,c,edge=0){
  const p=new LancePath(d);
  if(edge){g.strokeStyle=ink;g.lineWidth=edge;g.stroke(p)}
  g.fillStyle=c;g.fill(p)
 }
 // Closed contours meet on the shaded side of the central crystal.
 g.lineJoin='round';
 paint('M14 -34 Q100 -29 362 0 Q98 28 14 34 Q33 0 14 -34Z',dark,4);
 paint('M20 -31 L357 0 L30 -4Z',purple);
 paint('M35 -29 L351 0 L125 -17Z',lav);
 paint('M23 6 L356 0 L24 32Z',ink);
 paint('M275 -7 L362 0 L292 6Z',gold);
 paint('M277 -6 L358 0 L299 0Z',shine);
 // The bottom edge folds behind the next turn. Narrow the pitch towards the tip.
 for(const [x,w,h] of [[224,84,14],[154,100,21],[78,111,30],[0,118,41]]){
  g.save();g.translate(x,0);g.scale(w/118,h/41);
  const shape='M0 -20 Q19 -54 48 -36 C78 -18 76 27 118 22 Q89 49 64 28 C40 9 35 -45 0 -20Z';
  paint(shape,ochre,4.4);
  paint('M0 -20 Q19 -54 48 -36 C78 -18 76 27 118 22 Q92 38 70 22 C43 1 36 -46 0 -20Z',gold);
  paint('M10 -30 Q30 -48 48 -36 C75 -18 77 19 107 22 L78 13 L48 -16 L57 2 Q32 -39 10 -30Z',ivory);
  paint('M18 -35 Q37 -47 51 -32 L74 1 L45 -24Z',shine);
  paint('M40 -20 L69 11 L55 2Z',gold);
  paint('M87 33 L118 22 Q100 41 79 36Z','#984d41');
  g.restore()
 }
 paint('M0 17 Q19 41 44 7 L55 22 Q16 60 0 17Z',gold,3.8);
 paint('M3 22 Q21 38 44 7 L47 14 Q24 43 3 22Z',ivory);
 paint('M25 -14 L28 -3 L39 0 L28 3 L25 15 L22 3 L12 0 L22 -3Z',shine,2);
 g.restore()
}
if(typeof module!=='undefined')module.exports=flatLance;
