import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const old='assets/character/rig/v002/',d='assets/character/rig/v003/',json='export/regent-study.json';
for(const p of ['parts','export','preview'])fs.mkdirSync(d+p,{recursive:true});
const r=JSON.parse(fs.readFileSync(old+json)),a=r.skins[0].attachments,p=r.animations.play,id=r.animations.idle_loop;
const parts=[],save=(n,c)=>fs.writeFileSync(d+n+'.png',c.toBuffer('image/png'));
function cut(name,img,x,y,w,h,path){
 const c=C(w,h),g=c.getContext('2d');if(path)g.clip(new Path2D(path));g.drawImage(img,-x,-y);
 parts.push({name,c,w,h});save('parts/'+name,c);return c
}
for(const f of fs.readdirSync(old+'parts').filter(f=>f.endsWith('.png')&&!/^far_(turn|palm)/.test(f))){
 const i=await loadImage(old+'parts/'+f);cut(f.slice(0,-4),i,0,0,i.width,i.height)
}
const hands=await loadImage(d+'source/hands.png');
delete a.far_hand.far_turn;delete a.far_hand.far_palm;
cut('lift',hands,500,400,150,200,'M30 171 L59 196 L67 177 L149 130 L149 10 L22 10 Z');
cut('push',hands,1416,365,108,207,'M0 157 Q5 179 2 207 L108 207 L108 0 L0 0 Z');
a.far_hand.lift={width:83,height:110,x:12,y:44};
a.far_hand.push={width:63,height:121,x:28,y:43};
// Keep the embroidered cuff full size through foreshortening.
cut('cuff',await loadImage(old+'parts/far_fore.png'),179,0,98,110,'M0 0 Q46 34 21 110 L98 110 L98 0 Z');
a.far_fore.far_upper={...a.far_upper.far_upper,width:72,height:211,x:73};
r.bones.push({name:'cuff',parent:'chest'});
r.slots.splice(r.slots.findIndex(s=>s.name==='far_hand'),0,{name:'cuff',bone:'cuff'});
a.cuff={cuff:{width:69,height:77,x:-26,y:0,rotation:-5}};
Object.assign(r.bones.find(b=>b.name==='star_anchor'),{x:55,y:38});
function swaps(n,keys){
 p.slots[n]={attachment:keys.map(([f,name])=>({time:f/30,name}))};
 id.slots[n]={attachment:[{time:0,name:keys[0][1]}]}
}
swaps('far_hand',[[0,'far_rest'],[16,'lift'],[23,'push'],[51,'lift'],[58,'far_rest']]);
swaps('far_fore',[[0,'far_fore'],[16,'far_upper'],[58,'far_fore']]);
swaps('cuff',[[0,null],[16,'cuff'],[58,null]]);
// Frame, elbow XY, wrist XY, finger tilt from vertical, cuff tilt.
// Local chest coordinates in the original drawing, positive Y down.
const rest=[739,540,588.32441,513.43183,-70,0],hold=[836,459,981,432,0,-10];
const keys=[[0,...rest],[7,...rest],[12,723,546,618,513,-65,0],
 [15,708,550,668,498,-32,-48],[17,707,551,714,486,-21,-44],
 [20,733,544,790,469,4,-31],[23,785,506,911,442,12,-16],
 [27,840,457,987,430,-4,-10],[33,...hold],[42,...hold],
 [46,813,481,952,443,4,-14],[50,759,528,834,474,9,-26],
 [54,711,549,732,492,-13,-42],[57,710,550,668,506,-32,-48],
 [61,728,545,606,517,-68,0],[66,...rest],[72,...rest]];
// Monotone cubic tangents keep the wrist from overshooting at direction changes.
function sample(f,j){
 const i=keys.findIndex(k=>k[0]>=f);if(!i)return keys[0][j];
 const slope=k=>(keys[k][j]-keys[k-1][j])/(keys[k][0]-keys[k-1][0]);
 function m(k){if(!k||k===keys.length-1)return 0;const u=slope(k),v=slope(k+1);return u*v<=0?0:2*u*v/(u+v)}
 const l=keys[i-1],h=keys[i],dt=h[0]-l[0],t=(f-l[0])/dt;
 return l[j]+(h[j]-l[j])*t*t*(3-2*t)+dt*t*(1-t)*((1-t)*m(i-1)-t*m(i))
}
id.bones.cuff={translate:[{x:0,y:0}],rotate:[{value:0}],scale:[{x:1,y:1}]};
for(let f=0;f<=72;f++){
 const [ex,ey,x,y,tilt,ca]=[1,2,3,4,5,6].map(j=>sample(f,j)),time=f/30;
 function place(n,x,y,angle,sx=1){
  const b=r.bones.find(b=>b.name===n);
  if(!f)p.bones[n]={translate:[],rotate:[],scale:[]};
  const q=p.bones[n];q.translate.push({time,x:x-603-(b.x||0),y:427-y-(b.y||0)});
  q.rotate.push({time,value:-angle-(b.rotation||0)});q.scale.push({time,x:sx/(b.scaleX||1),y:1})
 }
 function link(n,x,y,u,v,len){place(n,x,y,Math.atan2(v-y,u-x)*180/Math.PI,Math.hypot(u-x,v-y)/len)}
 link('far_arm',702,431,ex,ey,143);link('far_sleeve',ex,ey,x,y,150);

 place('far_hand',x,y,tilt-113);
 place('cuff',x,y,ca);
 if(f===0||f===72)for(const n of ['far_arm','far_sleeve','far_hand','cuff']){
  const q=p.bones[n];q.translate[f]={time,x:0,y:0};q.rotate[f]={time,value:0};q.scale[f]={time,x:1,y:1}
 }
}
// Store art orientation on each attachment so subframes never interpolate a switch.
function orient(q,rotation){
 const t=rotation*Math.PI/180,c=Math.cos(t),s=Math.sin(t),{x,y}=q;
 Object.assign(q,{rotation,x:c*x-s*y,y:s*x+c*y});
}
orient(a.far_hand.lift,-82);orient(a.far_hand.push,-113);
orient(r.bones.find(b=>b.name==='star_anchor'),-113);
pack(parts,C,save,d);fs.writeFileSync(d+json,JSON.stringify(r));
