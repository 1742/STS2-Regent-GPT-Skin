import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack,mesh} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const old='assets/character/rig/v004/',d='assets/character/rig/v005/',base='export/regent-study';
for(const dir of ['parts','export','preview'])fs.mkdirSync(d+dir,{recursive:true});
const r=JSON.parse(fs.readFileSync(old+base+'.json')),skin=r.skins[0].attachments,idle=r.animations.idle_loop;
const art=await loadImage('assets/character/battle/v003/source/idle.png'),blink=await loadImage(d+'source/blink.png');
const parts=[],save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png'));
function part(name,c){save('parts/'+name,c);parts.push({name,c,w:c.width,h:c.height})}
// All coordinates are in the approved 1024 x 1536 plate. Keep the original
// rest pivots, but discard unused action controls and their reset timelines.
const keep=new Set(['root','hip','spine','idle_chest','chest','neck','idle_head','head']);
for(const b of r.bones)if(/^(idle_)?(hair|tail|skirt)/.test(b.name))keep.add(b.name);
r.bones=r.bones.filter(b=>keep.has(b.name));
for(const n of Object.keys(idle.bones))if(!keep.has(n))delete idle.bones[n];
r.slots=[];
for(const n of Object.keys(skin))delete skin[n];
const B={};
for(const b of r.bones){
 const [,x,y]=B[b.parent]||[null,560,1528];
 B[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)];
}
const ramp=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
function blend(a,b,t){
 const out={};
 for(const [n,w] of Object.entries(a))out[n]=w*(1-t);
 for(const [n,w] of Object.entries(b))out[n]=(out[n]||0)+w*t;
 return out;
}
function chain(prefix,y){
 const names=r.bones.map(b=>b.name).filter(n=>n.startsWith(prefix));
 let k=0;while(k<names.length-2&&y>B[names[k+1]][2])k++;
 const a=names[k],b=names[k+1];
 return blend({[a]:1},{[b]:1},ramp(y,B[a][2],B[b][2]));
}
function torso(y){
 return blend(blend({head:1},{chest:1},ramp(y,346,399)),{hip:1},ramp(y,523,578));
}
function panel(name,bone,[x,y,w,h],outline,weights){
 const c=C(w,h),g=c.getContext('2d');g.translate(-x,-y);
 g.clip(new Path2D(outline));g.drawImage(art,0,0);part(name,c);
 const a=mesh({name,x,y,w,h,spacing:32,weights},B);
 skin[name]={[name]:a};r.slots.push({name,bone,attachment:name});
}
// Overlap the silhouettes on the inside of each seam. Pin the shared edges
// to the torso while the outer locks, hem and tail follow separate chains.
panel('tail','tail1',[35,862,406,540],
 'M35 919L277 903L284 891L365 886L441 850L356 1015L371 1058L181 1180L160 1290L247 1390H35Z',
 (x,y)=>blend({hip:1},chain('tail',y+(300-x)*.18),ramp(x,365,215)*ramp(y,920,1030)));
panel('hair_back','hair1',[12,190,562,710],
 'M12 190H525L574 567L522 655L470 743L414 862L383 899L287 884L12 898Z',
 (x,y)=>blend(torso(y),chain('hair',y+Math.max(0,410-x)*.15),ramp(x,Math.min(427,565-y*.22),165)*ramp(y,325,550)*(1-ramp(y,820,885)*ramp(x,225,290))));
panel('dress','hip',[230,575,710,961],
 'M555 575H940V1536H230V1052L326 1034L467 729L496 659L511 657Z',
 (x,y)=>{
  const left=blend(chain('skirtL',y),chain('skirtM',y),ramp(x,340,520));
  const cloth=blend(left,chain('skirtR',y),ramp(x,580,750));
  const boot=ramp(y,1080,1270)*ramp(x,375,442)*ramp(x,774,676);
  const leg=ramp(y,765,910)*ramp(x,512,604)*ramp(x,792,686);
  return blend({hip:1},cloth,ramp(y,670,980)*(1-Math.max(boot,leg)));
 });
panel('profile','head',[390,0,405,589],
 'M390 0H795V581H546L532 565L490 525L462 390L390 344Z',
 (_,y)=>torso(y));
r.slots.push({name:'blink',bone:'head'});skin.blink={};
// Open eyes are the original pixels. Only the visible lid needs a replacement.
// Clip the reference to the eye socket, leaving the brow, bangs and nose intact.
for(const [name,top] of [['half',90],['shut',431]]){
 const c=C(256,160),ctx=c.getContext('2d');
 ctx.scale(4,4);ctx.translate(-598,-249);
 ctx.clip(new Path2D('M599 250L618 251L636 253L654 260L661 268L655 284L629 285L605 271Z'));
 ctx.drawImage(blink,208*blink.width/500,top*blink.height/660,164*blink.width/500,83*blink.height/660,599,251,62,36);
 part(name,c);skin.blink[name]={type:'region',x:630-B.head[1],y:B.head[2]-269,width:64,height:40};
}
idle.slots={blink:{attachment:idle.slots.eye_near.attachment.map(({time,name})=>({time,name:name==='eye_near'?null:name.slice(9)}))}};
r.animations={idle_loop:idle};
pack(parts,C,save,d);
for(const ext of ['json','spine-json'])fs.writeFileSync(d+base+'.'+ext,JSON.stringify(r));
fs.writeFileSync(d+'preview/rig.js','window.rigData='+JSON.stringify({atlas:fs.readFileSync(d+base+'.atlas','utf8'),json:r,png:fs.readFileSync(d+base+'.png').toString('base64')})+';');
