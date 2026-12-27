// Meteor Shower previews and v002 transparent game layers. All coordinates in 720p units.
import fs from 'node:fs';
import {shower} from './shower.mjs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const game=process.argv.indexOf('--game'),out='build/vfx/meteor-shower/',base='assets/vfx/shared/arena/v001/export/';
if(game<0)fs.mkdirSync(out,{recursive:true});
const bg=game<0&&await loadImage(base+'arena.png'),poses=game<0&&await loadImage(base+'poses.png');
const c=createCanvas(1280,720),g=c.getContext('2d');
const r=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),ease=p=>1-(1-r(p,0,1))**3;
const rand=i=>{let x=Math.sin(i*41.19+5.7)*7391;return x-Math.floor(x)};
const ink='#252339',slate='#514f75',blue='#5385ce',ice='#99efff',white='#ecffff';
const palette={'#362c42':ink,'#322539':ink,'#54465f':'#403d60','#63516c':slate,'#88768e':'#696b9a','#a38caf':'#6e79aa','#b6a6bb':'#99a2ce','#e2ccd1':'#b5d9ff','#eac9d0':'#93cbff','#fff1db':white,'#fff8ea':white,'#ffdb94':ice,'#ffe6bd':ice};
const cool=new Proxy(g,{get:(obj,k)=>typeof obj[k]==='function'?obj[k].bind(obj):obj[k],set:(obj,k,v)=>{obj[k]=palette[v]||v;return true}});
function at(x,y,a,p,fn){if(p<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=Math.min(1,p);fn();g.restore()}
function path(pts){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
function fill(pts,color){path(pts);g.fillStyle=palette[color]||color;g.fill()}
function star(l,w,color){fill([[0,-l],[w,-w],[l,0],[w,w],[0,l],[-w,w],[-l,0],[-w,-w]],color)}
function glow(x,y,w,h,color,p){at(x,y,0,p,()=>{g.scale(w,h);g.globalCompositeOperation='screen';const f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,color);f.addColorStop(1,color+'00');g.fillStyle=f;g.fillRect(-1,-1,2,2)})}
const art=req('../../meteor/crystal.js')({g:cool,at,fill,star,r,out:ease,rand},true);
// Restore the two enemy silhouettes over the backlight in this flattened arena.
const targets=[
 [814,444,[[42,149],[48,139],[54,138],[59,130],[58,113],[72,101],[87,106],[93,91],[109,83],[141,101],[146,115],[139,150],[148,153],[147,168],[142,157],[103,158],[103,166],[94,164],[86,179],[85,161],[70,162],[53,167]]],
 [1023,464,[[253,169],[266,153],[275,127],[290,118],[303,131],[313,115],[328,109],[339,113],[351,137],[356,145],[349,169],[358,173],[357,188],[350,176],[314,175],[309,186],[301,182],[296,197],[296,176],[282,181],[264,185]]]
];
function tail(size,p,solid){
 at(0,0,.47,p,()=>{
  g.scale(size,size);
  fill([[-57,6],[-54,-145],[-41,-111],[-23,-460],[-12,-353],[18,-640],[28,-236],[44,-298],[60,-21],[18,43]],'#334b9c');
  fill([[-47,0],[-29,-200],[-21,-145],[10,-506],[18,-207],[31,-259],[47,-34],[23,40],[-26,35]],blue);
  fill([[-39,-3],[-19,-110],[-15,-79],[8,-333],[13,-148],[24,-175],[38,-21],[15,45]],ice);
  fill([[-18,-13],[5,-187],[9,-62],[24,-89],[17,18],[-13,33]],white);
  fill([[-64,-95],[-54,-241],[-58,-111]],ice);
  if(solid){g.scale(.56,.56);g.rotate(1.1);art.moon()}
 })
}
const render=shower({g,bg,poses,targets,at,path,fill,star,glow,tail,art,r,ease,rand,ink,slate,blue,ice,white});
if(game>=0){
 const dest=process.argv[game+1],rows=[],scale=.8;
 // The common origin is the enemy formation's horizontal center and floor.
 for(const front of [false,true])for(let i=0;i<=98;i++){
  g.resetTransform();g.clearRect(0,0,c.width,c.height);
  g.translate(-150,202);g.scale(scale,scale);render(i*1000/60,front);
  const pixels=c.data();let l=1280,t=720,b=0,h=0;
  for(let y=0;y<720;y++)for(let x=0,j=y*5120+3;x<1280;x++,j+=4){
   if(pixels[j]<3)continue;
   l=Math.min(l,x);t=Math.min(t,y);b=Math.max(b,x);h=y
  }
  if(l>b)l=t=b=h=3;
  l-=2;t-=2;
  const tile=createCanvas((b-l+6)&~3,(h-t+6)&~3),file='rain'+(+front)+'_'+i+'.sheet';
  tile.getContext('2d').drawImage(c,-l,-t);
  fs.writeFileSync(dest+'/'+file,tile.toBuffer('image/png'));
  rows.push([+front,i,file,(l+150)/scale-919,(t-202)/scale-454,1/scale,0,tile.width,tile.height].join('\t'))
 }
 fs.writeFileSync(dest+'/rain.tsv',rows.join('\n')+'\n');
 process.exit(0)
}
const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-an','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+'preview.mp4'],{stdio:['pipe','inherit','inherit']});
const done=once(enc,'close');
for(let i=-18;i<120;i++){render(i*1000/60);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
enc.stdin.end();if((await done)[0])throw Error('video');
for(const t of [206,317,473,611,751,940]){render(t);fs.writeFileSync(out+t+'.png',c.toBuffer('image/png'))}
if(spawnSync(ff,['-loglevel','error','-y','-i',out+'preview.mp4','-filter_complex','crop=1100:480:160:55,setpts=2*PTS,fps=30,scale=770:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'preview.gif'],{stdio:'inherit'}).status)throw Error('gif');
