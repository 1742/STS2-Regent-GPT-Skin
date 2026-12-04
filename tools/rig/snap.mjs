import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='assets/character/rig/',src=root+'v006/',d=root+'v007/';
for(const p of ['parts','export','preview'])fs.mkdirSync(d+p,{recursive:true});
const r=JSON.parse(fs.readFileSync(src+'export/regent-study.json')),skin=r.skins[0].attachments;
const kit=await loadImage(d+'source/kit.png'),parts=[];
const save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png'));
function add(name,c){save('parts/'+name,c);parts.push({name,c,w:c.width,h:c.height})}
for(const file of fs.readdirSync(src+'parts').filter(n=>n.endsWith('.png'))){
 const img=await loadImage(src+'parts/'+file),c=C(img.width,img.height);c.getContext('2d').drawImage(img,0,0);add(file.slice(0,-4),c);
}
// Rest space is the v012 1024x1536 plate. Chest pivot is (603,427).
function bone(name,parent,x,y){r.bones.push({name,parent,x,y})}
bone('snap_shoulder','chest',122,-23);
bone('snap_elbow','snap_shoulder',0,-113);
bone('snap_wrist','snap_elbow',0,139);
function slot(name,bone,before){r.slots.splice(r.slots.findIndex(s=>s.name===before),0,{name,bone});skin[name]={}}
slot('upper','snap_shoulder','bodice');slot('rest','chest','head');slot('fore','snap_elbow','head');slot('hand','snap_wrist','head');
function region(slot,name,c,x,y,w,h){add(name,c);skin[slot][name]={type:'region',x,y,width:w,height:h}}
function cut(slot,n,box,pivot,w,h){
 const [x,y,a,b]=box,c=C(a,b),g=c.getContext('2d');g.drawImage(kit,x,y,a,b,0,0,a,b);
 const im=g.getImageData(0,0,a,b);for(let i=3;i<im.data.length;i+=4)if(im.data[i]<18)im.data[i]=0;g.putImageData(im,0,0);
 region(slot,n,c,(x+a/2-pivot[0])*w/a,(pivot[1]-y-b/2)*h/b,w,h)
}
cut('upper','sleeve',[837,98,210,457],[943,186],80,163);
cut('fore','cuff',[1148,100,230,455],[1221,486],93,184);
// Straighten the forearm attachment so the wrist pivot follows the cuff.
skin.fore.cuff.rotation=9;
{const a=skin.fore.cuff,t=Math.PI/20,x=a.x,y=a.y;a.x=x*Math.cos(t)-y*Math.sin(t);a.y=x*Math.sin(t)+y*Math.cos(t)}
cut('hand','loose',[711,673,255,261],[905,905],101,101);
cut('hand','pinch',[998,570,210,361],[1114,903],80,138);
cut('hand','release',[1260,620,246,314],[1314,904],99,126);
// Register the uncovered torso and resting arm beneath the original cape and hair lock.
const c=C(360,228),g=c.getContext('2d');g.translate(-456,-370);
function clip(path,draw){g.save();g.clip(new Path2D(path));draw();g.restore()}
const orig=await loadImage(root+'../battle/v012/source/idle.png');
clip('M506 453L624 456 695 491 700 580 551 581Z',()=>g.drawImage(kit,274,337,163,201,497,442,212,147));
clip('M677 502L770 492 772 570 677 550Z',()=>g.drawImage(kit,435,574,165,135,679,493,83,68));
clip('M474 391H562L598 506 683 505 686 547 538 565 476 447Z',()=>g.drawImage(orig,0,0));
clip('M502 462L548 455 596 507 558 507 535 540Z',()=>g.drawImage(kit,884,259,88,168,501,452,99,94));
clip('M623 407L720 367 804 494 778 498 711 502 649 503 644 464Z',()=>g.drawImage(orig,0,0));
for(const a of Object.values(skin.hand))a.y+=9;
region('rest','resting',c,636-603,427-484,360,228);
// The idle bodice includes a sliver of the crossed sleeve outside the waist.
const open=C(360,408),og=open.getContext('2d');
og.drawImage(parts.find(p=>p.name==='bodice').c,0,0);
og.clearRect(249,219,111,20);
add('bodice_open',open);
skin.bodice.bodice_open=structuredClone(skin.bodice.bodice);
r.events={snap:{}};
// Time, upper arm outward, forearm from upright (positive toward chest),
// absolute wrist angle, wrist scale. Keep the wrist legible through foreshortening.
const pose=[
 [0,9,75,12,.83],[.025,11,72,9,.86],[.05,18,59,-4,.88],
 [.075,26,35,-23,.91],[.10,21,-12,5,.94],[.127,22,-17,3,.96],
 [.151,22,-16,6,.96],[.16,23,-23,-6,.96],[.19,24,-26,-10,.96],
 [.24,23,-23,-5,.96],[.32,22,-21,-3,.96],[.38,21,-18,-1,.95],
 [.43,25,0,-25,.91],[.49,24,42,-16,.89],[.55,12,70,9,.85],[.59,9,75,12,.83],[.64,9,75,12,.83]
];
function action(rows,switches,on,off,event){
 const keys=fn=>rows.map(p=>({time:p[0],value:fn(...p)}));
 const bones={snap_shoulder:{rotate:keys((t,u)=>u)},snap_elbow:{rotate:keys((t,u,f)=>f-u)},snap_wrist:{rotate:keys((t,u,f,w)=>w-f),scale:rows.map(([time,u,f,w,x])=>({time,x,y:x}))}};
 const swap=(a,b)=>({attachment:[{time:0,name:null},{time:on,name:a},{time:off,name:b}]});
 const slots={upper:swap('sleeve',null),rest:swap('resting',null),fore:swap('cuff',null),arms:{attachment:[{time:0,name:'arms'},{time:on,name:null},{time:off,name:'arms'}]},hand:{attachment:[{time:0,name:null},...switches.map(([time,name])=>({time,name})),{time:off,name:null}]}};
 slots.bodice={attachment:[{time:0,name:'bodice'},{time:on,name:'bodice_open'},{time:off,name:'bodice'}]};
 // Shorten the projected forearm while the elbow passes in front of the body.
 bones.snap_elbow.scale=rows.map(([time,u,f])=>({time,x:1,y:1-.23*Math.max(0,1-Math.abs(f-34)/36)}));
 return {bones,slots,events:[{time:event,name:'snap'}]}
}
r.animations.snap=action(pose,[[.018,'loose'],[.092,'pinch'],[.16,'release'],[.42,'loose']],.018,.575,.16);
// Second card during the hold: leave the elbow up and reset just the fingers.
const doubleRows=[...pose.filter(p=>p[0]<=.24),[.30,22,-19,0,.96],[.35,22,-16,5,.96],
 ...pose.filter(p=>p[0]>=.151).map(([t,...v])=>[+(t+.24).toFixed(4),...v])];
r.animations.snap_double=action(doubleRows,[[.018,'loose'],[.092,'pinch'],[.16,'release'],[.30,'pinch'],[.40,'release'],[.66,'loose']],.018,.815,.16);
r.animations.snap_double.events.push({time:.40,name:'snap'});
pack(parts,C,save,d);
for(const ext of ['json','spine-json'])fs.writeFileSync(d+'export/regent-study.'+ext,JSON.stringify(r));
