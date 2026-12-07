// Meteor Shower previews and v002 transparent game layers. All coordinates in 720p units.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const req=createRequire(import.meta.url),{createCanvas,loadImage}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const game=process.argv.indexOf('--game'),field=game>=0||process.argv.includes('--v002'),out='assets/vfx/meteor-shower/'+(field?'v002':'v001')+'/',base='assets/vfx/strike/v007/';
if(game<0)fs.mkdirSync(out,{recursive:true});
const bg=game<0&&await loadImage(base+'arena.png'),poses=game<0&&await loadImage(base+'poses.png');
const c=createCanvas(1280,720),g=c.getContext('2d'),o=req('./orbit-v008.js').orbitGeometry(true,true);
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
const art=req('./crystal-v016.js')({g:cool,at,fill,star,r,out:ease,rand},true);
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
function draw(wall){
 const t=wall-Math.min(55,Math.max(0,wall-278))*(1-r(wall,333,710)),u=t-270;
 const flash=u<0?0:1-r(u,24,210),night=r(t,45,146)*(1-r(u,171,715));
 g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,54,1280,488);g.clip();
 const kick=wall<270?0:Math.exp(-(wall-270)/58)*Math.cos((wall-270)*.087);
 const dx=-4*kick,dy=8*kick;g.translate(dx,dy);
 if(kick!==0){g.drawImage(bg,0,54,1280,488,0,54,1280,488);g.drawImage(bg,0,54,1280,1,0,44,1280,10);g.drawImage(bg,0,541,1280,1,0,542,1280,10)}
 const sky=g.createLinearGradient(0,54,0,491);sky.addColorStop(0,'#080e2ff5');sky.addColorStop(.53,'#361846bc');sky.addColorStop(1,'#1c174400');
 at(0,0,0,night,()=>{g.fillStyle=sky;g.fillRect(0,54,1280,440)});
 at(0,0,0,r(t,77,110)*(1-r(t,146,273)),()=>{
  g.beginPath();g.ellipse(o.cx,o.cy,o.a,o.b,o.angle,0,2*Math.PI);g.strokeStyle='#e1f5ff';g.lineWidth=1.8;g.stroke();
  for(let i=0;i<240;i++)at(...o.point(i*Math.PI/120),o.tangent(i*Math.PI/120),.8,()=>{g.fillStyle=ice;g.fillRect(0,4,1,i%5?4:10);if(i%15===0)star(8,1.8,white)})
 });
 for(let i=0;i<47;i++)at(42+rand(i)*1200,61+rand(i+73)*233,0,night*.69,()=>star(i%8?1.6:5,.8,white));
 const frame=Math.min(68,Math.round(10*r(t,0,15)+8*r(t,15,45)+7*r(t,45,70)+7*r(t,70,270)+Math.max(0,t-270)/20));
 g.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,226,273,176,225);
 glow(337,352,131,161,ice,.19*flash);
 for(let i=0;i<24;i++){
  const p=r(t,93+rand(i+23)*154,275+rand(i+13)*228),y=-50+p*(286+rand(i+14)*171);
  at(530+rand(i)*928-y*.51,y,0,r(p,0,.15)*(1-r(p,.68,1)),()=>tail(.055+rand(i+11)*.17,1,false))
 }
 for(const [x,y,mask] of targets){
  const dist=(1-r(t,x<900?111:128,270)**(x<900?1.58:1.15))*(x<900?502:565);
  const X=x+dist*.51+19,Y=y-dist-43;
  glow(X,Y,127,132,ice,.32*r(t,122,190)*(1-r(u,0,130)));
  at(X,Y,0,r(t,113,144)*(1-r(u,5,127)),()=>tail(x<900?1.21:.94,u<0?1:1-r(u,0,119),u<0));
  if(u<0)continue;
  glow(x,y-25,238,142,ice,.52*flash);glow(x,y,205,33,blue,.54*(1-r(u,100,520)));
  at(x,y,0,1-r(u,40,221),()=>{
   g.scale((x<900?1:.89)*(1+.36*ease(u/160)),(x<900?1:1.09)*(.78+.32*ease(u/90)));
   const burst=[[-141,-44],[-74,-36],[-102,-128],[-48,-71],[-62,-172],[-12,-88],[59,-237],[32,-99],[95,-158],[68,-65],[156,-119],[93,-30],[136,-43],[44,5],[-48,3]];
   for(const col of [blue,ice,white]){fill(burst,col);g.scale(.8,.76)}
  });
  at(720,275,0,flash,()=>{path(mask);g.clip();g.drawImage(bg,-720,-275);g.fillStyle='#16112bae';g.fill();g.strokeStyle=ice;g.lineWidth=4;g.stroke()});
  at(x,y-22,0,1,()=>{g.scale(x<900 ? .64 : -.59,x<900 ? .58 : .64);art.ground(u,false);art.impact(x<900?u:u*1.15)});
  for(let j=0;j<10;j++){
   const seed=j+(x<900?0:21),p=r(u,10+j*4,420+rand(seed)*230),side=j%2?1:-1;
   at(x+side*(34+ease(p)*(43+rand(seed+18)*124)),y-16-4*p*(1-p)*(41+rand(seed+40)*106)+p*p*28,side*p*4,r(p,0,.05)*(1-r(p,.43,1)),()=>{
    const k=.45+rand(seed+9)*.84;g.scale(k,k);
    fill([[-24,-7],[-10,-24],[18,-16],[24,3],[5,16],[-19,10]],ink);
    fill([[-24,-7],[-10,-24],[18,-16],[0,0]],slate);fill([[-24,-7],[-10,-24],[16,-16],[-9,-18]],ice)
   })
  }
 }
 for(const [x,y] of targets){g.save();g.beginPath();g.roundRect(x-71,y+16,142,11,5);g.rect(x-19,y+12,38,19);g.clip();g.drawImage(bg,0,0);g.restore()}
 g.restore()
}
const render=field?(await import("./shower-field.mjs")).shower({g,bg,poses,targets,at,path,fill,star,glow,tail,art,r,ease,rand,ink,slate,blue,ice,white}):draw;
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
for(let i=-18;i<(field?120:90);i++){render(i*1000/60);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
enc.stdin.end();if((await done)[0])throw Error('video');
for(const t of field?[206,317,473,611,751,940]:[215,280,401,530]){render(t);fs.writeFileSync(out+t+'.png',c.toBuffer('image/png'))}
if(spawnSync(ff,['-loglevel','error','-y','-i',out+'preview.mp4','-filter_complex','crop=1100:480:160:55,setpts=2*PTS,fps=30,scale=770:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'preview.gif'],{stdio:'inherit'}).status)throw Error('gif');
if(field&&fs.existsSync(out+'../v001/preview.mp4')){
 const compare=spawnSync(ff,['-loglevel','error','-y','-i',out+'preview.mp4','-i',out+'../v001/preview.mp4','-filter_complex',
  '[0:v]crop=1100:480:160:54[a];[1:v]crop=1100:480:160:54[b];[a][b]vstack=inputs=2',
  '-vcodec','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out+'compare.mp4'],{stdio:'inherit'});
 if(compare.status)throw Error('comparison')
}
