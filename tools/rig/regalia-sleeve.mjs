import fs from 'node:fs';

// Restore cloth revealed by the moving casting arm on the v041 working atlas.
export function fitSleeve(ctx,base,Path2D){
 const layout=fs.readFileSync(base+'.atlas','utf8');
 function part(name,mask,paint){
  const [x,y,w,h]=layout.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
  ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
  paint();ctx.globalCompositeOperation='destination-in';ctx.fillStyle='#fff';ctx.fill(new Path2D(mask));ctx.restore();
 }
 part('bodice','M0 0H258V165Q247 178 240 206Q228 228 214 239Q204 277 207 304Q214 351 236 398L258 435V461H0Z',()=>{
  ctx.fillStyle='#51466f';
  ctx.fill(new Path2D('M214 234Q227 224 237 211L251 228 230 310 249 390 254 428 235 394Q210 347 207 306Q204 277 214 234Z'));
 });
 part('far_sleeve','M0 50Q47 31 106 8Q91 42 73 77Q56 114 61 143L90 197 90 236 78 239Q38 180 13 124Z',()=>{
  ctx.globalCompositeOperation='source-atop';ctx.fillStyle='#78648d';
  ctx.fill(new Path2D('M106 9Q81 72 56 131L66 152 79 164 56 145 49 129 86 28Z'));
  ctx.fillStyle='#54476e';ctx.fillRect(70,205,26,50);ctx.globalCompositeOperation='source-over';
 });
 part('far_upper','M14 3L77 47 92 102 104 127Q91 138 58 145L5 158 1 142Q16 94 14 3Z',()=>{
  ctx.fillStyle='#63537c';ctx.fill(new Path2D('M16 144Q53 133 100 118L106 144 12 162Z'));
  ctx.fillStyle='#dcc3a1';ctx.fill(new Path2D('M17 142Q52 134 97 120L99 124Q59 137 17 146Z'));
 });
}
