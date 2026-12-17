// Keep the v050 breath and upper-body timing on the planted hurt rig.
export function idleStance(rig){
 const idle=rig.animations.idle_loop.bones;
 const names=new Set(rig.bones.map(b=>b.name));
 for(const key in idle)if(!names.has(key))delete idle[key];
 const {hip,spine,skirt,hem}=idle;
 const track=hip.translate;
 const sample=(keys,i)=>keys[(i+track.length-1)%(track.length-1)];
 const sway=i=>1.45*sample(track,i).x;
 const translate=fn=>track.map(({time},i)=>{
  const [x,y]=fn(i);
  return {time,x:+x.toFixed(4),y:+y.toFixed(4)};
 });
 const pelvis=translate(i=>[sway(i-2),track[i].y+spine.translate[i].y-2.3]);
 // Counterbalance above the belt so the casting hand stays on its orbit.
 spine.translate=translate(i=>[
  track[i].x+spine.translate[i].x-pelvis[i].x,
  track[i].y+spine.translate[i].y-pelvis[i].y
 ]);
 spine.rotate=hip.rotate.map(({time,value},i)=>({time,value:value+spine.rotate[i].value}));
 idle.hip={translate:pelvis};

 // Cancel the pelvis offset before the additive hurt IK. A separate child
 // carries the thigh artwork with the hip without dragging either ankle.
 for(const side of ['near','far']){
  const thigh=side+'_thigh',upper=side+'_upper_leg',leg=side+'_leg';
  const id=rig.bones.findIndex(b=>b.name===thigh);
  const child=rig.bones.push({name:upper,parent:thigh})-1;
  const piece=rig.skins[0].attachments[leg][leg],v=piece.vertices,out=[];
  for(let j=0;j<v.length;){
   const count=v[j++];
   const links=[];
   for(let n=0;n<count;n++,j+=4){
    const [bone,x,y,w]=v.slice(j,j+4);
    if(bone!==id){links.push(bone,x,y,w);continue;}
    // Taper the shift down the femur instead of bending only at the knee.
    const t=Math.min(1,Math.max(0,(-y-75)/340)),fixed=t*t*(3-2*t);
    if(fixed<1)links.push(child,x,y,w*(1-fixed));
    if(fixed>0)links.push(id,x,y,w*fixed);
   }
   out.push(links.length/4,...links);
  }
  piece.vertices=out;
  idle[thigh]={translate:translate(i=>[-pelvis[i].x,-pelvis[i].y])};
  idle[upper]={translate:pelvis};
 }
 // Let the heavier train lag the shift longer than the front pleats.
 for(const [name,lag,wind] of [['rear_folds',10,1],['front_folds',6,.66]]){
  idle[name]={translate:translate(i=>{
   const breeze=sample(skirt.translate,i-lag);
   return [sway(i-lag)-pelvis[i].x+wind*(breeze.x-13*sample(skirt.rotate,i-lag).value),
    -pelvis[i].y*.65+wind*(4*sample(hem.rotate,i-lag).value+Math.abs(breeze.x)*.8)];
  })};
 }
}
