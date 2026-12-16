// node tools/game/execution.mjs --hd
// Two matte passes recover the live battlefield coverage and enemy UVs
// underneath the actual wipe, negative drawing, travelling star and debris.
import fs from 'node:fs';
import {createCanvas} from '../execution/astra/impact/graphics.mjs';
import {C,W,H,P,usePlates,ff} from '../execution/astra/eclipse/cine.mjs';
import {execFileSync} from 'node:child_process';
import {arrival} from '../execution/astra/eclipse/arrival.mjs';
import {live} from '../execution/astra/eclipse/prologue.mjs';
import {prepare} from '../execution/astra/impact/v012.mjs';
import {useBattlefield} from '../execution/astra/fl2va-v006.mjs';
import {useTargetPlate} from '../execution/astra/impact/beetle.mjs';

if(P!==1920)throw Error('Pass --hd');
const out='.godot/game-build/execution-media';
const src='assets/execution/astra/v015',film=src+'/impact/direct/astra.mp4';
fs.mkdirSync(out,{recursive:true});
const id=n=>String(n).padStart(3,'0');
const c=C(W,H),g=c.getContext('2d');
const mask=createCanvas(960,540),mg=mask.getContext('2d');
const blank=createCanvas(W,H),bg=blank.getContext('2d');
const uv=createCanvas(256,256),ug=uv.getContext('2d'),im=ug.createImageData(256,256);
for(let i=0;i<65536;i++)im.data.set([i%256,i>>8,255,255],4*i);
ug.putImageData(im,0,0);
function compose(n,draw){
 const enter=n<27;
 const plate=pass=>{
  if(enter){
   bg.fillStyle=pass===2?'white':'black';bg.fillRect(0,0,W,H);
   useBattlefield(blank);
  }else{
   const marker=ctx=>{
    if(pass===1){ctx.fillStyle='black';ctx.fillRect(-5,-54,110,110)}
    if(pass===2)ctx.drawImage(uv,-5,-54,110,110)
   };
   marker.coordinates=pass!==0;
   useTargetPlate(marker);
  }
  g.save();g.clearRect(0,0,W,H);draw();g.restore();
  if(pass===0)fs.writeFileSync(out+'/'+id(n)+'.jpg',c.toBuffer('image/jpeg',94));
  mg.clearRect(0,0,960,540);mg.drawImage(c,0,0,960,540);
  return mg.getImageData(0,0,960,540);
 };
 const clean=plate(0),lo=enter?clean:plate(1),hi=plate(2);
 let count=0;
 for(let i=0;i<hi.data.length;i+=4){
  const a=hi.data[i+2]-lo.data[i+2];
  if(a>12)count++;
  hi.data[i]=a>12&&!enter?255*(hi.data[i]-lo.data[i])/a:0;
  hi.data[i+1]=a>12&&!enter?255*(hi.data[i+1]-lo.data[i+1])/a:0;
  hi.data[i+2]=a>12?a:0;
  hi.data[i+3]=255;
 }
 mg.putImageData(hi,0,0);
 fs.writeFileSync(out+'/'+id(n)+'.png',mask.toBuffer('image/png'));
 console.log(n,count);
}
if(!process.argv.includes('--pack')){
 execFileSync(ff,['-v','error','-y','-i',film,'-frames:v','208','-q:v','3','-pix_fmt','yuvj444p','-start_number','0',out+'/%03d.jpg']);
 usePlates(live.plates);
 const intro=arrival(live.entry);
 for(let n=0;n<27;n++)compose(n,()=>intro.draw(g,n));
 useBattlefield(null);
 const impact=await prepare('return');
 for(let n=159;n<189;n++)compose(n,()=>impact(g,n-159));
 useTargetPlate(null);
}
// One indexed stream, no runtime file enumeration or dozens of imports.
const chunks=[];
for(let n=0;n<208;n++){
 chunks.push(fs.readFileSync(out+'/'+id(n)+'.jpg'));
 if(n<27||(n>=159&&n<189))chunks.push(fs.readFileSync(out+'/'+id(n)+'.png'));
}
for(let i=0;i<86;i++)chunks.push(fs.readFileSync(src+'/settlement/frames/'+String(i).padStart(2,'0')+'.jpg'));
for(const name of ['frame','foil'])chunks.push(fs.readFileSync(src+'/settlement/'+name+'.png'));
const sizes=Buffer.alloc(4*chunks.length);
if(chunks.length!==353)throw Error('Execution stream index changed');
chunks.forEach((b,i)=>sizes.writeUInt32LE(b.length,i*4));
fs.writeFileSync(out+'/astra.bin',Buffer.concat([sizes,...chunks]));
console.log(chunks.length,fs.statSync(out+'/astra.bin').size);
