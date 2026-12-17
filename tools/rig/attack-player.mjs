// Same sampling code for the live Spine study and the video. Milliseconds
// measure elapsed attack time, while the base clock runs independently.
export function attackPose(S,sk,id,clock,ms){
 sk.setToSetupPose();
 sk.data.findAnimation('idle_loop').apply(sk,-1,clock,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(ms>=0&&ms<=1220)sk.data.findAnimation(id).apply(sk,-1,ms/1000+1e-7,false,[],1,S.MixBlend.add,S.MixDirection.mixIn);
 sk.updateWorldTransform(S.Physics.update);
 const wrist=sk.findBone('far_hand'),b=sk.findBone('orb_anchor');
 const control=sk.findBone('star_control'),lift=sk.findBone('star_lift');
 const k=control?.x??0,dy=158.68-6.29*Math.sin(clock*Math.PI/2);
 return {x:b.worldX+(lift?.x??0)+k*(wrist.worldX+51*wrist.a+22*wrist.b-b.worldX),
  y:b.worldY+(lift?.y??0)+dy+k*(wrist.worldY+51*wrist.c+22*wrist.d-b.worldY-dy),
  size:1+(control?.y??0)};
}
export function quickFrame(t){
 const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 t-=Math.max(0,Math.min(62,t-280))*(1-ramp(t,342,720));
 return Math.round(10*ramp(t,0,15)+8*ramp(t,15,45)+7*ramp(t,45,70)+7*ramp(t,70,270)+Math.max(0,t-270)/20);
}
