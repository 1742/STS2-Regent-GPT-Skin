import {mesh} from './mesh.mjs';

// Blend across the width of each scale, including the bend where the
// resting tip turns sideways. Vertical weights alone crease that bend.
function bindTail(rig){
 const bones=rig.bones;
 bones.push({name:'tail_tip',parent:'tail4',x:61,y:-74});
 const rest={};
 for(const b of bones){
  const [,x,y]=rest[b.parent]??[null,0,0];
  rest[b.name]=[b.parent,x+(b.x||0),y-(b.y||0)];
 }
 const joints=['tail1','tail2','tail3','tail4','tail_tip'];
 function weightsAt(x,y){
  const weights={};
  let sum=0;
  for(const name of joints){
   const [,u,v]=rest[name];
   const weight=Math.exp(-((x-u)**2+(y-v)**2)/(2*74**2));
   weights[name]=weight;
   sum+=weight;
  }
  for(const name of joints)weights[name]/=sum;
  return weights;
 }
 // The backing under Astra's skirt must bend with the scales above it.
 const parts=rig.skins[0].attachments;
 for(const piece of [parts.tail.tail,parts.tail_base?.tail_base]){
  if(!piece)continue;
  const [,bone,dx,dy]=piece.vertices,[,bx,by]=rest[bones[bone].name];
  Object.assign(piece,mesh({x:bx+dx,y:by-dy,w:piece.width,h:piece.height,spacing:14,weights:weightsAt},rest));
 }
}

// Additive Spine track. The recoil travels from hip to tip, then settles
// back onto the live idle pose before the 0.82 s hurt track ends.
export function liftTail(rig){
 const hurt=rig.animations.hurt;
 bindTail(rig);
 const slot=name=>rig.slots.findIndex(s=>s.name===name);
 const offset=slot('lining')-slot('tail');
 if(offset>=0||slot('lining')<0)throw Error('Unexpected tail or skirt order');
 rig.animations.idle_loop.drawOrder=[{time:0}];
 hurt.drawOrder=[{time:0,offsets:[{slot:'tail',offset}]},{time:.79}];
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 for(const [i,angle] of [-20,-42,-59,-58,-49].entries()){
  const start=.01+i*.017,peak=.22+i*.032,end=.61+i*.05;
  const name=i===4?'tail_tip':'tail'+(i+1);
  hurt.bones[name]??={};
  hurt.bones[name].rotate=Array.from({length:83},(_,k)=>{
   const time=k/100;
   const value=angle*ease((time-start)/(peak-start))*ease((end-time)/(end-peak));
   return {time,value:+value.toFixed(3)};
  });
 }
 // Keep Astra's tail base attached to the hip. Foreshorten the free
 // segments in their local axes as the tail swings behind the skirt.
 const shares=slot('tail_base')>=0?[0,.34,.38,.28]:[1];
 for(const [i,share] of shares.entries()){
  if(!share)continue;
  const name='tail'+(i+1);
  hurt.bones[name].translate=Array.from({length:83},(_,k)=>{
   const time=k/100;
   const distance=102*share*ease(time/.18)*ease((.72-time)/.33);
   let angle=0;
   for(let j=1;j<=i;j++)angle-=hurt.bones['tail'+j].rotate[k].value*Math.PI/180;
   return {time,x:+(distance*Math.cos(angle)).toFixed(3),y:+(distance*Math.sin(angle)).toFixed(3)};
  });
 }
}
