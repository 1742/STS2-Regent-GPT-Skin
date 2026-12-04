import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {loadImage,createCanvas,GlobalFonts}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base=fileURLToPath(new URL('../../assets/character/battle/',import.meta.url)),dst=base+'v008/';
fs.mkdirSync(dst+'preview',{recursive:true});
const svg=fs.readFileSync(dst+'source/idle.svg','utf8');
const original=await loadImage(base+'v007/source/idle.png');
const vector=await loadImage(Buffer.from(svg));
function draw(w,h){const c=createCanvas(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';return [c,x]}
function save(c,p){fs.writeFileSync(dst+p,c.toBuffer('image/png'))}
function pixels(img,exportPng){const [c,x]=draw(1024,1536);x.drawImage(img,0,0);if(exportPng)save(c,'source/idle.png');return x.getImageData(0,0,1024,1536).data}
const a=pixels(original),b=pixels(vector,true);
let both=0,either=0;
for(let i=3;i<a.length;i+=4){both+=a[i]>=128&&b[i]>=128;either+=a[i]>=128||b[i]>=128}
console.log({both,either,iou:both/either});
if(fs.existsSync('C:/Windows/Fonts/msyh.ttc'))GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
function compare(name,w,h,paint){
 const [c,x]=draw(w*2,h+68);x.fillStyle='#464b58';x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#282c36';x.fillRect(0,0,c.width,68);x.fillStyle='#fff6ed';x.font='25px Ya';x.textAlign='center';
 for(const [i,img] of [original,vector].entries()){x.fillText(i?'v008   分层 SVG':'v007   原图',w*(i+.5),44);paint(x,img,i*w,68)}
 save(c,'preview/'+name+'.png')
}
compare('compare',1060,1568,(x,m,u,v)=>x.drawImage(m,u+18,v+16));
compare('details',710,820,(x,m,u,v)=>x.drawImage(m,405,120,426,492,u,v,710,820));
const clean=await loadImage(fileURLToPath(new URL('../../references/claude-exhibition/局内-2分31秒.png',import.meta.url)));
const [back,t]=draw(1920,1080);t.drawImage(clean,0,0);
// Match the feathered background repair in the local battle viewer.
const patch=t.getImageData(350,370,245,374),src=t.getImageData(555,370,245,374);
for(let y=0;y<374;y++)for(let u=0;u<245;u++){
 const k=4*(y*245+u),v=Math.min(1,u/43,(244-u)/43,y/49,(373-y)/15),w=v*v*(3-2*v);
 for(let j=0;j<3;j++)patch.data[k+j]=Math.round(patch.data[k+j]*(1-w)+src.data[k+j]*w);
}
t.putImageData(patch,350,370);
t.save();t.translate(500,723);t.scale(83,12);let g=t.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#05071288');g.addColorStop(1,'#05071200');t.fillStyle=g;t.fillRect(-1,-1,2,2);t.restore();
compare('battle',432,454,(x,m,u,v)=>{x.drawImage(back,280,365,432,454,u,v,432,454);
 // Downsample in stages so both columns get the same antialiasing.
 let [c,z]=draw(512,768);z.drawImage(m,0,0,512,768);let [s,k]=draw(256,384);k.drawImage(c,0,0,256,384);x.drawImage(s,u+109,v+58,202,303)});
