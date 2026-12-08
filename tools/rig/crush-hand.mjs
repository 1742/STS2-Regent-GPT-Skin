import assert from 'node:assert/strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,u)=>a+(b-a)*u;
// Interpolate matching contours in wrist coordinates. The four fingers
// fold toward the palm, then the thumb crosses the tucked fingertips.
export function drawHand(g,Path2D,u){
 const skin='#ffdbd1',shade='#e8aaa4',line='#bb7978';
 function shape(open,closed,color,k=u){
  const nums=closed.match(/-?[\d.]+/g).map(Number);let i=0;
  const d=open.replace(/-?[\d.]+/g,n=>mix(+n,nums[i++],k));assert.equal(i,nums.length);
  g.fillStyle=color;g.fill(new Path2D(d));
 }
 shape('M-10 -10 L26 -42 Q43 -59 72 -49 L92 -37 L81 -6 Q53 -9 26 -6 L-10 21 Z',
       'M-10 -10 L22 -40 Q37 -58 67 -53 L84 -24 L61 13 Q42 15 24 6 L-10 21 Z',shade);
 shape('M-7 -12 L27 -43 Q42 -58 72 -49 L92 -37 L77 -9 Q55 -13 24 -9 L-3 12 Z',
       'M-7 -12 L22 -40 Q38 -56 67 -52 L80 -25 L59 8 Q41 11 24 2 L-3 12 Z',skin);
 for(let i=3;i>=0;i--){
  const f=clamp(u*1.12+i*.04-.10),x=mix(75,[76,79,76,68][i],f);
  const y=mix(-33+i*6,-44+i*15,f),len=[47,58,49,37][i];
  g.save();g.translate(x,y);g.rotate(-.34*Math.sin(f*Math.PI));
  const open='M-13 -4 Q12 -3 '+(len-9)+' -26 Q'+(len+4)+' -33 '+len+' -24 Q26 0 1 8 L-13 8 Z';
  const closed='M-19 -9 Q13 -14 12 -3 Q14 8 4 9 Q-17 13 -24 6 L-23 -3 Z';
  shape(open,closed,shade,f);
  g.translate(-.6,-1.8);shape(open,closed,i===3?'#f7c9bf':skin,f);g.restore();
 }
 const thumb=clamp((u-.14)/.86);
 shape('M20 -32 Q33 -56 51 -54 Q73 -56 94 -61 Q99 -50 73 -44 L50 -37 Q38 -29 28 -24 Z',
       'M20 -32 Q33 -55 53 -54 Q72 -49 76 -14 Q74 -3 61 -12 L48 -30 Q40 -23 28 -18 Z',shade,thumb);
 shape('M20 -32 Q33 -56 51 -54 Q73 -56 94 -61 Q95 -51 71 -46 L48 -40 Q38 -29 28 -24 Z',
       'M20 -32 Q33 -55 53 -54 Q71 -49 75 -16 Q72 -7 63 -15 L48 -33 Q40 -23 28 -18 Z',skin,thumb);
 g.globalAlpha*=u;g.fillStyle=line;g.fill(new Path2D('M47 -33 Q55 -23 60 -15 Q53 -20 47 -33'));
}
