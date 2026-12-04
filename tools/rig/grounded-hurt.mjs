/** v010: distribute the impact through the pelvis and both legs.
 * Split existing influences between coincident child controls so idle and
 * snap retain their original transforms even where skirt weights overlap.
 */
export function grounded(rig){
 const bones=rig.bones,ys=[],xs=[],controls=new Map();
 for(const b of bones){const i=bones.findIndex(p=>p.name===b.parent);ys.push((b.y||0)+(ys[i]||0));xs.push((b.x||0)+(xs[i]||0))}
 function child(index,zone){
  const parent=bones[index].name,name='hurt_'+zone+'_'+parent;
  if(!controls.has(name))controls.set(name,{zone,index:bones.push({name,parent})-1});
  return controls.get(name).index;
 }
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
 for(const slot of ['leg_front','leg_back','lining','skirt_left','skirt_right']){

  for(const mesh of Object.values(rig.skins[0].attachments[slot])){
   const v=mesh.vertices,out=[];
   for(let i=0;i<v.length;){
    const n=v[i++],y=ys[v[i]]+v[i+2],x=xs[v[i]]+v[i+1],weights=[];
    const ankle=1-smooth((y-135)/295),knee=smooth((y-135)/295)*(1-smooth((y-430)/350));
    const hem=1-smooth((y-70)/680);
    // The lining shares painted edges with the legs. Use one continuous
    // deformation field across all five layers to keep these edges together.
    const legs=smooth((x+320)/160)*(1-smooth((x-190)/145)),front=smooth((x+90)/180);
    const zones=[['foot',legs*ankle],['front',legs*knee*front],['back',legs*knee*(1-front)],
     ['hem',(1-legs)*hem],['',legs*(1-ankle-knee)+(1-legs)*(1-hem)]];
    for(let j=0;j<n;j++,i+=4)for(const [zone,w] of zones)if(w>1e-8)
     weights.push(zone?child(v[i],zone):v[i],v[i+1],v[i+2],v[i+3]*w);
    out.push(weights.length/4,...weights);
   }
   mesh.vertices=out;
  }
 }
 // Time (120 Hz), pelvis load, upper-body impulse, hair drag, tail sweep, hem lag.
 // During a flurry the knees stay flexed. Only the last hit releases the load.
 const start=[[0,0,0,0,0,0],[4,.18,.74,.15,.03,.2],[9,.53,1,.55,.22,.57],
  [16,.87,.76,1,.6,.9],[23,1,.51,.52,1,.74],[32,.95,.31,-.1,.88,.31]];
 const repeat=[[4,.06,.40,.16,-.06,.08],[10,.18,.55,.48,-.19,.26],
  [18,.26,.39,.53,-.36,.34],[25,.24,.21,.21,-.41,.16],[32,.17,.09,-.02,-.35,-.03]];
 const end=[[43,.78,.16,-.52,.36,-.28],[58,.43,.07,-.29,-.19,-.32],
  [74,.12,.015,-.09,-.14,-.11],[90,0,0,0,0,0]];
 function clip(count){
  const keys=start.slice();
  for(let i=1;i<count;i++){
   const prev=keys.at(-1);
   for(const row of repeat)keys.push(row.map((x,j)=>j===0?prev[0]+x:prev[j]+x*(i===2 ? .76 : 1)));
  }
  const last=keys.at(-1);
  for(const row of end)keys.push(row.map((x,j)=>j===0?last[0]+x-32:j<3?x*last[j]/start.at(-1)[j]:x));
  function value(f,j){
   const i=keys.findIndex(k=>k[0]>f);
   if(i<0)return 0;
   const a=keys[i-1],b=keys[i],dt=b[0]-a[0],u=(f-a[0])/dt;
   const slope=(p,q)=>(q[j]-p[j])/(q[0]-p[0]);
   function tangent(k){
    if(!k)return j===2?slope(keys[0],keys[1]):0;
    if(k===keys.length-1)return 0;
    const l=slope(keys[k-1],keys[k]),r=slope(keys[k],keys[k+1]);
    return l*r>0?2*l*r/(l+r):0;
   }
   return a[j]+(b[j]-a[j])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*tangent(i-1)-u*tangent(i));
  }
  const bones={},attachment=[],round=x=>+x.toFixed(5);
  const times=new Set(keys.map(k=>k[0]));
  for(let f=0;f<keys.at(-1)[0];f+=2)times.add(f);
  for(const f of [...times].sort((a,b)=>a-b)){
   const time=round(f/120),[load,hit,hair,tail,cloth]=[1,2,3,4,5].map(j=>value(f,j));
   const xy=(n,x,y)=>(((bones[n]??={}).translate??=[]).push({time,x:round(x),y:round(y)}));
   const rot=(n,a)=>(((bones[n]??={}).rotate??=[]).push({time,value:round(a)}));
   const x=-35*load,y=-31*load;
   xy('hip',x,y);xy('chest',-17*hit,3*hit);
   rot('chest',3.6*hit-1.3*load);rot('head',.7*hit-4.5*load);
   rot('hair2',2.2*hair);rot('hair3',1.8*hair);
   rot('tail2',-4*tail);rot('tail3',-5*tail);
   const shift={foot:[-x,-y],front:[-x+21*load,-y-13*load],back:[-x+4*load,-y-16*load],
    hem:[-x*.39+21*cloth,-y*.93]};
   for(const [name,{zone}] of controls)xy(name,...shift[zone]);
  }
  for(let i=0;i<count;i++)for(const [f,name] of [[1,'half'],[4,'shut'],[16,'half'],[i===count-1?36:26,null]])
   attachment.push({time:round((32*i+f)/120),name});
  return {bones,slots:{blink:{attachment}}};
 }
 rig.animations.hurt=clip(1);rig.animations.hurt_triple=clip(3);
}
