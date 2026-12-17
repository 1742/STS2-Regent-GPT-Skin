import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {mesh} from '../rig/mesh.mjs';
const root=path.resolve(process.argv[2]||'.'),project=process.argv[3]||root+'/.godot/game-build/modern';
const flat=process.argv.includes('--v003');
const version=flat?'astra/rest-site/v003':process.argv.includes('--v002')?'astra/rest-site/v002':'lord/rest-site/v001';
const out=project+'/gpt_regent/rest/';
fs.mkdirSync(out,{recursive:true});
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
const src=await loadImage(root+'/assets/character/'+version+'/source/rest.png');
const W=flat?1111:src.width,H=flat?1416:src.height,S=W/600;
const sheet=createCanvas(2*W+48,H+184),ctx=sheet.getContext('2d');
// Fit the new portrait to the original seat, hand and ground anchors.
if(flat)ctx.drawImage(src,14,14,1050,1400);
else ctx.drawImage(src,8,8);
const base=ctx.getImageData(8,8,W,H),light=ctx.createImageData(W,H);
if(flat){
 // Only the continuous seated silhouette belongs on the breathing mesh.
 const seen=new Uint8Array(W*H),queue=new Int32Array(W*H);
 let n=0;
 function add(i){
  if(!seen[i]&&base.data[i*4+3]>10){seen[i]=1;queue[n++]=i;}
 }
 add(600*W+550);
 for(let j=0;j<n;j++){
  const i=queue[j];
  add(i-W);add(i+W);
  if(i%W)add(i-1);
  if(i%W<W-1)add(i+1);
 }
 if(n<W*H*.3)throw Error('Rest silhouette is disconnected');
 for(let i=0;i<seen.length;i++)if(!seen[i])base.data[4*i+3]=0;
}
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
for(let i=0;i<base.data.length;i+=4){
 const x=i/4%W/S,y=Math.floor(i/4/W)/S;
 const [r,g,b,a]=base.data.subarray(i,i+4);
 // Neutralize painted amber spill. Keep the underlying skin and silk values.
 const facing=smooth((x-230)/230),warm=smooth((r-b-10)/63);
 const mask=facing*(.17+.83*warm)*(.55+.45*Math.exp(-((y-375)**2)/62000));
 const strength=flat?0:warm*facing*smooth((r-228)/26)*smooth((g-152)/64);
 base.data[i]=r*(1-.17*strength);base.data[i+1]=g*(1-.065*strength);
 base.data[i+2]=b+(r-b)*.46*strength;
 light.data.set([255,255,255,Math.round(a*mask*.24)],i);
}
ctx.putImageData(base,8,8);ctx.putImageData(light,W+32,8);
ctx.save();ctx.translate(8,H+32);ctx.scale(3,3);
const fill=(d,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))};
// Closed lids follow the cheek contours, leaving the bangs and brows exposed.
if(flat){
 fill('M7 11Q34 16 44 30L43 38Q19 43 7 11Z','#ffdbcb');
 fill('M48 35Q57 28 67 33L61 43Q51 46 48 35Z','#f6cdbd');
 fill('M10 21Q24 33 42 33Q26 38 10 21Z','#38273f');
 fill('M50 40Q57 41 64 36Q60 43 50 40Z','#38273f');
}else if(version.startsWith('astra/')){
 fill('M15 13 Q31 19 48 28 L48 32 Q39 39 30 33 Q20 27 15 13Z','#f7cebb');
 fill('M56 34 Q64 32 72 37 L69 41 Q62 46 56 43Z','#e9baa9');
 fill('M16 21 Q30 32 46 32 Q32 36 21 27Z','#422b41');
 fill('M57 40 Q64 41 71 36 Q67 42 58 42Z','#422b41');
}else{
fill('M13 12 Q26 17 47 25 L49 32 Q37 39 22 30 Z','#f8cfc2');
fill('M55 38 Q60 31 67 34 L62 44 L56 43 Z','#f4cbbb');
fill('M14 23 L21 25 L19 23 Q30 32 45 31 Q32 35 22 29 Z','#38263e');
fill('M56 40 Q62 40 69 36 L66 40 Q61 42 56 40','#38263e');
}
ctx.restore();
ctx.fillStyle='rgba(14,9,20,.34)';ctx.beginPath();ctx.ellipse(580,H+80,240,24,0,0,Math.PI*2);ctx.fill();
fs.writeFileSync(out+'rest.png',sheet.toBuffer('image/png'));
fs.writeFileSync(out+'rest.atlas',`rest.png
size:${sheet.width},${sheet.height}
filter:Linear,Linear
pma:false
body
bounds:8,8,${W},${H}
highlight
bounds:${W+32},8,${W},${H}
blink
bounds:8,${H+32},225,135
ground
bounds:330,${H+48},500,64
`);
const B=Object.fromEntries(['root','breath','hair','tips','hands'].map(n=>[n,[null,258,730]]));
function weights(x,y){
 const hair=smooth((238-x)/95)*smooth((y-175)/130)*(1-smooth((y-477)/118));
 const tips=smooth((y-310)/210);
 const hands=smooth((x-339)/82)*smooth((y-275)/45)*(1-smooth((y-390)/46));
 const breath=(1-smooth((y-260)/185))*(1-hair)*(1-hands);
 return {root:(1-hair)*(1-hands)-breath,breath,hair:hair*(1-tips),tips:hair*tips,hands:(1-hair)*hands};
}
const surface=mesh({x:0,y:0,w:600,h:H/S,spacing:22,weights},B);
const attachments={body:{body:surface},blink:{blink:{x:337.5-258,y:730-182.5,width:75,height:45}},highlight:{highlight:surface}};
attachments.ground={ground:{width:500,height:64,x:-4,y:5}};
const animations={};
for(const [act,color] of Object.entries({overgrowth:'ebff51',hive:'ffd52c',glory:'00ddf6'})){
 const keys=(count,f)=>Array.from({length:count+1},(_,i)=>({time:8*i/count,...f(i===count?0:8*i/count)}));
 const wave=(t,phase=0)=>Math.sin(Math.PI*t/2+phase);
 const translate=f=>({translate:keys(64,f)});
 animations[act+'_loop']={bones:{
 breath:translate(t=>({x:-.9*wave(t),y:3.1*wave(t)})),
 hands:translate(t=>({x:.45*wave(t),y:1.25*wave(t,-.35)})),
 hair:translate(t=>({x:3*wave(t,-.65),y:1.8*wave(t,-.4)})),
 tips:translate(t=>({x:5.4*wave(t,-1.2),y:1.4*wave(t,-.8)}))
 },slots:{blink:{attachment:[{time:0,name:null},...[2.12,6.79].flatMap(time=>[{time,name:'blink'},{time:time+.12,name:null}])]},
 highlight:{rgba:keys(96,t=>({color:color+Math.round(171+24*Math.sin(7*Math.PI*t/4)+16*Math.sin(19*Math.PI*t/4)).toString(16)}))}}};
}
for(const [state,value] of Object.entries({on:1,off:0}))
 animations['_tracks/light_'+state]={slots:{highlight:{alpha:[{time:0,value}]}}};
const data={skeleton:{spine:'4.2.43',x:-258,y:730-H/S,width:600,height:H/S},
 bones:Object.keys(B).map(name=>name==='root'?{name}:{name,parent:'root'}),
 slots:[{name:'ground',bone:'root',attachment:'ground'},{name:'body',bone:'root',attachment:'body'},{name:'blink',bone:'breath'},{name:'highlight',bone:'root',attachment:'highlight',blend:'additive'}],
 skins:[{name:'default',attachments}],animations};
fs.writeFileSync(out+'rest.spine-json',JSON.stringify(data));
if(process.argv.includes('--preview')){
 const c=createCanvas(600,765),g=c.getContext('2d');
 g.drawImage(sheet,8,8,W,H,0,0,600,H/S);g.drawImage(sheet,8,H+32,225,135,300,160,75,45);
 fs.writeFileSync(root+'/.godot/rest-preview.png',c.toBuffer('image/png'));
}
