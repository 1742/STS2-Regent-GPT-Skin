import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='build/c1-motion/parts/',joints=JSON.parse(fs.readFileSync(0,'utf8'))
const rest=await loadImage(dir+'near.png')
const c=createCanvas(1000,960),g=c.getContext('2d'),out=createCanvas(500,480),s=out.getContext('2d')
function at(p,a,fn){g.save();g.translate(...p);g.rotate(a);fn();g.restore()}
function fill(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function cut(x,y,d){g.save();g.clip(new Path2D(d));g.drawImage(rest,-x,-y,512,768);g.restore()}
const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]),base=Math.atan2(87,-24)
// Straight palm from v049. The wrist transform already includes projection.
function flatHand(k){
 g.save(); g.scale(.5,.5);
 const skin='#ffdbd1',shade='#e5ada8',light='#ffe6db';
 function shape(color,rest,flat){
  const nums=flat.match(/-?[\d.]+/g).map(Number);let i=0;
  const path=rest.replace(/-?[\d.]+/g,n=>+n+(nums[i++]-n)*k);
  assert.equal(i,nums.length);g.fillStyle=color;g.fill(new Path2D(path));
 }
 shape(skin,'M5 -14 L49 -20 Q63 -21 74 -17 L99 -6 L117 -25 Q124 -29 121 -20 L123 -22 Q130 -25 126 -17 L122 -12 Q126 -13 122 -7 L111 6 Q107 13 101 14 L62 24 Q45 21 24 15 L5 14 Z',
  'M5 -14 L49 -20 Q63 -21 74 -18 L103 -15 L132 -12 Q141 -10 133 -5 L138 -5 Q145 -1 137 2 L128 3 Q135 7 125 10 L111 12 Q117 16 108 17 L65 21 Q45 21 24 15 L5 14 Z');
 shape(shade,'M5 11 Q38 14 63 18 L92 14 L119 -12 L104 11 Q94 21 60 24 L5 14 Z',
  'M5 10 Q38 13 63 16 L95 15 L124 9 L113 14 Q80 24 60 20 L5 14 Z');
 shape(shade,'M76 3 L98 -1 L121 -23 L100 4 Z','M75 -4 L104 -5 L134 -4 L104 -2 Z');
 shape(shade,'M71 10 L99 6 L116 -10 L100 9 Z','M73 6 L103 4 L128 3 L102 7 Z');
 shape(skin,'M22 -10 Q39 -28 61 -26 L95 -26 Q103 -26 99 -20 L68 -14 L55 -5 Z',
  'M22 -10 Q42 -27 59 -29 L90 -24 Q99 -19 91 -18 L66 -18 L53 -6 Z');
 shape(shade,'M50 -6 Q58 -18 97 -21 L70 -13 Z','M46 -10 Q61 -19 92 -16 L66 -15 Z');
 shape(light,'M16 -10 L49 -19 L74 -17 L53 -14 Z','M16 -10 L49 -19 L76 -15 L53 -14 Z');
 g.restore();
}

for(const [i,{ns:S,ne:E,nw:W}] of joints.entries()){
 const t=i/50-.04,a=angle(S,E)-Math.atan2(94,-28),b=angle(E,W)
 const length=Math.hypot(W[0]-E[0],W[1]-E[1]),depth=length/Math.hypot(87,24)
 const q=(l,r)=>{const v=Math.max(0,Math.min(1,(t-l)/(r-l)));return v*v*(3-2*v)}
 const active=q(-.06,0)*(1-q(.73,.84))
 g.setTransform(2,0,0,2,100,0);g.clearRect(-50,0,500,480)
 if(i===0||!active)g.drawImage(rest,0,0,512,768)
 else{
  at(S,a,()=>{
   fill('#594277','M-50 82L-27 69L18 76L-10 107L-40 108Z')
   cut(260,188,'M-29 -38H32L31 81L23 91L-6 101L-26 87L-53 101L-69 90Z')
   fill('#a69abe','M-50 93L-25 84L-6 81L-6 101L-18 104L-44 102Z')
  })

  // Project the tube along its axis, leaving the bracelet and fingers full-size.
  const fold=q(.02,.105)*(1-q(.17,.235))
  const spread=q(.20,.30)*(1-q(.4,.73))
  const down=1-Math.max(fold,spread)
  at(E,b,()=>{
   g.scale(depth,1)
   const lip=[54,-16-22*down],inner=[48,14]
   const bottom=[82,12]
   const outer=[70-41*fold-48*spread,54-32*spread+8*fold]
   const back=[-8+40*spread,-22-38*spread]
   const pleat=[-4+33*spread,-14-28*spread]
   fill('#a89abe','M'+lip+'Q78 -9 '+bottom+'L'+outer+'L0 0Z')
   fill('#eab9ae','M24 -13L91 -8L94 7L22 14Z')
   fill('#ffded2','M24 -13L91 -8L93 6L24 8Z')
   fill('#b9aace','M'+lip+'Q39 -6 '+inner+'L'+outer+'L-10 12L'+back+'Z')
   fill('#fff4eb','M'+lip+'Q39 -6 '+inner+'L'+outer+'L-5 9L'+pleat+'Z')
   fill('#d2c4dd','M13 3L'+inner+'L38 20Z')
  })
  at(W,b,()=>{
   g.save()
   g.scale(.9+.1*active,1)
   flatHand(active)
   g.restore()
   g.fillStyle='#ffded2';g.beginPath();g.ellipse(1,0,10,7.4,0,0,Math.PI*2);g.fill()
   g.rotate(-base)
   cut(208,369,'M-8 -1Q-2 -1 7 6L9 -5Q0 -10 -5 -10Z')
  })
 }
 s.clearRect(0,0,500,480);s.drawImage(c,0,0,500,480)
 fs.writeFileSync(dir+'sweep'+i+'.png',out.toBuffer('image/png'))
}
