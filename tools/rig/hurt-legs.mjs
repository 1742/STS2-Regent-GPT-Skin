// Standalone Spine study. All coordinates for drawing are relative to the
// lower-body crop of Astra v017 (270,586), with the positive y axis down.
import fs from 'node:fs';
import {liftTail} from './hurt-tail.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import * as S from '../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js';
import {mesh} from './mesh.mjs';
import {renderer} from './raster.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const {createCanvas:C,loadImage,Path2D,GlobalFonts}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const oldStep=process.argv.includes('--old-hem'),calf=!oldStep&&!process.argv.includes('--shoe');
const flat=process.argv.includes('--flat'),variant=flat?'flat':oldStep?'legs':calf?'calf':'hem';
const rigDir=flat?'build/astra-c/cut':'assets/character/astra/rig/v041';
const src=rigDir+'/export/regent-study',root='build/astra-hurt/'+variant,out='references/astra-hurt/'+variant,base=root+'/export/regent-study';
if(!oldStep&&!fs.existsSync('build/astra-hurt/legs/50.png'))execFileSync(process.execPath,['tools/rig/hurt-legs.mjs','--old-hem']);
if(calf&&!fs.existsSync('build/astra-hurt/hem/50.png'))execFileSync(process.execPath,['tools/rig/hurt-legs.mjs','--shoe']);
if(flat&&!fs.existsSync('build/astra-hurt/calf/50.png'))execFileSync(process.execPath,['tools/rig/hurt-legs.mjs']);
for(const dir of [root+'/export',root+'/parts',out])fs.mkdirSync(dir,{recursive:true});
if(!fs.existsSync('build/astra-hurt/step/50.png'))execFileSync(process.execPath,['tools/rig/hurt-review.mjs','--step']);
const json=p=>JSON.parse(fs.readFileSync(p)),save=(p,c)=>fs.writeFileSync(p,c.toBuffer('image/png'));
const d=json(src+'.json'),bones=d.bones,parts=d.skins[0].attachments;
const tex=C(2048,2536),ctx=tex.getContext('2d'),original=await loadImage(src+'.png');
ctx.drawImage(original,0,0);
let atlas=fs.readFileSync(src+'.atlas','utf8').trimEnd().replace('2048,1652','2048,2536')
 .replace(/^(near|far)_leg\r?\nbounds:[^\n]+\n/gm,'');
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const index=name=>bones.findIndex(b=>b.name===name);
const hips={near:[234,129],far:[319,130]},knees={near:[228,479],far:[337,481]},feet={near:[168,776],far:[334,776]};
const at=(name,parent,x,y)=>({name,parent,x,y});
const setup={};
function bind(){
 for(const b of bones){
  const [,x,y]=setup[b.parent]??[null,330,938];
  setup[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)];
 }
}
for(const side of ['near','far']){
 const [x,y]=hips[side],[kx,ky]=knees[side],[fx,fy]=feet[side];
 const thigh=side+'_thigh',shin=side+'_leg',foot=side+'_foot';
 const boot=parts[side+'_boot'][side+'_boot'].vertices,oldFoot=index(foot);
 bones[index(shin)]=at(thigh,'hip',x-286,58-y);
 bones[oldFoot]=at(shin,thigh,kx-x,y-ky);
 bones.push(at(foot,shin,fx-kx,ky-fy));
 for(let i=0;i<boot.length;){
  let n=boot[i++];while(n--){assert.equal(boot[i],oldFoot);boot[i]=index(foot);i+=4;}
 }
}
bones.push(at('rear_folds','hip',-113,-440),at('front_folds','hip',60,-440));
bind();
const add=(name,canvas,left,top,x,y,weights,bone)=>{
 const w=canvas.width,h=canvas.height;
 ctx.drawImage(canvas,x,y);save(root+'/parts/'+name+'.png',canvas);
 atlas+='\n'+name+'\nbounds:'+[x,y,w,h].join(',');
 parts[name]={[name]:mesh({x:left,y:top,w,h,spacing:18,weights},setup)};
 return {name,bone,attachment:name};
};
const art=(w,h,x,y)=>{
 const c=C(w,h),g=c.getContext('2d');g.translate(-x,-y);
 const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 return {c,g,fill};
};
for(const side of ['near','far']){
 const near=side==='near',left=near?112:242;
 const {c,g,fill}=art(204,704,left,82);
 const shape=near?
 'M167 764 Q145 758 147 714 C142 640 155 591 178 534 Q189 507 193 477 C190 418 168 327 169 231 Q168 123 215 107 Q267 94 282 158 C306 228 275 328 264 404 L246 472 Q242 490 239 505 C245 573 206 626 194 691 L183 762Z':
 'M282 379 Q249 285 260 183 C268 93 343 80 366 147 Q388 195 366 344 L354 377Z';
 const gradient=g.createLinearGradient(0,115,0,765);
 for(const [n,col] of [[0,'#cf8f98'],[.24,'#eeb0aa'],[.48,'#ffe0d6'],[.68,'#f7c1ba'],[.88,'#ffdbd2'],[1,'#ffe2d7']])gradient.addColorStop(n,col);
 fill(gradient,shape);g.save();g.clip(new Path2D(shape));
 if(near){
  fill('#e9abac','M174 126Q186 340 207 456L222 481Q203 470 194 490Q183 562 164 630L147 732L110 520Z');
  fill('#ffe3d8','M213 451Q228 348 203 233Q235 260 252 300L240 411L232 458Z M225 510Q218 574 192 621Q195 569 225 510Z');
  fill('#cc8b94','M236 492Q233 464 239 429L281 326L249 614L178 756Q192 661 217 604Q240 528 230 511Z');
  fill('#ffdcd1','M165 698Q168 673 192 648L182 758L163 759Z');
  // Reuse the original lace band on the newly exposed thigh.
  g.save();g.clip(new Path2D('M170 293L223 323L252 288L279 345L281 369L248 333L220 357L210 344L168 384Z'));
  g.drawImage(original,328,964,108,94,168,292,112,98);g.restore();
  if(calf){
   // Carry uninterrupted skin values up behind the moving fold. No horizontal
   // edge from the old idle cutout should be visible when the calf swings.
   const skin=g.createLinearGradient(0,570,0,718);
   skin.addColorStop(0,'#ffded400');skin.addColorStop(.52,'#ffd8cf');skin.addColorStop(1,'#ffe2d8');
   fill(skin,'M112 570H250V769H112Z');
   fill('#eeafa980','M117 584L172 588Q144 675 154 723L148 762H112Z');
   fill('#ce888d70','M223 580Q186 701 183 758L221 762Z');
  }else{
   g.save();g.clip(new Path2D('M145 695Q171 706 196 685V768H145Z'));
   g.drawImage(original,325,1508,64,79,134,688,64,79);g.restore();
  }
 }else{
  fill('#df9996','M258 148L307 170L277 389L249 386Z');
 }
 g.restore();
 g.strokeStyle='#855b7777';g.lineWidth=1.8;g.stroke(new Path2D(shape));
 if(!near){
  g.save();g.clip(new Path2D('M259 350L305 301L351 278L384 335V778H259Z'));
  g.drawImage(original,328,918,108,509,268,247,108,509);g.restore();
 }
 const thigh=side+'_thigh',shin=side+'_leg';
 add(shin,c,left,82,near?6:222,1660,(x,y)=>{
  const span=67+Math.max(0,Math.abs(x-knees[side][0])-25)*.94;
  const w=smooth(.5+(y-knees[side][1])/(2*span));return {[thigh]:1-w,[shin]:w};
 },shin);
}
// Rebind every skirt vertex in setup space. No fabric weight inherits a shin or boot.
function folds(x,y){
 const fall=smooth((y-150)/475),rear=1-smooth((x-160)/206);
 const breeze=fall*.11;
 return {hip:1-fall,hem:breeze,rear_folds:(fall-breeze)*rear,front_folds:(fall-breeze)*(1-rear)};
}
for(const name of ['lining','left_panel','right_panel']){
 const a=parts[name][name],v=a.vertices,links=[];
 for(let i=0;i<v.length;){
  const count=v[i++],id=v[i],bone=['near_thigh','far_thigh'].includes(bones[id].name)?
   (bones[id].name==='near_thigh'?[null,178,554]:[null,366,272]):setup[bones[id].name];
  const x=bone[1]+v[i+1],y=bone[2]-v[i+2];i+=4*count;
  const w=Object.entries(folds(x,y)).filter(([,a])=>a>0);
  links.push(w.length);
  for(const [key,weight] of w)links.push(index(key),x-setup[key][1],setup[key][2]-y,weight);
 }
 a.vertices=links;
}
// Lift the original flounces over the new legs. The inner lining stays behind them.
const rear=art(465,841,37,45);
rear.g.drawImage(original,403,5,465,841,37,45,465,841);
const inner=rear.g.createLinearGradient(200,0,402,0);
for(const [n,v] of [[0,'#a58bb6'],[.35,'#81699c'],[.7,'#ab91c0'],[1,'#9079ac']])inner.addColorStop(n,v);
rear.fill(inner,'M246 280L367 258L390 584Q383 689 364 767Q326 759 297 807Q273 825 245 802L213 558Z');
rear.fill('#9578a6','M263 288L315 431Q311 673 271 812L291 532Z');
rear.fill('#ba9fcc','M319 773L337 526Q333 680 354 763Z');
rear.fill('#b69ac7','M229 602L248 420Q249 698 276 791Q256 785 241 800Z');
rear.fill('#876e9c','M300 600L299 785L284 803Z');
if(!oldStep){
 // Continue the shadowed lining behind the gaiter where the original art
 // stopped at the standing foot. Keep its lower edge above the floor.
 rear.fill('#9e87b2','M126 673L211 623L222 828Q184 814 143 848Z');
 rear.fill('#b9a0c8','M177 670L207 631L191 824Q164 831 149 839Z');
 rear.fill('#806998','M149 694L179 664L156 820Z');
}
rear.g.save();rear.g.clip(new Path2D('M200 295L260 320L273 461L228 578L116 680Z'));
rear.g.drawImage(original,403,5,465,841,37,45,465,841);rear.g.restore();
ctx.clearRect(403,5,465,841);ctx.drawImage(rear.c,403,5);
save(root+'/parts/lining.png',rear.c);
const front=art(465,841,37,45);
front.g.clip(new Path2D('M40 46H502V256L438 322L368 312L340 250Q328 278 260 330L241 366L216 411'+(oldStep?'L95 738L50 758Z':'L140 612H40Z')));
front.g.drawImage(original,403,5,465,841,37,45,465,841);
const apron=add('apron',front.c,37,45,440,1660,folds,'hip');
const overlap=art(465,841,37,45);
overlap.g.save();
overlap.g.clip(new Path2D(calf?'M40 46H449V514L352 589L268 633L213 602L125 667L113 651L38 635Z':
 'M40 46H449V514L352 589L264 616L214 650L125 689'+(oldStep?'L147 755L130 883H38Z':'L98 702H38Z')));
