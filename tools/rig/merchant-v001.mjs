import fs from 'node:fs';
import {S,C,renderer,base,sk,idle,bone,texture} from './open-arm-rig.mjs';
import {orb} from '../vfx/orrery-orb.mjs';
const dir='assets/character/merchant/v001/';
fs.mkdirSync(dir,{recursive:true});
const {raster}=await renderer(base,sk,C,texture,.5,true,[1280,1632,688,1572]);
const c=C(1280,870),g=c.getContext('2d');
for(let i=0;i<2;i++){
 sk.setToSetupPose();idle.apply(sk,-1,9.4,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn);
 if(i)for(const [n,v] of Object.entries({head:-5,neck:2,chest:-2,far_upper:-3,far_elbow:-24,far_hand:19,near_upper:7,near_elbow:5}))bone(n).rotation+=v;
 sk.updateWorldTransform(S.Physics.update);
 const p=C(640,816),h=p.getContext('2d');if(i){const e=bone('far_elbow'),x=344+e.worldX/2,y=786-e.worldY/2;const s=bone('far_upper');h.strokeStyle='#42344b';h.lineWidth=31;h.beginPath();h.moveTo(350+s.worldX/2,806-s.worldY/2);h.lineTo(x,y);h.stroke();h.fillStyle='#42344b';h.beginPath();h.arc(x,y,21,0,7);h.fill();}h.drawImage(raster(),0,0);
 const b=bone('far_hand'),x=344+b.worldX/2+30*b.a+19*b.b,y=786-b.worldY/2-30*b.c-19*b.d,r=i?63:84;
 h.drawImage(orb(9.4,8,2),x-r,y-r-(i?68:79),2*r,2*r);
 if(i)fs.writeFileSync(dir+'standing.png',p.toBuffer('image/png'));
 g.save();g.translate(i*640,0);let bg=g.createRadialGradient(320,390,20,320,390,560);bg.addColorStop(0,i?'#785748':'#424056');bg.addColorStop(1,i?'#261d24':'#191924');g.fillStyle=bg;g.fillRect(0,0,640,870);
 g.fillStyle='#150f1880';g.beginPath();g.ellipse(317,810,113,12,0,0,7);g.fill();g.drawImage(p,0,24);
 g.fillStyle='#f5dfbe';g.font='20px Arial';g.fillText(i?'A    /    MERCHANT     001':'BATTLE    /    IDLE',32,42);g.restore();
}
fs.writeFileSync(dir+'compare.png',c.toBuffer('image/png'));
const q=C(640,435);q.getContext('2d').drawImage(c,0,0,640,435);fs.writeFileSync('.godot/shop.png',q.toBuffer('image/png'));
