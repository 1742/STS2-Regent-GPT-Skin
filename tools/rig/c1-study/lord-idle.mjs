import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import * as S from '../../../.godot/rig-analysis/node_modules/@esotericsoftware/spine-core/dist/index.js'
import {renderer} from '../raster.mjs'
import {mesh} from '../mesh.mjs'
import {orb} from '../../vfx/orrery-orb.mjs'
const require=createRequire(import.meta.url)
const {createCanvas:C,loadImage}=require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const ff=require.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const root='build/lord-idle-c1',src='assets/character/lord/rig/current/export/regent-study',dest=root+'/export/regent-study'
const {sin,cos,PI,hypot,atan2}=Math,deg=180/PI,fps=30,N=24*fps
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),round=x=>+x.toFixed(6)
const plus=([x,y],[u,v])=>[x+u,y+v],minus=([x,y],[u,v])=>[x-u,y-v],mul=([x,y],a)=>[x*a,y*a]
const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x)
const polar=(r,a)=>[r*cos(a),r*sin(a)]
function points(bones){
 const p={}
 for(const b of bones){
  assert(!(b.rotation||b.scaleX||b.scaleY))
  p[b.name]=plus(p[b.parent]??[0,0],[b.x||0,b.y||0])
 }
 return p
}
// The original far_leg cut includes a wedge of white and mauve skirt at
// (23..34,176..235). Reuse the skin/shadow boundary just below it. Split
// the UVs at row 10 so the garter and upper thigh retain their original UVs.
function cleanKnee(mesh){
 const {uvs,vertices,triangles,width,height}=mesh
 assert.deepEqual([width,height,uvs.length],[140,563,9*33*2])
 const offsets=[]
 for(let i=0;i<vertices.length;i+=1+4*vertices[i])offsets.push(i)
 const row=id=>uvs[id*2+1]*32
 const seam=new Map()
 for(let i=0;i<triangles.length;i+=3){
  const face=triangles.slice(i,i+3)
  if(face.some(id=>row(id)<10||row(id)>14))continue
  for(let k=0;k<3;k++){
   const id=face[k],x=uvs[id*2]*width,y=row(id)
   if(y===14||!(x===17.5||x===35))continue
   if(!seam.has(id)){
    const start=offsets[id],v=vertices.slice(start,start+1+4*vertices[start])
    // Match the contour at each row. The shadow tapers towards the thigh.
    const edge=[34,30.5,27,23.5][y-10]
    const dx=x===17.5?(edge-17.5)-(35-edge)*2.5/15:0
    for(let p=2;p<v.length;p+=4)v[p]+=dx
    seam.set(id,uvs.length/2)
    vertices.push(...v)
    uvs.push(x/width,14/32-(14-y)*.2/height)
   }
   triangles[i+k]=seam.get(id)
  }
 }
 assert.equal(seam.size,8)
}
// Both inner locks used to move rigidly with the hip. Overlap the lower
// lock slightly at the shoulder and let the tips follow the hair chain.
function bindLocks(rig,rest){
 const B=Object.fromEntries(rig.bones.map(({name:n})=>[n,[n,rest[n][0],-rest[n][1]]]))
 const skin=rig.skins[0].attachments
 for(const n of ['under_hair','side_lock']){
  const {width:w,height:h,x,y}=skin[n][n]
  const top=rest.hip[1]+y+h/2
  skin[n][n]=mesh({x:rest.hip[0]+x-w/2+(n==='under_hair'?12:0),y:-top,w,h,spacing:24,weights:(_,v)=>{
   const t=(v+top)/h,side=n==='side_lock'
   const a=smooth((t-.01)/.44),b=smooth((t-.29)/.51),c=smooth((t-.66)/.34)
   const flow=side ? .68+.24*t : .98
   return {chest:(1-flow)*(1-t),spine:(1-flow)*t,
     hair1:flow*(1-a),hair2:flow*(a-b),hair3:flow*(b-c),hair4:flow*c}
  }},B)
 }
}
// Rebuild just the left edge of the bodice, following the fabric inside
// the baked-in hair. Preserve the belt and its diamond-shaped hardware.
function trimWaist(m){
 const {uvs,vertices,width,height}=m
 assert.deepEqual([width,height,uvs.length],[258,450,208])
 const joins=new Map()
 for(let i=0,j=0;i<vertices.length;i+=1+4*vertices[i],j++){
  if(uvs[2*j]===4/7)joins.set(Math.round(uvs[2*j+1]*12),i)
 }
 const tri=[]
 for(let i=0;i<m.triangles.length;i+=3){
  const f=m.triangles.slice(i,i+3)
  if(!f.every(k=>uvs[2*k]<=4/7 && uvs[2*k+1]>=7/12))tri.push(...f)
 }
 // Keep every new row on the same interpolated spine/hip seam as the
 // untouched mesh on the right. Coordinates are local to the bodice UV.
 const edge=[[102,262.5],[107,273],[110,284],[112,296],[112,300],
  [111,308],[108,318],[104,328],[98,337.5],[90,350],[81,363],
  [74,375],[71,382],[69,392],[69,412.5],[69,450]]
 const right=width*4/7
 let previous
 for(const [left,y] of edge){
  const row=y*12/height,lo=Math.floor(row),hi=Math.ceil(row)
  const base=uvs.length/2
  for(const x of [left,right]){
   uvs.push(x/width,y/height)
   const weights=new Map()
   for(const [r,f] of [[lo,1-(row-lo)],[hi,row-lo]]){
    if(!f)continue
    const offset=joins.get(r)
    for(let k=0;k<vertices[offset];k++){
     const [id,u,v,w]=vertices.slice(offset+1+4*k,offset+5+4*k)
     const p=weights.get(id)??[0,0,0]
     p[0]+=(u+x-right)*w*f;p[1]+=v*w*f;p[2]+=w*f
     weights.set(id,p)
    }
   }
   vertices.push(weights.size)
   for(const [id,[a,b,w]] of weights)vertices.push(id,a/w,b/w,w)
  }
  if(previous!=null)tri.push(previous,base,previous+1,previous+1,base,base+1)
  previous=base
 }
 m.triangles=tri
}
function mendTrain(rig,rest){
 const slots=rig.slots
 const [tail]=slots.splice(slots.findIndex(s=>s.name==='tail'),1)
 slots.splice(slots.findIndex(s=>s.name==='left_panel'),0,tail)
 const skin=rig.skins[0].attachments
 const index=n=>rig.bones.findIndex(b=>b.name===n)
 // Local coordinates refer to the left_panel artwork. Carry the repair
 // with the same three skirt bones, including the delayed rear folds.
 const panel=skin.left_panel.left_panel
 function patch(a,pts,faces){
  const id=a.uvs.length/2
  for(const [x,y,u,v] of pts){
   const drop=smooth((y-45)/475)*(1-smooth((x-235)/93))
   const links=[['hip',1-drop],['hem',drop*.11],['rear_folds',drop*.89]].filter(([,w])=>w>0)
   a.vertices.push(links.length)
   for(const [n,w] of links)a.vertices.push(index(n),x-378-rest[n][0],835-y-rest[n][1],w)
   a.uvs.push(u/a.width,v/a.height)
  }
  a.triangles.unshift(...faces.map(i=>i+id))
 }
 // The turned edge is backed by a continuous underfold up to the waist.
 const lining=skin.lining.lining
 // The old backing has two disconnected scraps above the train. They
 // peek through the outline when the overskirt lags behind the hips.
 const keep=[]
 for(let i=0;i<lining.triangles.length;i+=3){
  const face=lining.triangles.slice(i,i+3)
  if(face.every(k=>{
   const x=lining.uvs[2*k]*lining.width,y=lining.uvs[2*k+1]*lining.height
   return x<142&&y<145||x<107&&y<286
  }))continue
  keep.push(...face)
 }
 lining.triangles=keep
 const fold=skin.fold.fold={type:'mesh',width:340,height:330,hull:7,vertices:[],triangles:[],uvs:[]}
 patch(fold,[[296,-41,198,61],[424,2,307,63],[378,280,254,240],[154,236,109,211],
    [115,279,91,237],[202,61,172,122],[248,-2,193,87]],
    [0,6,1,6,5,1,5,3,1,1,3,2,5,4,3])
 const side='belt_return'
 const backing={type:'mesh',path:'bodice',width:258,height:450,hull:4,vertices:[],triangles:[],uvs:[]}
 patch(backing,[[322,-102,145,248],[331,-28,161,291],[283,-11,135,284],[302,-52,132,260]],
    [0,3,1,1,3,2])
 trimWaist(skin.bodice.bodice)
 skin[side]={[side]:backing}
 rig.slots.splice(rig.slots.findIndex(s=>s.name==='under_hair'),0,{name:side,bone:'hip',attachment:side})
 // Sample intact cloth on either side of the cut. Preserve the tapered
 // shadow where the pointed overskirt overlaps the first tail plate.
 patch(panel,[[115,255,148,267],[198,181,158,254],[110,355,126,332],[130,343,137,319]],[0,2,1,1,2,3])
 patch(panel,[[93,282,225,150],[151,176,230,130],[202,142,250,135],[178,222,242,157]],[0,3,1,1,3,2])
}
function build(){
 fs.mkdirSync(root+'/export',{recursive:true})
 const rig=read(src+'.spine-json'),{bones}=rig,original=points(bones)
 const idle=rig.animations.idle_loop,tracks=idle.bones,old=structuredClone(tracks)
 rig.animations={idle_loop:idle}
 const bundle=fs.readFileSync('build/c1-local/c1.bin')
 const keys=JSON.parse(bundle.subarray(4,4+bundle.readUInt32LE(0))).idle
 assert.equal(keys.length,N+1)
 const sample=(i)=>keys[(i%N+N)%N]
 const bind=(name)=>bones.find(b=>b.name===name)
 // Resample Lord's existing curved tail centreline at equal arc intervals,
 // then normalize the links and solve their shared scale and direction.
 const guide=[original.tail1,[-347,517],[-423,417],[-470,318],[-481,253],[-467,195],[-433,151],original.tail_tip]
 const lengths=[0]
 for(let k=1;k<guide.length;k++)lengths.push(lengths.at(-1)+hypot(...minus(guide[k],guide[k-1])))
 const pointAt=d=>{
  let n=1;while(n<guide.length-1&&d>lengths[n])n++
  return plus(guide[n-1],mul(minus(guide[n],guide[n-1]),(d-lengths[n-1])/(lengths[n]-lengths[n-1])))
 }
 const vectors=Array.from({length:7},(_,k)=>minus(pointAt(lengths.at(-1)*(k+1)/7),pointAt(lengths.at(-1)*k/7)))
 const unit=vectors.map(v=>mul(v,1/hypot(...v))),sum=unit.reduce(plus),end=minus(guide.at(-1),guide[0])
 const angle=p=>atan2(p[1],p[0]),length=hypot(...end)/hypot(...sum)
 const links=unit.map(v=>polar(length,angle(v)+angle(end)-angle(sum)))
 const chain=[original.tail1]
 for(const v of links)chain.push(plus(chain.at(-1),v))
 assert(hypot(...minus(chain[7],original.tail_tip))<1e-6)
 const attachments=rig.skins[0].attachments
 const saved={}
 for(const key of ['near_leg','far_leg','tail']){
  const a=attachments[key][key],v=a.vertices,rest=[]
  for(let i=0;i<v.length;){
   const count=v[i++];let p=[0,0],w=0
   for(let k=0;k<count;k++,i+=4){
    const [id,x,y,weight]=v.slice(i,i+4)
    p=plus(p,mul(plus(original[bones[id].name],[x,y]),weight));w+=weight
   }
   assert(Math.abs(w-1)<.0001);rest.push(p)
  }
  saved[key]=rest
 }
 delete tracks.tail_tip
 bind('tail_tip').name='tail5'
 for(let k=0;k<7;k++){
  const name='tail'+(k+1),b=bind(name)??{name}
  if(!bind(name))bones.push(b)
  b.length=length
  if(k){b.parent='tail'+k;[b.x,b.y]=links[k-1]}
 }
 bones.push({name:'tail_tip',parent:'tail7',x:links[6][0],y:links[6][1]})
 const rest=points(bones)
 function weight(key,fn){
  const v=[]
  for(const pos of saved[key]){
   const pairs=fn(pos).filter(([name,w])=>w>0)
   v.push(pairs.length)
   for(const [name,w] of pairs)v.push(bones.findIndex(b=>b.name===name),...minus(pos,rest[name]),w)
  }
  attachments[key][key].vertices=v
 }
 weight('tail',p=>{
  let s=0
  for(let i=1;i<7;i++){
   const [x,y]=minus(p,chain[i]),[u,v]=plus(links[i-1],links[i])
   s+=smooth(.5+(x*u+y*v)/hypot(u,v)/(length*.91))
  }
  const k=Math.min(5,Math.floor(s))
  return [['tail'+(k+1),1-s+k],['tail'+(k+2),s-k]]
 })
 const keyframes=fn=>Array.from({length:N+1},(_,i)=>({time:i/fps,...fn(i%N)}))
 function move(name,fn){
  ;(tracks[name]??={}).translate=keyframes(i=>{const [x,y]=fn(i);return {x:round(x),y:round(y)}})
 }
 function turn(name,fn){
  ;(tracks[name]??={}).rotate=keyframes(i=>({value:round(fn(i))}))
 }
 const originalAt=(name,i,prop='value')=>{
  const t=old[name][prop==='value'?'rotate':'translate'],u=i*20/fps,a=Math.floor(u)
  return t[a][prop]+(u-a)*(t[a+1][prop]-t[a][prop])
 }
 // Lord's body is narrower; centre the weight transfer on the old belt.
 const ratio=.4018/.205
 const mean=k=>keys.slice(0,N).reduce((s,p)=>s+p[k],0)/N
 const mx=mean(0),my=mean(1),mk=mean(10)
 const hip=i=>[(sample(i)[0]-mx)*ratio*.85,-(sample(i)[1]-my)*ratio*.76-2.8]
 move('hip',hip)
 move('spine',i=>[.085*hip(i-3)[0],2.3])
 turn('spine',i=>-sample(i)[2]*.87+.13*originalAt('spine',i))
 move('chest',i=>[.55*originalAt('chest',i,'x'),.44*originalAt('chest',i,'y')])
 turn('chest',i=>.44*originalAt('chest',i)-.12*sample(i)[2])
 turn('neck',i=>-.43*sample(i)[3]+.43*originalAt('neck',i))
 turn('head',i=>-.45*sample(i)[3]+.58*originalAt('head',i))
 for(const [side,near] of [['near',true],['far',false]]){
  const thigh=side+'_thigh',shin=side+'_leg',ankle=side+'_foot'
  const knee=i=>{
   const p=sample(i),h=p[17]
   return near?[(p[10]-mk)*ratio*.78,-p[11]*ratio*.70]:[-6*h*ratio*.72,-(.42*p[1]-1.5*h)*ratio*.70]
  }
  // Absolute knee path, foot cancels knee translation exactly.
  delete tracks[thigh];delete tracks[side+'_upper_leg']
  move(shin,i=>minus(knee(i),hip(i)))
  move(ankle,i=>mul(knee(i),-1))
  weight(shin,([x,y])=>{
   const ky=rest[shin][1],fy=rest[ankle][1]+48,ty=rest[thigh][1]-50
   const upper=smooth((y-ky)/(ty-ky)),lower=smooth((ky-y)/(ky-fy))
   return [[thigh,upper],[shin,1-upper-lower],[ankle,lower]]
  })
 }
 // A sliver of the original boot trim lives on the lining. Keep that tiny
 // overlap under the fixed boot, with a broad transition into the wind weights.
 const lining=attachments.lining.lining,v=lining.vertices,out=[]
 for(let i=0;i<v.length;){
  const n=v[i++],links=v.slice(i,i+4*n);i+=4*n
  let pt=[0,0]
  for(let j=0;j<links.length;j+=4)pt=plus(pt,mul(plus(rest[bones[links[j]].name],links.slice(j+1,j+3)),links[j+3]))
  const keep=1-smooth((hypot(...minus(pt,[27,177]))-32)/93)
  if(keep===0){out.push(n,...links);continue}
  if(keep<1)for(let j=3;j<links.length;j+=4)links[j]*=1-keep
  out.push(keep===1?1:n+1,...(keep===1?[]:links),bones.findIndex(b=>b.name==='far_foot'),...minus(pt,rest.far_foot),keep)
 }
 lining.vertices=out
 // Preserve the long train's independent wind; delay its response to the new centre of gravity.
 for(const [name,lag,wind] of [['rear_folds',15,1],['front_folds',9,.68]]){
  move(name,i=>{
   const [x,y]=hip(i),[u,v]=hip(i-lag),p=sample(i-lag)
   return [u*.91-x+wind*(12*sin(p[15]-.6)+7*sin(p[16]*5-.24)),
           -.78*y+.18*v+wind*(4.5*cos(2*p[15])+.17*Math.abs(u))]
  })
 }
 move('hem',i=>[.26*hip(i-12)[0]-.54*hip(i)[0],-.56*hip(i)[1]])
 for(let k=0;k<4;k++)turn('hair'+(k+1),i=>.83*originalAt('hair'+(k+1),i)+.55*sin(sample(i-4*k)[15]-.47))
 // Relative FK angles are differences of absolute swings. Remove the C1 rest bend.
 const bias=Array.from({length:7},(_,k)=>mean(18+k))
 const swing=(i,k)=>k<0?0:-(sample(i)[18+k]-bias[k])*deg*.85-1.8*(.5-.5*cos(sample(i)[15]-.65))
 for(let k=0;k<7;k++){
  const name='tail'+(k+1)
  tracks[name]={}
  turn(name,i=>swing(i,k)-swing(i,k-1))
 }
 cleanKnee(attachments.far_leg.far_leg)
 bindLocks(rig,rest)
 mendTrain(rig,rest)
 fs.writeFileSync(dest+'.spine-json',JSON.stringify(rig))
 for(const ext of ['.atlas','.png'])fs.copyFileSync(src+ext,dest+ext)
 console.log('Lord idle',length,chain)
}
function actor(path){
 const data=new S.SkeletonJson(new S.AtlasAttachmentLoader(new S.TextureAtlas(fs.readFileSync(path+'.atlas','utf8')))).readSkeletonData(read(path+'.spine-json'))
 const s=new S.Skeleton(data),loop=data.findAnimation('idle_loop')
 assert.equal(loop.duration,24)
 function pose(t){
  s.setToSetupPose()
  if(t>=0)loop.apply(s,-1,t,false,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  s.updateWorldTransform(S.Physics.update)
 }
 function pt(n){const b=s.findBone(n);return [b.worldX,b.worldY]}
 return {s,pose,pt,path}
}
function verify(){
 const rigs=[actor(src),actor(dest)]
 const records=[]
 let error=0,wrap=0,drift=0,restError=0
 const active=rigs[1]
 for(const rig of rigs)rig.pose(-1)
 const at=(rig,name)=>{
  const slot=rig.s.findSlot(name),a=slot.getAttachment(),v=new Float32Array(a.worldVerticesLength)
  a.computeWorldVertices(slot,0,v.length,v,0,2);return v
 }
 for(const name of ['near_leg','far_leg','tail','lining']){
  const a=at(rigs[0],name),b=at(active,name)
  for(let i=0;i<a.length;i++)restError=Math.max(restError,Math.abs(a[i]-b[i]))
 }
 const boots=['near_boot','far_boot'].map(n=>at(active,n))
 const names=['hip','neck','head','near_leg','far_leg','near_foot','far_foot','tail_tip','orb_anchor']
 const scale=.205/1.5
 for(const r of rigs){
  const path=[]
  for(let i=0;i<=N;i++){
   r.pose(i/fps)
   path.push(Object.fromEntries(names.map(n=>[n,r.pt(n)])))
   if(r===active){
    for(let k=1;k<=7;k++){
     const length=hypot(...minus(r.pt(k===7?'tail_tip':'tail'+(k+1)),r.pt('tail'+k)))
     error=Math.max(error,Math.abs(length-r.s.findBone('tail'+k).data.length))
    }
    for(const [j,n] of ['near_boot','far_boot'].entries()){
     const v=at(active,n)
     for(let m=0;m<v.length;m++)drift=Math.max(drift,Math.abs(v[m]-boots[j][m]))
    }
   }
  }
  const spans={}
  for(const n of names){
   const x=path.map(p=>p[n][0]),y=path.map(p=>p[n][1])
   spans[n]=[x,y].map(arr=>round((Math.max(...arr)-Math.min(...arr))*scale))
   wrap=Math.max(wrap,hypot(...minus(path[0][n],path[N][n])))
  }
  records.push(spans)
 }
 const result={frames:N,tailError:error,bootDrift:drift,setupError:restError,wrap,span720:records}
 console.log(JSON.stringify(result))
 fs.writeFileSync(root+'/check.json',JSON.stringify(result,null,2))
 assert(error<.001&&drift<.001&&restError<.001&&wrap<.001)
}
const width=600,H=800,scale=.45,X=332,Y=760
const vp=[width/scale,760/scale,X/scale,(Y-40)/scale].map(x=>x)
async function render(first,last,stills=false){
 const rigs=[actor(src),actor(dest)]
 for(const a of rigs){
  a.view=await renderer(a.path,a.s,C,loadImage,scale,true,vp)
  a.anchors=[]
  for(let i=-fps;i<N;i++){
   const t=(i+N)%N/fps
   a.pose(t)
   let [x,y]=a.pt('orb_anchor')
   y+=(32.53-1.29*sin(t*PI/2))/.205
   const f=1-Math.exp(-1/fps/.075)
   a.anchor=a.anchor?plus(mul(a.anchor,1-f),[x*f,y*f]):[x,y]
   if(i>=0)a.anchors.push(a.anchor)
  }
 }
 const cv=C(width*2,H),g=cv.getContext('2d'),bg=C(width*2,H),b=bg.getContext('2d')
 b.fillStyle='#101522';b.fillRect(0,0,width*2,H)
 for(const [j,name] of ['Lord   /   原版待机','Lord   /   新版待机'].entries()){
  const mid=width*(j+.5)
  let grad=b.createRadialGradient(mid,385,10,mid,385,460)
  grad.addColorStop(0,'#41445c');grad.addColorStop(1,'#181e30')
  b.fillStyle=grad;b.fillRect(j*width+3,0,width-6,H)
  b.fillStyle='#101526aa';b.beginPath();b.ellipse(mid+7,Y,108,12,0,0,2*PI);b.fill()
  b.textAlign='center';b.font='bold 22px Microsoft YaHei'
  b.fillStyle=j?'#f8d7a4':'#cad4ed';b.fillText(name,mid,39)
 }
 g.imageSmoothingQuality='high'
 for(let i=first;i<last;i++){
  if(stills&&![0,52,107,177,242,300,362,413,493,554,641,717].includes(i))continue
  g.drawImage(bg,0,0)
  const t=i/fps,ball=orb(8+Math.floor(t*20+1e-6)/20,8,2)
  for(const [j,a] of rigs.entries()){
   a.pose(t)
   const img=a.view.raster()
   const [x,y]=a.anchors[i],size=168*scale
   g.drawImage(img,j*width,40)
   g.drawImage(ball,j*width+X+x*scale-size,Y-y*scale-size,size*2,size*2)
  }
  if(stills)fs.writeFileSync(root+'/sample-'+i+'.png',cv.toBuffer('image/png'))
  else fs.writeFileSync(root+'/frames/'+String(i).padStart(4,'0')+'.jpg',cv.toBuffer('image/jpeg',97))
 }
}
const mode=process.argv[2]
if(mode==='chunk')await render(+process.argv[3],+process.argv[4])
else{
 build();verify()
 if(mode==='stills') await render(0,N,true)
}
if(mode==='video'){
 fs.mkdirSync(root+'/frames',{recursive:true})
 const workers=6
 await Promise.all(Array.from({length:workers},async (_,n)=>{
  const task=spawn(process.execPath,[fileURLToPath(import.meta.url),'chunk',n*N/workers,(n+1)*N/workers],{stdio:'inherit'})
  assert.equal((await once(task,'close'))[0],0)
 }))
 const encode=(file,filter)=>execFileSync(ff,['-loglevel','error','-y','-framerate',String(fps),'-i',root+'/frames/%04d.jpg','-vf',filter,'-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',root+'/'+file+'.mp4'],{stdio:'inherit'})
 encode('comparison','format=yuv420p')
 encode('legs','split[a][b];[a]crop=400:400:76:392[l];[b]crop=400:400:676:392[r];[l][r]hstack,scale=1200:600:flags=lanczos')
}
if(mode==='video'||mode==='page'){
 fs.copyFileSync(new URL('./lord-idle.html',import.meta.url),root+'/index.html')
 execFileSync(ff,['-loglevel','error','-y','-i',root+'/comparison.mp4','-filter_complex','fps=15,scale=720:480:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',root+'/sample.gif'],{stdio:'inherit'})
}
