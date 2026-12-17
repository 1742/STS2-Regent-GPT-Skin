// Export only the geometry, painted regions and two idle tracks used in this study.
// Units are v017 pixels, +Y up, feet at (0,0) as in the shipping Spine rig.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import assert from 'node:assert/strict';
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const path='assets/character/astra/motions/attack/spine-v053-v055/export/regent-study',out='build/astra-orbits/';
fs.mkdirSync(out,{recursive:true});
const source=JSON.parse(fs.readFileSync(path+'.json','utf8'));
const live=JSON.parse(fs.readFileSync('assets/character/astra/rig/v041/export/regent-study.json','utf8'));
const setup=source.bones, atlas=fs.readFileSync(path+'.atlas','utf8');
const parts={}, tex=createCanvas(2048,4096), g=tex.getContext('2d');
g.drawImage(await loadImage(path+'.png'),0,0);
for(const s of source.slots){
 for(const [key,part] of Object.entries(source.skins[0].attachments[s.name])){
  const [x,y,w,h]=atlas.split('\n'+key+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
  if(part.type==='region'){
   const left=part.x-w/2,top=part.y+h/2;
   assert(!part.rotation&&part.width===w&&part.height===h);
   parts[key]=quad(x,y,w,h,left,top,s.bone);
  }else{
   parts[key]={uv:part.uvs.map((a,i)=>i%2?y+a*h:x+a*w),tri:part.triangles,v:part.vertices};
  }
 }
}
function quad(x,y,w,h,left,top,bone){
 const b=setup.findIndex(j=>j.name===bone);assert(b>=0);
 return {uv:[x,y,x+w,y,x+w,y+h,x,y+h],tri:[0,1,2,2,3,0],
 v:[1,b,left,top,1,1,b,left+w,top,1,1,b,left+w,top-h,1,1,b,left,top-h,1]};
}
function paint(name,x,y,w,h,px,py,bone,fn){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+px,y+py);
 const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 fn(fill);g.restore();parts[name]=quad(x,y,w,h,-px,py,bone);
}
// New wrist pivots. The near hand can hold a thread or measure a small interval.
paint('thread',8,3640,170,130,22,66,'near_hand',f=>{
 f('#bb797f','M-15 -14L33 -20Q43 -32 70 -28L107 -27Q124 -26 122 -17L76 -12L94 -5L107 -8Q120 -8 119 0Q99 11 90 10L77 8Q76 23 65 24Q48 41 31 23L-14 17Z');
 f('#f6bdb7','M-15 -14L33 -19Q46 -30 69 -26L108 -25Q120 -25 120 -19L70 -14L59 -4L90 0L108 -7Q117 -8 117 0Q92 13 80 6L64 1L54 23L36 25L-14 16Z');
 f('#ffded3','M-15 -15L38 -21Q47 -31 76 -26L108 -25Q119 -25 121 -20L66 -16L53 -2Q79 -1 90 5Q94 13 84 13L61 10L51 21Q44 26 33 18L-14 13Z');
 f('#e9aaa6','M37 15L55 -8L52 4Z M62 -15L71 -21L78 -20Z');
});
paint('quill',186,3640,180,130,24,67,'near_hand',f=>{
 f('#c6848c','M-14 -16L23 -16Q37 -31 71 -25L129 -19Q144 -17 141 -10L87 -8L126 -1Q136 2 130 7L84 6L74 23Q66 29 59 28Q45 36 28 19L-13 16Z');
 f('#f8bbb5','M-14 -16L23 -15L78 -19L125 0Q132 1 129 5L72 2L64 19L52 27L29 18L-14 14Z');
 f('#ffdfd4','M-14 -16L27 -18Q40 -30 69 -24L132 -18Q141 -17 140 -12L69 -10L57 -1Q81 -5 92 3Q97 9 87 10L63 9L47 22L26 16L-14 13Z');
 f('#e6a49e','M37 16L57 -8L48 9Z M75 -17L80 -22L81 -18Z');
});
// Symmetric reading of a relaxed spread hand; the thumb remains on the near side.
paint('unfurl',380,3640,196,146,23,77,'near_hand',f=>{
 f('#c27b82','M-15 -18L22 -19Q41 -29 65 -29L131 -48Q148 -51 139 -42L94 -22L148 -26Q162 -25 153 -18L101 -7L140 -3Q154 -1 145 5L88 5L119 20Q126 29 113 27L67 16L43 21L-14 16Z');
 f('#f2b4ae','M-15 -16L31 -15L70 -24L145 -25Q157 -24 154 -20L84 -7L141 -2Q148 -1 145 3L71 2L118 21Q125 27 114 25L59 11L36 18L-14 14Z');
 f('#ffded2','M-14 -18L25 -19Q42 -27 65 -27L135 -47Q144 -48 139 -44L82 -19L68 -9L95 -5Q102 0 91 3L65 3L38 19L-14 14Z');
 f('#efa9a4','M29 -1L55 -18L70 -17L53 -12Z');
});
paint('decree',586,3640,196,146,24,77,'far_hand',f=>{
 f('#c37b86','M-18 -18L25 -18Q50 -31 79 -19L141 5Q156 12 145 15L112 8L132 17Q145 26 131 25L104 18L113 25Q117 31 106 30L70 16L79 30Q79 37 68 34L37 14L-17 19Z');
 f('#f5b5ae','M-17 -17L41 -16L97 -4L137 19Q143 25 131 23L77 6L112 25Q116 29 107 28L60 10L78 29Q80 37 71 33L36 13L-17 17Z');
 f('#ffded2','M-17 -18L32 -19Q54 -30 80 -17L144 6Q152 10 146 13L80 -3Q74 3 55 4L37 11L-17 15Z');
 f('#ffe9de','M36 -17L60 -21L104 -5L68 -14Z');
});
// Wide, two-layer formal sleeve. Neutral drafts hang vertically. Bend and
// gravity are evaluated separately from the painted axes at playback time.
paint('shoulder',8,3800,150,258,75,54,'near_upper',f=>{
 f('#d19895','M-36 10C-41 -48 34 -63 36 -7Q37 11 30 64L27 107L-34 105Z');
 f('#efb7ad','M-35 10C-39 -40 22 -57 33 -11L29 88L-30 91Z');
 f('#ffdbce','M-34 14C-36 -25 2 -55 25 -23Q39 -9 29 24L23 73H-23Z');
 f('#ffe5d6','M-33 12Q-28 -29 7 -31Q-21 -23 -33 12Z');
 f('#4b3e6b','M-32 68L33 67L39 154Q22 199 -39 165Z');
});
paint('mantle',170,3800,256,290,126,13,'near_upper',f=>{
 f('#392d56','M-41 58Q-8 65 36 54Q59 99 82 156Q87 182 92 198Q27 211 -54 254Q-81 257 -105 235Q-54 145 -41 58Z');
 f('#493b6d','M-39 62Q2 68 34 57Q69 114 91 194Q58 187 7 204Q-65 227 -106 236Q-64 137 -39 62Z');
 f('#584d89','M-38 72Q-17 82 14 74L41 190Q-19 200 -105 236Q-57 135 -38 72Z');
 f('#7169a3','M-38 75L-23 86Q-40 149 -91 217Q-70 163 -38 75Z M-7 92L17 191L-38 208Q-2 131 -7 92Z');
 f('#3f3363','M-40 131L-2 85L-20 123L-47 140Z M16 79L43 177L32 112Z M37 65Q68 133 79 186L48 149Z');
 f('#c39480','M-104 230Q19 162 91 190L93 201Q34 174 -107 239Z M-40 56Q-8 67 37 55L39 67Q-3 78 -42 67Z');
 f('#ffe6bd','M-103 230Q12 169 90 190L91 197Q25 175 -106 237Z M-40 57Q-2 67 36 56L37 62Q-4 72 -41 64Z');
 f('#fff4d8','M-74 218Q-19 187 30 185L-30 201Z M-22 62L17 62L-11 67Z');
 f('#ad806b','M-61 113Q-15 105 10 67Q13 91 -62 122Z M7 76L45 111L48 121Q18 104 7 76Z');
 f('#ffe7bb','M-61 111Q-22 102 11 67Q-4 99 -62 118Z M8 70L46 108L48 115Q16 94 8 70Z');
 f('#402f59','M-41 106L-36 113L-39 114Z M-24 96L-19 104L-20 106Z M27 95L32 91L33 93Z');
});
paint('silk',440,3800,264,286,145,35,'near_elbow',f=>{
 f('#9d84aa','M-46 2Q-24 -35 34 -16L78 142Q83 152 48 171Q77 220 39 229L-60 218Q-90 208 -112 166Z');
 f('#c3a8ca','M-47 0L34 -15L76 144Q60 164 22 171L55 211Q51 228 23 227L-66 215Q-97 197 -111 166Z');
 f('#a18eb4','M-70 196Q-12 176 52 214Q60 228 31 228Q-41 231 -70 196Z');
 f('#ecdaf0','M-44 -12L26 -17L46 73L77 145Q44 159 7 160L53 216Q-17 188 -77 203L-111 166Z');
 f('#cfb5da','M-53 8L-17 -19L-52 110L-23 129L-110 166Z M-71 158L10 142L45 208L-31 163Z M34 17L77 145L48 142L16 62Z');
 f('#fff2fc','M4 -11L24 -14L35 65L69 144Q29 135 -25 132Q-11 104 4 -11Z M-109 165L-22 133L8 151Z M-48 160L-18 150L48 211Q-18 186 -76 202Z');
 f('#e4cbe7','M15 51Q17 83 30 137L7 134Z M-24 159L-7 187L-59 200Z');
 f('#b096bd','M-31 134Q15 131 74 145Q38 142 -31 134Z');
});
paint('drop',712,3800,78,198,39,19,'near_upper',f=>{
 f('#513861','M-4 0H4V51H-4Z');
 f('#a27669','M-12 18L0 1L12 18L0 37Z M-9 45L10 45L15 59L-14 59Z');
 f('#ffdfa6','M-10 16L0 2L10 18L0 32Z M-9 45L10 45L12 52H-10Z');
 f('#aa80d8','M0 6L6 19L0 27L-6 19Z');
 f('#ab90b9','M-11 56H12Q11 102 25 150Q-3 141 -21 149Z');
 f('#e9cfec','M-10 54H10L18 144L-21 149Z');
 f('#fff4ff','M-6 54H7L11 136L-15 143Z');
 f('#e8d6f1','M-2 81L4 140L-6 141Z');
});
// Regular grids for the cloth. Coordinates are canonical art pixels, not joints.
function grid(name,cols,rows){
 const p=parts[name],u=p.uv,[x,y,X,, ,Y]=u;
 p.uv=[];p.tri=[];p.v=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  p.uv.push(x+i/cols*(X-x),y+j/rows*(Y-y));
  p.v.push(i/cols*(X-x),j/rows*(Y-y));
  const a=j*(cols+1)+i,b=a+cols+1;
  if(i<cols&&j<rows)p.tri.push(a,b,a+1,b,b+1,a+1);
 }
}
for(const part of ['mantle','silk','shoulder','drop'])grid(part,10,14);
// Extra underpaint for the spread collar, bare shoulder and oblique far cuff.
paint('collar',822,3670,232,300,172,67,'chest',f=>{
 f('#524475','M-105 11Q-58 -49 -18 -30L-2 60L-23 209Q-40 213 -53 176L-60 101L-98 40Z');
 f('#da9f9c','M-131 -9Q-109 -50 -17 -36L-26 -9L-66 46L-110 39Z');
 f('#ffdacf','M-130 -8Q-109 -48 -14 -33L-22 -15L-65 36Q-113 43 -130 14Z');
 f('#ffe4d3','M-103 -32Q-90 -36 -53 -33L-111 -23Z');
 f('#554474','M-107 41Q-74 39 -51 11L-61 73L-96 56Z');
 f('#ffdfa9','M-88 49L-58 19L-67 38Z');
});
paint('wrap',1060,3660,194,260,55,80,'far_elbow',f=>{
 f('#423661','M-41 1Q-27 -47 21 -38L118 -74L130 -15L49 95L69 168Q22 137 -2 76Z');
 f('#62538a','M-38 0Q-17 -39 18 -33L117 -70L81 5L48 93L66 159L-3 60Z');
 f('#73649c','M-29 -7Q-19 -28 32 -31L1 6Z M20 19L64 -28L40 76Z');
 f('#e4c3a1','M80 -59L92 -64Q31 42 43 74L34 65Q40 7 80 -59Z');
 f('#fff1cc','M81 -60L88 -63Q33 34 39 63L34 64Q40 3 81 -60Z');
});
grid('wrap',10,13);
paint('pinch',1260,3650,186,162,25,72,'far_hand',f=>{
 f('#c47e85','M-18 -13L34 -21Q48 -25 83 -6L132 27Q154 45 132 45L83 23Q86 41 104 54L110 66Q104 75 93 67L54 44L30 16L-19 20Z');
 f('#ffdccd','M-19 -15L40 -22Q69 -20 96 5L137 32Q151 44 133 42L78 15Q77 33 104 56L108 67L97 66L46 33L23 13L-19 18Z');
 f('#ecafa9','M37 2Q71 26 85 15L111 32L83 24L95 46Q55 37 37 2Z');
 f('#ffded3','M39 -3Q70 19 85 14L120 38Q118 47 108 44L72 28Z');
 f('#fff1d9','M33 -16Q45 -23 70 -12L51 -13Z');
});
// A finer eye mesh steers both irises without turning the crown or redrawing the face.
parts.focus=quad(714,918,299,300,-181,276,'head');
grid('focus',88,84);
// A single common skin edge at the shoulder, including the new extreme reach.
paint('bridge',1450,3650,230,308,160,80,'chest',f=>{
 f('#523f6f','M-85 20L-17 -12L-32 180Q-37 189 -47 172L-63 85Z');
 f('#e9acaa','M-103 -13Q-93 -45 -17 -34L-35 5L-69 55L-101 28Z');
 f('#ffdbce','M-103 -13Q-93 -45 -17 -34L-39 6L-70 43L-101 23Z');
 f('#ffead7','M-83 -31L-53 -34L-75 -28Z');
});
paint('joint',1690,3650,150,258,75,54,'near_upper',f=>{
 f('#e7b2ac','M-36 10C-41 -48 34 -63 36 -7Q37 11 30 64L27 107L-34 105Z');
 f('#ffdbce','M-34 12C-39 -44 34 -61 35 -7Q37 11 28 68L-31 77Z');
 f('#ffe9d8','M-33 12Q-28 -29 7 -31Q-21 -23 -33 12Z');
 f('#55476f','M-32 68L33 67L39 154Q22 199 -39 165Z');
});
grid('joint',10,14);
// R8. Duplicate only the regions that need occlusion paint. Keep the original
// regions addressable by earlier shots, including the exact idle silhouette.
const sourceArt=await loadImage(path+'.png');
function patch(src,dst,x,y,fn){
 const p=parts[src], u=p.uv.filter((_,i)=>!(i%2)),v=p.uv.filter((_,i)=>i%2);
 const l=Math.min(...u),t=Math.min(...v),w=Math.max(...u)-l,h=Math.max(...v)-t;
 for(const [key,other] of Object.entries(parts)){
  const a=other.uv.filter((_,i)=>!(i%2)),b=other.uv.filter((_,i)=>i%2);
  assert(Math.max(...a)+1<x||Math.max(...b)+1<y||Math.min(...a)>x+w+1||Math.min(...b)>y+h+1,key);
 }
 // The bilinear filter can reach the first pixel OUTSIDE the rectangle.
 // The bounds check above also guarantees an unused gutter on all sides.
 g.clearRect(x-1,y-1,w+2,h+2);
 g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
 g.drawImage(sourceArt,l,t,w,h,0,0,w,h);
 fn((c,d)=>{g.fillStyle=c;g.fill(new Path2D(d))},d=>{
  g.save();g.globalCompositeOperation='destination-out';g.fill(new Path2D(d));g.restore();
 });
 g.restore();
 parts[dst]={...p,uv:p.uv.map((q,i)=>q+(i%2?y-t:x-l))};
}
patch('hair_open','fall',1292,1166,(f,cut)=>{
 // Clean the old arm-shaped matte, then continue the curved strands underneath.
 cut('M496 23H594V169L484 126Z');
 f('#b6a1c6','M470 40Q439 220 352 357Q312 429 228 492C332 372 346 278 359 205C372 149 444 139 470 40Z');
 f('#9b87b4','M468 73Q437 223 339 342Q369 275 381 202C399 163 446 143 468 73Z');
 f('#aa98c2','M462 96C448 188 393 273 359 307Q375 262 387 207Z');
 f('#c5aed4','M467 76C453 211 422 326 269 456C389 331 426 245 467 76Z');
 f('#e4d1f0','M467 76Q439 210 387 273C423 213 438 154 467 76Z');
 f('#b29fc4','M411 152C382 239 355 317 269 396C337 311 358 237 366 194Q380 166 411 152Z');
 f('#c8b5d8','M402 163C369 257 346 297 300 356Q354 275 365 210Q374 184 402 163Z');
 f('#a790b9','M256 445Q265 418 304 358Q288 411 260 445Z');
 f('#baa2c9','M249 456Q291 407 332 333Q306 406 223 491Z');
 f('#b49dc4','M343 177Q443 129 456 65Q401 177 331 192Z');
 f('#e4d5f0','M331 175Q402 159 445 88Q416 161 325 188Z');
 f('#c9b6d9','M342 183Q394 163 414 142Q385 177 342 186Z');
});
patch('bodice_open','lapel',1746,2,(f,cut)=>{
 cut('M36 55H77V93Q70 108 58 124H36Z');
 f('#ffdbce','M58 126Q62 111 79 110L92 113L85 150L63 174Z');
 f('#f1b8ad','M58 125Q65 109 81 109L93 114L92 118Q71 111 58 125Z');
 f('#5c4f82','M63 111Q71 95 80 86L97 94L96 110Q76 106 63 111Z');
 f('#e2b695','M64 110Q73 106 95 109L94 114Q76 109 62 114Z');
 f('#fff1c9','M65 110Q73 107 95 110L95 112Q80 108 64 112Z');
});
patch('far_cuff','cuff',1746,465,(f,cut)=>{
 cut('M82 23L89 0H126V39L117 58L91 64Z');
 f('#ae90b7','M72 50Q82 1 93 5Q111 8 119 56L121 83L91 75Z');
 f('#93739b','M78 43Q88 10 94 11L105 30L88 50Z');
 f('#ffeefb','M50 50L87 10Q99 1 101 18Q96 8 91 20L86 59Z');
 f('#e4cde9','M86 59Q86 20 91 19Q95 12 101 18Q90 1 84 21L78 47Z');
});
patch('head','intent',930,1221,(f,cut)=>cut('M269 251H298V299H269Z'));
parts.intent=quad(930,1221,299,300,-181,276,'head');
grid('intent',92,88);
paint('yoke',930,1523,200,306,142,75,'chest',f=>{
 f('#523f6f','M-87 4L-23 -21L-32 159Q-36 176 -39 148L-49 74Z');
 f('#e7abaa','M-109 2Q-102 -41 -41 -50L-26 8L-71 58L-101 23Z');
 f('#ffdbce','M-108 2Q-102 -40 -41 -49L-33 7L-71 44L-101 20Z');
 f('#f7bfaf','M-58 27L-47 84L-72 49Z');
 f('#ffebd8','M-93 -26Q-76 -40 -47 -46L-64 -40Z');
});
// The measuring fingers stay together. Use a single bent finger in the
// thinking pose so that a V-sign never appears beside the face.
paint('think',1142,661,190,144,26,72,'near_hand',f=>{
 f('#c78383','M-20 -16L28 -18Q49 -31 84 -24L127 -30Q143 -30 138 -21L86 -6L94 2L88 16Q89 28 76 31L54 35Q42 37 25 20L-19 17Z');
 f('#efb0aa','M-19 -15L27 -14L79 -13L92 2L85 17Q82 28 71 30L51 33L31 19L-17 15Z');
 f('#ffded1','M-19 -16L25 -17Q41 -30 78 -22L127 -29Q137 -30 138 -24L82 -9L59 -6L82 1Q92 10 79 12L49 8Q36 20 29 18L-18 15Z');
 f('#ffd7cb','M46 15L60 10L81 14Q87 22 74 22L60 19L51 24Z M55 26L65 22L78 25Q70 32 57 30Z');
 f('#df989a','M35 18Q41 5 62 -7Q51 6 35 18Z M70 -14L80 -21L86 -20Z');
 f('#fff1db','M113 -24L130 -27L133 -25L119 -22Z');
});
paint('seal',1334,661,190,144,26,72,'far_hand',f=>{
 f('#c17881','M-20 -14L22 -20Q34 -32 64 -21L139 3Q154 7 148 14L124 12Q143 18 139 24L82 17Q86 30 70 32Q59 44 43 33L21 13L-18 17Z');
 f('#edada8','M-19 -14L33 -18L76 1L133 17Q140 19 138 23L75 13L69 27Q60 40 47 32L20 11L-17 15Z');
 f('#ffddd1','M-19 -15L20 -18Q34 -29 61 -20L140 5Q150 7 148 12L76 1L61 2L77 13Q78 23 67 21L37 6L22 12L-19 15Z');
 f('#ffcdbf','M41 15Q62 30 70 23L69 28L52 31Z');
 f('#ffefdc','M21 -18Q40 -31 76 -13L45 -19Z M124 3L144 7L142 9Z');
 f('#df9998','M42 9L51 16L65 23Z M86 6L105 10L99 10Z');
});
// R10. The tail base used to be cut away behind the skirt. Continue the
// existing plates towards the root, leaving the edges of all four fins intact.
patch('tail','plates',392,1585,(f,cut)=>{
 cut('M282 0H313V49L272 11Z');
 f('#ac90b9','M278 7Q230 45 186 115L134 220L181 249L293 163L311 92Z');
 f('#d9c2e5','M279 11L189 115L160 180L238 197L299 137L308 84Z');
 f('#edd7f2','M272 23L182 118L160 169L206 189L275 115Z');
 f('#c8afd5','M278 50L266 118L199 188L238 197L299 137L308 84Z');
 f('#ac8ebc','M186 110L263 118L294 91L264 122L181 114Z M166 182L241 193L236 199Z');
});
// Far silk drapes down from the folded forearm instead of turning inside out.
paint('fold',1133,1822,282,250,84,78,'far_elbow',f=>{
 f('#423356','M-34 15Q-41 -40 23 -43L136 -30L172 24L60 106L-22 141Z');
 f('#776594','M-30 1Q-34 -37 23 -41L108 -34L58 92L-18 137Z');
 f('#c8abd1','M-16 -14Q52 -56 148 -26L157 28L72 57L51 97L-10 131L14 40Z');
 f('#e7cfeb','M-15 -14Q49 -54 140 -24L157 22L64 47L6 113L17 37Z');
 f('#fff1f9','M3 -17Q39 -52 140 -24L149 -2L84 28L43 75L56 24L30 3Z M51 -6L111 2L77 15Z');
 f('#bf9fc5','M50 77L92 31L75 67L24 104Z M-2 -20L41 -9L27 4L47 41L21 23Z');
 f('#e4bc8f','M-26 -26Q-2 -42 18 -39Q39 -14 9 49L-15 134L-23 142L-1 34Q9 -27 -26 -26Z');
 f('#fff1cc','M-25 -26Q-7 -39 19 -38C41 -10 -4 71 -20 136L-7 66Q23 -28 -25 -26Z');
});
grid('fold',16,14);
paint('resting',1527,661,190,144,27,72,'near_hand',f=>{
 f('#bf8687','M-14 -16L23 -17Q36 -11 54 -22L88 -44Q102 -48 97 -40L81 -27L138 -31Q149 -31 144 -24L120 -17L151 -19Q161 -17 152 -12L124 -6L138 -6Q153 -4 145 2L109 5L125 9Q135 15 125 17L66 17L35 15L-13 18Z');
 f('#f3b2ad','M-16 -13L64 -18L151 -18Q163 -16 145 -11L97 -4L141 -5Q152 -2 145 0L93 4L124 10Q132 14 126 16L57 14L32 11L-14 16Z');
 f('#ffded0','M-14 -16L21 -17Q39 -12 62 -26L90 -44Q100 -45 96 -39L78 -24L133 -30Q148 -31 144 -25L88 -16L141 -17L81 -7Q52 10 31 11L-13 15Z');
 f('#f1b5ae','M37 -6L61 -22L77 -26L62 -15Z');
});
// Sample Spine itself so curved timelines and partial weights survive the conversion.
function sample(track){
 const json={...source,animations:{idle:track}};
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(atlas))).readSkeletonData(json);
 const sk=new S.Skeleton(data),idle=data.findAnimation('idle'),frames=[];
 for(let i=0;i<24*30;i++){
  sk.setToSetupPose();idle.apply(sk,-1,i/30,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
  const lid=sk.findSlot('lids').getAttachment()?.name;
  frames.push([...sk.bones.flatMap(b=>[b.x,b.y,b.rotation].map(x=>+x.toFixed(4))),lid==='closed'?2:lid==='half'?1:0]);
 }
 return frames;
}
// Sample the same local channels that track 2 overrides on hit. Index lists
// exclude channels that should keep following the live idle loop.
const channels=[],recoil=[];
const hurt=live.animations.hurt;
for(const [name,curves] of Object.entries(hurt.bones)){
 const i=setup.findIndex(b=>b.name===name);assert(i>=0);
 for(const [curve,field,base,off] of [['rotate','value','rotation',2],['translate','x','x',0],['translate','y','y',1]]){
  if(!curves[curve])continue;
  assert(curves[curve].every(p=>!p.curve));
  channels.push(3*i+off);recoil.push({keys:curves[curve],v:field,rest:setup[i][base]||0});
 }
}
const hurtFrames=Array.from({length:55},(_,i)=>{
 const sec=i/120;
 const row=recoil.map(({keys,v,rest})=>{
  const a=keys.findLast(p=>p.time<=sec),b=keys.find(p=>p.time>sec);
  return rest+(b?a[v]+(b[v]-a[v])*(sec-a.time)/(b.time-a.time):a[v]);
 });
 const eye=hurt.slots.lids.attachment.findLast(p=>p.time<=sec)?.name;
 return [...row,eye==='closed'?2:eye==='half'?1:0];
});
const rig={names:setup.map(b=>b.name),parents:setup.map(b=>setup.findIndex(p=>p.name===b.parent)),parts,channels,hurtFrames,
 native:sample(live.animations.idle_loop),study:sample(source.animations.idle_loop)};
fs.writeFileSync(out+'rig.json',JSON.stringify(rig));
const rgba=g.getImageData(0,0,2048,4096).data;
const checkPixel=(x,y,key)=>assert(rgba[4*(y*2048+x)+3]===0,`${key} samples another tile at ${x}, ${y}`);
for(const [key,part] of Object.entries(parts)){
 const ux=part.uv.filter((_,i)=>i%2===0),vy=part.uv.filter((_,i)=>i%2===1);
 const l=Math.floor(Math.min(...ux))-1,r=Math.ceil(Math.max(...ux)),t=Math.floor(Math.min(...vy))-1,b=Math.ceil(Math.max(...vy));
 assert(l>=0&&r<2048&&t>=0&&b<4096,key);
 for(let i=l;i<=r;i++){checkPixel(i,t,key);checkPixel(i,b,key)}
 for(let i=t+1;i<b;i++){checkPixel(l,i,key);checkPixel(r,i,key)}
}
fs.writeFileSync(out+'atlas.rgba',rgba);
console.log('Exported',Object.keys(parts).length,'parts,',setup.length,'bones, 2 × 24 seconds');
