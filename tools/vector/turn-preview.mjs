import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {loadImage,createCanvas,GlobalFonts}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base=fileURLToPath(new URL('../../assets/character/battle/',import.meta.url)),dst=base+'v010/';
fs.mkdirSync(dst+'preview',{recursive:true});
if(fs.existsSync('C:/Windows/Fonts/msyh.ttc'))GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
function draw(w,h){const c=createCanvas(w,h),x=c.getContext('2d');x.imageSmoothingQuality='high';return [c,x]}
function save(c,p){fs.writeFileSync(dst+p,c.toBuffer('image/png'))}
const [old,art,ref]=await Promise.all(['v008/source/idle.svg','v010/source/idle.svg','v006/source/idle.png'].map(p=>loadImage(base+p)));
const [master,m]=draw(1024,1536);m.drawImage(art,0,0);save(master,'source/idle.png');
const [before,b]=draw(1024,1536);b.drawImage(old,0,0);
if(!Buffer.from(m.getImageData(0,370,1024,1166).data).equals(Buffer.from(b.getImageData(0,370,1024,1166).data)))throw Error('Body changed');
function board(name,labels,w,h,paint){
 const [c,x]=draw(w*labels.length,h+60);x.fillStyle='#464b58';x.fillRect(0,0,c.width,c.height);
 x.fillStyle='#282c36';x.fillRect(0,0,c.width,60);x.fillStyle='#fff6ed';x.font='21px Ya';x.textAlign='center';
 labels.forEach((label,i)=>{x.fillText(label,w*(i+.5),38);paint(x,i,i*w,60)});
 save(c,'preview/'+name+'.png')
}
board('heads',['v006   刘海参考','v008   原朝向','v010   三分之四朝右'],420,504,(x,i,u,v)=>x.drawImage([ref,old,art][i],414,0,350,420,u,v,420,504));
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

function scale(img,w,h){let last=img;while(last.height>2*h){const [c,x]=draw(Math.round(last.width/2),Math.round(last.height/2));x.drawImage(last,0,0,c.width,c.height);last=c}const [c,x]=draw(w,h);x.drawImage(last,0,0,w,h);return c}
const scenes=[old,art].map(img=>{const [c,x]=draw(1920,1080);x.drawImage(back,0,0);x.drawImage(scale(img,202,303),389,423);return c});
scenes.push(clean);save(scenes[1],'preview/battle.png');save(scale(scenes[1],1280,720),'preview/battle-720.png');
for(const h of [300,200]){
 const w=432*h/300,height=453*h/300;
 const crops=scenes.map(s=>{const [c,x]=draw(432,453);x.drawImage(s,280,365,432,453,0,0,432,453);return scale(c,w,height)});
 board('compare-'+h,['v008   原朝向','v010   新朝向','Claude   实机截图'],w,height,(x,i,u,v)=>x.drawImage(crops[i],u,v))
}
