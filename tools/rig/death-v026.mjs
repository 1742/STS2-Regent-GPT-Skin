import {pathToFileURL} from 'node:url';

// Importing the compositor for a rig study must not rebuild production assets.
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
const source=await import('./float-v026.mjs');
const {fs,assert,S,s,loader,json,tmp,out,pose}=source;

// Bake absolute local channels for an independent, non-looping Spine clip.
// Render from the same samples, keeping the star and erosion in separate passes.
const anim={bones:{},slots:{lids:{attachment:[]}}},eyes=anim.slots.lids.attachment;
const signs=new Map(),flips=new Set();
for(let i=0;i<=153;i++){
 const time=i/30;pose(time);
 for(const b of s.bones){
  const d=b.data,key=anim.bones[d.name]??={rotate:[],translate:[]};
  key.rotate.push({time,value:b.rotation-d.rotation});
  key.translate.push({time,x:b.x-d.x,y:b.y-d.y});
 }
 const name=s.findSlot('lids').getAttachment()?.name??null;
 if(!eyes.length||eyes.at(-1).name!==name)eyes.push({time,name});
 for(const slot of s.slots){
  const a=slot.getAttachment();if(!a?.triangles)continue;
  const v=new Float32Array(a.worldVerticesLength);a.computeWorldVertices(slot,0,v.length,v,0,2);
  if(!signs.has(a))signs.set(a,[]);
  const ref=signs.get(a),tri=a.triangles;
  for(let n=0;n<tri.length;n+=3){
   const x=tri[n]*2,y=tri[n+1]*2,z=tri[n+2]*2;
   const det=(v[y]-v[x])*(v[z+1]-v[x+1])-(v[z]-v[x])*(v[y+1]-v[x+1]);
   ref[n]??=det;if(!(det*ref[n]>0))flips.add(slot.data.name);
  }
 }
}
for(const [n,k] of Object.entries(anim.bones)){
 if(k.rotate.every(f=>!f.value))delete k.rotate;
 if(k.translate.every(f=>!f.x&&!f.y))delete k.translate;
 if(!Object.keys(k).length)delete anim.bones[n];
}
json.animations.death=anim;
const check=loader.readSkeletonData(json),test=new S.Skeleton(check);
for(let i=0;i<=153;i++){
 const t=i/30;pose(t);test.setToSetupPose();
 check.findAnimation('death').apply(test,-1,t+1e-7,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 test.updateWorldTransform(S.Physics.update);
 for(const [j,b] of test.bones.entries())assert(Math.hypot(b.worldX-s.bones[j].worldX,b.worldY-s.bones[j].worldY)<.01);
 assert.equal(test.findSlot('lids').getAttachment()?.name,s.findSlot('lids').getAttachment()?.name);
}
console.log('154 poses verified. Mesh sign changes:',[...flips]);
assert.equal(flips.size,0);
for(const ext of ['json','spine-json'])fs.writeFileSync(out+'export/regent-study.'+ext,JSON.stringify(json));
if(process.argv.includes('--export-only'))process.exit(0);
if(process.argv.includes('--check'))process.exit(0);

renderDeath(source,(i,c)=>fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+'f'+i+'.png',c.toBuffer('image/png')));
}

export function renderDeath({C,W,H,ground,anchor,figure,orb,e,clamp,mix,tau},write,transparent=!!process.env.GPT_FRAME_DIR){
const c=C(W,H),g=c.getContext('2d'),dust=[],bits=[];
let seed=2607;
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const cells=Array.from({length:16384},rand);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),at=(a,b)=>cells[(a&127)+128*(b&127)];
 return mix(mix(at(i,j),at(i+1,j),x-i),mix(at(i,j+1),at(i+1,j+1),x-i),y-j);
}
const birth=new Float32Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const grain=.24*(noise(x/40,y/40)-.5)+.105*(noise(x/10,y/10)-.5)+.07*(rand()-.5);
 birth[x+y*W]=2.96+1.19*clamp((865-y)/762+grain);
}
function spark(x,y,r,alpha,color='#fff'){
 if(alpha<=0)return;
 g.globalAlpha=clamp(alpha);g.fillStyle=color;g.beginPath();
 if(r<2)g.arc(x,y,r,0,tau);
 else for(let i=0;i<8;i++){const a=i*tau/8,d=i%2?r*.17:r;g.lineTo(x+.73*d*Math.cos(a),y+d*Math.sin(a))}
 g.fill();
}
function emit(x,y,t){
 dust.push({x,y,t,life:.42+.5*rand(),rise:(65+rand()*185)*Math.min(1,(y-12)/250),
  dx:(rand()-.5)*143,phase:rand()*tau,r:rand()<.046?2.8+rand()*4:.48+1.24*rand()});
}
function erode(image,t){
 const v=image.data;
 for(let j=0;j<birth.length;j++){
  const i=j*4;if(!v[i+3])continue;
  const age=t-birth[j];
  if(age>=0&&age<1/30&&rand()<.055)emit(j%W,Math.floor(j/W),t);
  const flash=e(-.12,-.015,age);
  for(let k=0;k<3;k++)v[i+k]=mix(v[i+k],255,flash);
  v[i+3]*=1-e(-.018,.03,age);
 }
}
for(let i=0;i<520;i++){
 const t=2+rand()*.98,[x,y]=anchor(t),a=rand()*tau,r=15+44*rand();
 bits.push({t,x:x+r*Math.cos(a),y:y+.75*r*Math.sin(a),life:.27+.47*rand(),dx:34*Math.cos(a),dy:-24-rand()*53,r:.42+rand()*1.6});
}
for(let i=0;i<120;i++){
 const t=3.67+rand()*.39,[x,y]=anchor(t);
 emit(x+rand()*24-12,y+rand()*24-12,t);
}
for(let i=0;i<180;i++){
 const t=i/30-.6;
 g.globalAlpha=1;if(transparent)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,W,H);}
 const rise=e(.26,2.02,t);
 g.globalAlpha=(1-.52*rise)*(1-e(2.98,3.92,t));g.fillStyle='#222b31';g.beginPath();
 g.ellipse(413-8*rise,ground,110-32*rise,10-3*rise,0,0,tau);if(!transparent)g.fill();g.globalAlpha=1;
 if(t<4.21){
  const body=figure(t);
  if(t>2.8){
   const h=body.getContext('2d'),im=h.getImageData(0,0,W,H);
   erode(im,t);h.putImageData(im,0,0);
  }
  g.drawImage(body,0,0);
 }
 if(t<4.06){
  const [x,y]=anchor(t),loss=e(1.95,3.03,t),fade=1-e(3.66,4.06,t);
  const size=168*fade*(1-.27*e(3,3.67,t));
  g.globalAlpha=fade;g.imageSmoothingQuality='high';
  g.drawImage(orb(8+t,8,2,loss),x-size/2,y-size/2,size,size);
 }
 for(const p of bits){
  const u=(t-p.t)/p.life;if(u<0||u>=1)continue;
  spark(p.x+p.dx*u,p.y+p.dy*u,p.r*(1-.65*u),Math.sin(Math.PI*u),'#fff4db');
 }
 for(const p of dust){
  const u=(t-p.t)/p.life;if(u<0||u>=1)continue;
  const pulse=.76+.24*Math.sin(12*u+p.phase);
  spark(p.x+p.dx*u+11*u*Math.sin(7*u+p.phase),p.y-p.rise*u*(1.26-.26*u),
   p.r*(1-.65*u)*pulse,(1-e(.35,1,u))*pulse);
 }
 write(i,c);
}
console.log('White particles',dust.length);
}
