import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=process.argv[2],src='assets/vfx/dragon-breath/v001/',scale=.75;
const c=createCanvas(1200,864),g=c.getContext('2d'),rows=[];
const draw=req('../vfx/dragon-breath-v001.js')(g,null,null,await loadImage(src+'dragon.png'),await loadImage(src+'fire.png'),createCanvas,
 (ctx,img)=>req('../vfx/dragon-breath-v002.js')(ctx,img,true),1.95,ctx=>req('../vfx/dragon-breath-v006.js')(ctx,true));
// Only transparent battle layers. Leave the live caster, scene lighting and HUD to the game.
for(const far of [false,true])for(const layer of ['field','flash','caster']){
 if(far&&layer==='caster')continue;
 for(let i=0;i<=72;i++){
  const t=i*20;
  if(layer==='flash'&&(t<530||t>710)||layer==='caster'&&(t>1120||t>410&&t<730))continue;
  g.resetTransform();g.clearRect(0,0,c.width,c.height);
  g.scale(scale,scale);g.translate(64,432);
  // The left edge of the neck is extended to the viewport by the runtime.
  g.save();g.beginPath();g.rect(0,-432,1536,1152);g.clip();draw(t,far,layer);g.restore();
  const rgba=c.data();let l=c.width,r=-1,top=c.height,b=-1;
  for(let y=0,k=3;y<c.height;y++)for(let x=0;x<c.width;x++,k+=4){
   if(rgba[k]<2)continue;
   l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);b=y
  }
  if(r<0)continue;
  const w=(r-l+8)&~3,h=(b-top+8)&~3,id=i+({field:0,flash:100,caster:200})[layer],name='breath'+(+far)+'_'+id+'.sheet';
  const tile=createCanvas(w,h);tile.getContext('2d').drawImage(c,2-l,2-top);
  fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
  rows.push([+far,id,name,(l-2)/scale-64,(top-2)/scale-432,1/scale,0,w,h].join('\t'));
 }
}
fs.writeFileSync(dir+'/breath.tsv',rows.join('\n')+'\n');
console.log('Breath layers',rows.length)