overlap.g.drawImage(rear.c,37,45);
overlap.g.restore();
if(calf){
 // The underside and cast shadow share the moving flounce mesh, not the shin.
 const silk=overlap.g.createLinearGradient(143,573,221,645);
 silk.addColorStop(0,'#fff6f8');silk.addColorStop(.54,'#faedf7');silk.addColorStop(1,'#e5cfe8');
 overlap.fill('#964f723b','M123 678Q160 639 263 612C230 641 156 661 125 697Z');
 overlap.fill('#ba9fc6','M124 676L249 602L264 613C235 636 154 657 124 687Z');
 overlap.fill(silk,'M124 681L158 543C181 559 263 589 264 613C237 632 146 660 124 681Z');
 overlap.fill('#fff9fd','M126 676C150 656 233 631 262 613C238 632 147 660 126 679Z');
}
const flounce=add('flounce',overlap.c,37,45,914,1660,folds,'hip');
// The left edge of the original right panel contains a strip of painted
// lining formerly hidden by the leg. Only its pale folded edge lies in front.
const panel=art(261,805,0,0);
panel.g.clip(new Path2D('M0 0H261V805H0V299L24 308L21 235L0 230Z'));
panel.g.drawImage(original,878,5,261,805,0,0,261,805);
ctx.clearRect(878,5,261,805);ctx.drawImage(panel.c,878,5);
save(root+'/parts/right_panel.png',panel.c);
const tailBase=C(196,230);
if(flat){
 // Continue the two facets through the cutout hidden by the resting skirt.
 // Draw in tail tile coordinates, with overlap under both cut edges.
 const g=tailBase.getContext('2d');
 g.translate(-163,7);
 g.fillStyle='#b29fbb';
 g.fill(new Path2D('M168 169L168 129L245 42L247 0L302 19L329 48Q302 136 238 197L192 203L168 182Z'));
 g.fillStyle='#d9c9dc';
 g.fill(new Path2D('M168 169L168 129L269 29L284 37L246 106L174 184L168 181Z'));
 g.fillStyle='#a994b3';
 g.fill(new Path2D('M230 77L260 82L278 66L260 85L230 80Z'));
 const tile=art(313,556,0,0);
 tile.g.drawImage(original,5,918,313,556,0,0,313,556);
 tile.g.globalCompositeOperation='destination-out';
 tile.fill('#fff','M247 179L263 180L256 225L222 222Z');
 ctx.clearRect(5,918,313,556);ctx.drawImage(tile.c,5,918);
 save(root+'/parts/tail.png',tile.c);
}else tailBase.getContext('2d').drawImage(await loadImage('assets/character/astra/motions/death/v042/parts/tail_base.png'),0,0);
const bridge=add('tail_base',tailBase,setup.tail1[1]-104,setup.tail1[2]-64,1390,1660,()=>({tail1:1}),'tail1');
// A fragment of the resting tail is baked into the skirt. Remove it from
// both copies so the moving scales are the only tail visible on recoil.
let skirt=original;
if(flat){
 const left=art(388,903,0,0);
 left.g.drawImage(original,5,5,388,903,0,0,388,903);
 left.g.globalCompositeOperation='destination-out';
 left.fill('#fff','M0 278H169L190 308L125 440L118 462H0Z');
 ctx.clearRect(5,5,388,903);ctx.drawImage(left.c,5,5);
 save(root+'/parts/left_panel.png',left.c);
 skirt=tex;
}
const first=d.slots.splice(0,7),slots=Object.fromEntries(first.map(a=>[a.name,a]));
if(oldStep)d.slots.unshift(bridge,slots.lining,slots.near_leg,slots.near_boot,flounce,slots.far_leg,slots.far_boot,apron,slots.right_panel,slots.left_panel);
else{
 // Only the upper flap crosses the calf. The hanging train always passes behind the shoe.
 const flap=art(388,684,-80,15);
 flap.g.clip(new Path2D('M-80 15H308V605L124 689L-80 665Z'));
 flap.g.drawImage(skirt,5,5,388,903,-80,15,388,903);
 const upper=add('upper_flap',flap.c,-80,15,1610,1660,folds,'hip');
 d.slots.unshift(bridge,slots.lining,slots.left_panel,slots.near_leg,flounce,slots.far_leg,slots.far_boot,apron,slots.right_panel,upper,slots.near_boot);
}
save(base+'.png',tex);fs.writeFileSync(base+'.atlas',atlas+'\n');

