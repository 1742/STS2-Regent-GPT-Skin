import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='build/c1-motion/parts/',joints=JSON.parse(fs.readFileSync(0,'utf8'))
const rest=await loadImage(dir+'far.png')
const c=createCanvas(640,960),g=c.getContext('2d'),out=createCanvas(320,480),s=out.getContext('2d')
function at(p,a,fn){g.save();g.translate(...p);g.rotate(a);fn();g.restore()}
function fill(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function cut(x,y,d){g.save();g.clip(new Path2D(d));g.drawImage(rest,-x,-y,512,768);g.restore()}
const angle=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0])
for(const [i,{fs:F,fe:B,fw:H}] of joints.entries()){
 const t=i/30,a=angle(F,B)-Math.atan2(58,39),b=angle(B,H)
 function q(l,r){const x=Math.max(0,Math.min(1,(t-l)/(r-l)));return x*x*(3-2*x)}
 const lift=q(.48,1.98),loose=q(.74,2.31),drift=q(.64,2.4)*Math.sin(2.6*(t-1.4))
 g.setTransform(2,0,0,2,-600,0);g.clearRect(300,0,320,480)
 at(F,a,()=>{
  fill('#594276','M-18 4L15 8L52 47Q58 64 40 64L13 60Z')
  cut(354,193,'M-30 -30H33L35 31L22 69L-14 64Z')
 })
 const along=(x,y)=>[x*Math.cos(b)-y*Math.sin(b),x*Math.sin(b)+y*Math.cos(b)]
 const tip=[-10+16*lift+4*drift,61+13*lift+2*drift]
 const base=[-5-6*lift,-28+7*lift],high=along(47-8*lift,-13),low=along(11+19*lift,31-16*lift)
 at(B,0,()=>fill('#aa9bbe','M-13 8L'+high+'Q'+along(55,14)+' '+along(19+19*lift,35-8*lift)+'L'+tip+'Z'))
 at(B,b,()=>{
  fill('#eab9ae','M-4 -13L81 -8L83 7L0 14Z')
  fill('#ffded2','M-4 -13L81 -8L81 6Q46 4 0 10Z')
 })
 at(B,0,()=>{
  fill('#c4b6d3','M'+tip+'L-19 43Q-21 -4 '+base+'Q7 -22 '+high+'Q'+along(27,-5)+' '+low+'Z')
  fill('#fff4ea','M'+tip+'Q-16 -2 '+base+'Q7 -20 '+high+'Q'+along(26,-3)+' '+low+'Z')
 })
 // Ease the last 22 degrees out of the wrist turn after the orb has detached.
 const wrist=(b+Math.atan2(68,38))*.42+1.45*loose+.045*drift-22*Math.PI/180*q(1.35,2.31)
 at(H,wrist,()=>cut(431,183,'M-6 -6L3 4L77 -1L76 -54L3 -49Z'))
 at(H,b,()=>{
  g.fillStyle='#ffded2';g.beginPath();g.ellipse(-1,0,10,7,0,0,2*Math.PI);g.fill()
  g.rotate(Math.atan2(68,38))
  cut(431,183,'M-15 6Q-11 15 0 16L7 2Q-2 4 -6 -7Z')
 })
 s.clearRect(0,0,320,480);s.drawImage(c,0,0,320,480)
 fs.writeFileSync(dir+'drift'+i+'.png',out.toBuffer('image/png'))
}
