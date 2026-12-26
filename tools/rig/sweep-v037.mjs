import {sampleWing} from './wing-socket.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {orb} from '../vfx/orrery-orb.mjs';

const alternate=process.argv.includes('--v049');
const {S,C,Path2D,renderer,base,sk,idle,bone,texture}=await import(alternate?'./tune-rig.mjs':'./open-arm-rig.mjs');
const straight=alternate||process.argv.includes('--straight');
const low=straight||process.argv.includes('--low');
const tmp=alternate?'.godot/v049-sweep/':straight?'.godot/v039-sweep/':low?'.godot/v038-sweep/':'.godot/v037-sweep/';
fs.mkdirSync(tmp,{recursive:true});
const {raster}=await renderer(base,sk,C,texture,.5,true,[1280,1632,688,1572]);
const c=C(640,816),g=c.getContext('2d');
const xy=n=>[344+bone(n).worldX/2,786-bone(n).worldY/2];
function curve(t,...k){
 for(let i=2;i<k.length;i+=2)if(t<k[i]){
  const u=Math.max(0,(t-k[i-2])/(k[i]-k[i-2]));
  return k[i-1]+(k[i+1]-k[i-1])*u*u*(3-2*u);
 }
 return k.at(-1);
}
function pose(t,a){
 sk.setToSetupPose();
 idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 // Close across the body. Lead the reversal with the elbow, then the wrist.
 const turn=curve(a,0,0,.12,-1,.27,1,.36,.83,.72,0);
 const trail=curve(a,.03,0,.17,-.4,.34,1,.58,-.21,.87,0);
 const tip=curve(a,.07,0,.21,-.24,.41,1,.65,-.15,.96,0);
 const angles={
  near_upper:curve(a,0,0,.12,-14,.265,-59,.36,-56,.73,0),
  near_elbow:curve(a,0,0,.12,151,.15,150,.28,-26,.37,-21,.69,0),
  near_hand:curve(a,0,0,.14,-11,.23,31,.31,-22,.40,-11,.57,14,.76,0),
  spine:turn,chest:2.6*turn,head:1.4*turn,lock:-3*trail,far_upper:-3.6*turn,
  cape:4*trail,hair1:2*trail,hair2:3*trail,hair3:3*tip,hair4:2*tip,
  tail1:-2*trail,tail2:-3*trail,tail3:-3*tip,tail4:-2*tip,
  left_panel:-2*trail,left_tip:-2*tip,right_panel:trail,right_tip:tip
 };
 if(low){
  // Keep the gathering pose identical. Lower the outward arc from the
  // shoulder and soften the wrist lift without delaying the release.
  const drop=curve(a,.15,0,.275,1,.36,.95,.73,0);
  angles.near_upper+=20*drop;
  angles.near_elbow+=4*drop;
  angles.near_hand+=4*drop;
 }
 if(straight)angles.near_hand=0;
 for(const [n,d] of Object.entries(angles))bone(n).rotation+=d;
 sk.updateWorldTransform(S.Physics.update);
 const b=bone('far_hand'),[x,y]=xy('far_hand');
 return [x+30*b.a+19*b.b,y-30*b.c-19*b.d+1120/480*(-34+1.35*Math.sin(t*Math.PI/2))];
}
// Project the forearm toward the viewer during the crossing. Shorten the
// sleeve along its axis and move the cuff and hand together at full size.
const depthAt=a=>curve(a,.01,1,.065,.79,.12,1,.15,1,.215,.44,.275,1);
function project(a){
 const depth=depthAt(a);
 const e=bone('near_elbow'),h=bone('near_hand');
 const dx=h.worldX-e.worldX,dy=h.worldY-e.worldY,len2=dx*dx+dy*dy;
 return (slot,v)=>{
  if(depth===1||!['near_sleeve','near_cuff','near_hand'].includes(slot))return;
  for(let i=0;i<v.length;i+=2){
   const along=slot==='near_sleeve'?((v[i]-e.worldX)*dx+(v[i+1]-e.worldY)*dy)/len2:1;
   v[i]+=dx*(depth-1)*along;v[i+1]+=dy*(depth-1)*along;
  }
 };
}
// Keep the palm on the projected forearm axis. Relax the fingers only
// at the idle boundary. Draw in wrist space at the illustration's scale.
function flatHand(a,k){
 const [x,y]=xy('near_elbow'),[u,v]=xy('near_hand'),d=depthAt(a);
 g.save();g.translate(x+(u-x)*d,y+(v-y)*d);g.rotate(Math.atan2(v-y,u-x));
 g.scale(.5,.5);
 const skin='#ffdbd1',shade='#e5ada8',light='#ffe6db';
 function shape(color,rest,flat){
  const nums=flat.match(/-?[\d.]+/g).map(Number);let i=0;
  const path=rest.replace(/-?[\d.]+/g,n=>+n+(nums[i++]-n)*k);
  assert.equal(i,nums.length);g.fillStyle=color;g.fill(new Path2D(path));
 }
 shape(skin,'M5 -14 L49 -20 Q63 -21 74 -17 L99 -6 L117 -25 Q124 -29 121 -20 L123 -22 Q130 -25 126 -17 L122 -12 Q126 -13 122 -7 L111 6 Q107 13 101 14 L62 24 Q45 21 24 15 L5 14 Z',
  'M5 -14 L49 -20 Q63 -21 74 -18 L103 -15 L132 -12 Q141 -10 133 -5 L138 -5 Q145 -1 137 2 L128 3 Q135 7 125 10 L111 12 Q117 16 108 17 L65 21 Q45 21 24 15 L5 14 Z');
 shape(shade,'M5 11 Q38 14 63 18 L92 14 L119 -12 L104 11 Q94 21 60 24 L5 14 Z',
  'M5 10 Q38 13 63 16 L95 15 L124 9 L113 14 Q80 24 60 20 L5 14 Z');
 shape(shade,'M76 3 L98 -1 L121 -23 L100 4 Z','M75 -4 L104 -5 L134 -4 L104 -2 Z');
 shape(shade,'M71 10 L99 6 L116 -10 L100 9 Z','M73 6 L103 4 L128 3 L102 7 Z');
 shape(skin,'M22 -10 Q39 -28 61 -26 L95 -26 Q103 -26 99 -20 L68 -14 L55 -5 Z',
  'M22 -10 Q42 -27 59 -29 L90 -24 Q99 -19 91 -18 L66 -18 L53 -6 Z');
 shape(shade,'M50 -6 Q58 -18 97 -21 L70 -13 Z','M46 -10 Q61 -19 92 -16 L66 -15 Z');
 shape(light,'M16 -10 L49 -19 L74 -17 L53 -14 Z','M16 -10 L49 -19 L76 -15 L53 -14 Z');
 g.restore();
}
const args=process.argv.slice(2).filter(arg=>!['--low','--straight','--v049'].includes(arg));
const frames=args[0]==='--cycle'?Array.from({length:550},(_,i)=>100+2*i):
 args.length?args.map(Number):Array.from({length:100},(_,i)=>i);
pose(8,-1);
const feet=()=>[...xy('near_foot'),...xy('far_foot')],fixed=feet();
for(const i of frames){
 const t=8+i/50,a=(i%100-30)/50,[x,y]=pose(t-.09,a-.09);
 pose(t,a);assert.deepEqual(feet(),fixed);
 if(sampleWing(i,bone))continue;
 const open=straight?curve(a,-.06,0,0,1,.73,1,.84,0):0;
 sk.findSlot('near_hand').color.a=open?0:1;
 if(process.env.GPT_FRAME_DIR)g.clearRect(0,0,c.width,c.height);else{g.fillStyle='#343d42';g.fillRect(0,0,640,816);}
 if(!process.env.GPT_FRAME_DIR){g.fillStyle='#252c31';g.beginPath();g.ellipse(316,784,107,10,0,0,2*Math.PI);g.fill();}
 g.drawImage(raster(false,project(a)),0,0);
 if(open)flatHand(a,open);
 g.drawImage(orb(t,8,2),x-84,y-84,168,168);
 fs.writeFileSync((process.env.GPT_FRAME_DIR||tmp)+i+'.png',c.toBuffer('image/png'));
}