// Bake a two-link IK solution into standard Spine keys, keeping both link lengths fixed.
const hurt=json('build/astra-hurt/step/hurt.json'),motion=hurt.bones;
const vec=(a,b)=>[b[0]-a[0],b[1]-a[1]],len=p=>Math.hypot(...p),angle=p=>Math.atan2(-p[1],p[0]);
const rad=180/Math.PI;
const curve=(t,keys)=>{
 let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
 const [a,x,y]=keys[j-1],[b,u,v]=keys[j],f=smooth((t-a)/(b-a));
 return [x+(u-x)*f,y+(v-y)*f];
};
const hipKeys=[[0,0,0],[.15,-60,21],[.245,-87,39],[.35,-75,32],[.56,-21,9],[.72,0,3],[.82,0,0]];
const targets=[];
for(const [name,key] of Object.entries(motion)){
 if(/^(left_|right_|near_leg|near_foot|far_leg|far_foot)/.test(name))delete motion[name];
}
for(const key of ['hip','rear_folds','front_folds'])motion[key]={translate:[]};
for(const side of ['near','far'])for(const key of ['thigh','leg','foot'])motion[side+'_'+key]={rotate:[],translate:[]};
for(let i=0;i<=164;i++){
 const time=i/200,[dx,dy]=curve(time,hipKeys);
 motion.hip.translate.push({time,x:dx,y:-dy});
 // Let the train settle behind the heel before it follows the returning leg.
 const trail=oldStep?[[.52,-27,34],[.69,14,14]]:[[.475,-83,42],[.54,-76,37],[.69,-5,14]];
 const [rx,ry]=curve(time,[[0,0,0],[.105,-7,42],[.235,-36,65],[.32,-49,54],...trail,[.82,0,0]]);
 const [fx,fy]=curve(time,[[0,0,0],[.18,61,26],[.29,84,38],[.50,35,20],[.69,-6,8],[.82,0,0]]);
 motion.rear_folds.translate.push({time,x:rx,y:ry});
 motion.front_folds.translate.push({time,x:fx,y:fy});
 const target={};
 for(const side of ['near','far']){
  const near=side==='near',h=hips[side],k=knees[side],f=feet[side];
  const u=smooth((time-.035)/.175),v=smooth((time-.47)/.255);
  const lift=Math.sin(Math.PI*u),back=Math.sin(Math.PI*v);
  const foot=near?[f[0]-120*(u-v),f[1]-46*lift-27*back]:f;
  target[side]=foot;
  const hip=[h[0]+dx,h[1]+dy],axis=vec(hip,foot),D=len(axis);
  const upper=vec(h,k),lower=vec(k,f),A=len(upper),B=len(lower);
  assert(D<=A+B+.0001,'overextension '+side+' '+time);
  const q=(D*D+A*A-B*B)/(2*D),liftKnee=Math.sqrt(Math.max(0,A*A-q*q));
  // The knee bends partly toward the viewer. Project that bend into the
  // frontal plane and compensate the projected length at the next joint.
  const bend=liftKnee*(1-(near ? .30 : .55)*smooth((liftKnee-(near?31:11))/68));
  const knee=[hip[0]+(q*axis[0]+bend*axis[1])/D,hip[1]+(q*axis[1]-bend*axis[0])/D];
  const depth2=liftKnee**2-bend**2;
  for(const [name,link,L] of [['leg',upper,A],['foot',lower,B]]){
   const change=Math.sqrt(1-depth2/L**2)-1;
   motion[side+'_'+name].translate.push({time,x:link[0]*change,y:-link[1]*change});
  }
  const a=rad*(angle(vec(hip,knee))-angle(upper)),b=rad*(angle(vec(knee,foot))-angle(lower));
  motion[side+'_thigh'].rotate.push({time,value:a});
  motion[side+'_leg'].rotate.push({time,value:b-a});
  motion[side+'_foot'].rotate.push({time,value:(near?-8*lift+4*back:0)-b});
 }
 targets.push(target);
}
d.animations.hurt=hurt;
if(flat){
 const idle=json('assets/character/astra/rig/v050/export/regent-study.json').animations.idle_loop;
 // Keep the new leg chains planted by carrying the old sway above the pelvis.
 const hip=idle.bones.hip;
 for(const [type,keys] of Object.entries(hip)){
  const spine=idle.bones.spine[type]??[];
  idle.bones.spine[type]=keys.map((p,i)=>{
   const q=spine[i]??{};
   return type==='translate'?{time:p.time,x:p.x+(q.x||0),y:p.y+(q.y||0)}:{time:p.time,value:p.value+(q.value||0)};
  });
 }
 delete idle.bones.hip;
 for(const n of Object.keys(idle.bones))if(index(n)<0)delete idle.bones[n];
 d.animations.idle_loop=idle;
 liftTail(d);
}
for(const ext of ['json','spine-json'])fs.writeFileSync(base+'.'+ext,JSON.stringify(d));
for(const name of Object.values(parts).flatMap(Object.keys)){
 if(flat&&(name==='tail'||name==='left_panel'))continue;
 const path=root+'/parts/'+name+'.png';
 if(!['lining','right_panel','near_leg','far_leg','upper_flap','tail_base','apron','flounce'].includes(name))fs.copyFileSync(rigDir+'/parts/'+name+'.png',path);
}
const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(base+'.atlas','utf8')))).readSkeletonData(json(base+'.json'));
const s=new S.Skeleton(data),bone=n=>s.findBone(n);
const {raster}=await renderer(base,s,C,loadImage,.3,true,[1300,1640,650,1570]);
const play=(name,t,mode)=>data.findAnimation(name).apply(s,-1,t,false,[],1,mode,S.MixDirection.mixIn);
function pose(h){
 s.setToSetupPose();play('idle_loop',9+h,S.MixBlend.replace);
 if(h>=0&&h<.82)play('hurt',h+1e-7,S.MixBlend.add);
 s.updateWorldTransform(S.Physics.update);
}
let drift=0;
const checkMeshes=['near_leg','far_leg','lining','left_panel','right_panel','flounce','apron',...oldStep?[]:['upper_flap']].map(n=>{
 const slot=s.findSlot(n),a=slot.getAttachment();
 return {slot,a,v:new Float32Array(a.worldVerticesLength)};
});
for(let i=0;i<targets.length;i++){
 pose(i/200);
 if(flat){
  const root=bone('tail1');
  assert(root.parent===bone('hip')&&Math.hypot(root.x-root.data.x,root.y-root.data.y)<.01,
   'Astra tail root drift at frame '+i);
 }
 for(const {slot,a,v} of checkMeshes){
  a.computeWorldVertices(slot,0,v.length,v,0,2);
  const t=a.triangles;
  for(let j=0;j<t.length;j+=3){
   const p=t[j]*2,q=t[j+1]*2,r=t[j+2]*2;
   const det=(v[q]-v[p])*(v[r+1]-v[p+1])-(v[q+1]-v[p+1])*(v[r]-v[p]);
   assert(det>0,'Mesh fold '+slot.data.name+' '+i+' '+j);
  }
 }
 for(const side of ['near','far']){
  const f=bone(side+'_foot'),[x,y]=targets[i][side];
  drift=Math.max(drift,Math.hypot(f.worldX+330-x,938-f.worldY-y));
 }
}
console.log('Ankle error',drift);assert(drift<.01);
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const frames=C(768,500),g=frames.getContext('2d');
const check=C(1080,460),cg=check.getContext('2d');
cg.fillStyle='#202638';cg.fillRect(0,0,1080,460);
const lower=await renderer(base,s,C,loadImage,.45,true,[600,950,350,930]);
const zoom=C(760,328),zg=zoom.getContext('2d'),close=[];
if(calf){
 for(const p of ['build/astra-hurt/hem/export/regent-study',base]){
  const sk=new S.Skeleton(new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(p+'.atlas','utf8')))).readSkeletonData(json(p+'.json')));
  const view=await renderer(p,sk,C,loadImage,1.25,true,[300,224,338,448]);
  close.push(h=>{
   sk.setToSetupPose();
   sk.data.findAnimation('idle_loop').apply(sk,-1,9+h,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
   if(h<.82)sk.data.findAnimation('hurt').apply(sk,-1,h+1e-7,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
   sk.updateWorldTransform(S.Physics.update);
   return view.raster();
  });
 }
}
for(let i=0;i<=50;i++){
 const h=i/50,t=9+h;
 pose(h-.09);const b=bone('far_hand'),x=195+.3*(b.worldX+60*b.a+38*b.b),y=471-.3*(b.worldY+60*b.c+38*b.d)+1.4*(-34+1.35*Math.sin(t*Math.PI/2));
 pose(h);const img=raster();img.getContext('2d').drawImage(orb(t,8,2),x-50,y-50,100,100);
 g.fillStyle='#111624';g.fillRect(0,0,768,500);g.textAlign='center';
 const old=await loadImage('build/astra-hurt/'+(flat?'calf':oldStep?'step':calf?'hem':'legs')+'/'+i+'.png');
 g.drawImage(old,oldStep?768:384,53,384,405,0,53,384,405);
 g.fillStyle='#202638';g.fillRect(386,53,380,405);
 g.fillStyle='#40485c';g.fillRect(386,437,380,1);
 const scale=360/445.2;
 g.drawImage(img,576-195*scale,437-471*scale,img.width*scale,img.height*scale);
 g.font='22px Ya';g.fillStyle='#d4c9ff';g.fillText('上一版   后撤步',192,35);
 g.fillStyle='#9fe8dd';g.fillText(flat?'C   平涂后撤':oldStep?'新版   屈膝后撤':calf?'新版   小腿与裙褶':'新版   裙摆遮挡修正',576,35);
 g.fillStyle='#cbd4e6';g.font='18px Ya';g.fillText('受击后   '+i*20+' ms',384,485);
 save(root+'/'+i+'.png',frames);
 if(calf){
  zg.fillStyle='#202638';zg.fillRect(0,0,760,328);
  zg.fillStyle='#111624';zg.fillRect(0,0,760,46);zg.fillRect(378,0,4,328);
  zg.font='20px Ya';zg.textAlign='center';
  close.forEach((render,j)=>{
   zg.fillStyle=j?'#9fe8dd':'#d4c9ff';zg.fillText(j?'新版    裙褶与小腿':'上一版',190+j*380,30);
   zg.drawImage(render(h),2+j*380,46);
  });
  save(root+'/close'+i+'.png',zoom);
 }
 if([0,6,12,30].includes(i)){
  const o=[0,6,12,30].indexOf(i)*270;
  const order=s.drawOrder;s.drawOrder=order.filter(slot=>/_(leg|boot)$/.test(slot.data.name));
  cg.drawImage(lower.raster(),o,23);s.drawOrder=order;
  for(const side of ['far','near']){
   cg.strokeStyle=side==='near'?'#29b6a7':'#8871d4';cg.lineWidth=2;
   cg.beginPath();
   for(const n of ['thigh','leg','foot']){
    const b=bone(side+'_'+n),x=o+(350+b.worldX)*.45,y=23+(930-b.worldY)*.45;
    cg.lineTo(x,y);cg.fillStyle=cg.strokeStyle;cg.fillRect(x-3,y-3,6,6);
   }
   cg.stroke();
  }
  cg.fillStyle='white';cg.font='18px Ya';cg.textAlign='center';cg.fillText(['站定','抬脚','承重','收步'][o/270]+'   '+i*20+' ms',o+135,29);
 }
}
save(out+'/bones.png',check);
const encode=(args,file)=>execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-framerate','50','-i',root+'/%d.png',...args,out+'/'+file]);
if(calf)execFileSync('.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-framerate','50','-i',root+'/close%d.png','-filter_complex','setpts=3*PTS,fps=25,tpad=stop_mode=clone:stop_duration=0.4,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'/calf.gif']);
const label="drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':fontcolor=0xcbd4e6:fontsize=18:x=24:y=470:text=";
if(!oldStep)encode(['-filter_complex','[0:v]split[a][b];[a]crop=150:126:48:326[l];[b]crop=150:126:432:326[r];[l][r]hstack,scale=720:302:flags=lanczos,setpts=3*PTS,fps=25,tpad=stop_mode=clone:stop_duration=0.45,split[u][v];[u]palettegen[p];[v][p]paletteuse=dither=bayer','-loop','0'],'ankle.gif');
encode(['-filter_complex',`[0:v]split[a][b];[a]tpad=start_mode=clone:start_duration=0.35:stop_mode=clone:stop_duration=0.35,${label}原速[fast];[b]setpts=4*PTS,tpad=start_mode=clone:start_duration=0.3:stop_mode=clone:stop_duration=0.3,${label}四分之一速[slow];[fast][slow]concat=n=2:v=1:a=0,fps=50`,'-pix_fmt','yuv420p','-crf','14'],'compare.mp4');
encode(['-vf','tpad=start_mode=clone:start_duration=0.28:stop_mode=clone:stop_duration=0.4,fps=25,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0'],'compare.gif');
