// Wheel arm attachments. Portrait coordinates match rig.py; both wrists have their own orientation.
import {createRequire} from 'node:module'
import fs from 'node:fs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dispatch=process.argv[2]==='dispatch'
const dir='build/c1-motion/parts/',joints=JSON.parse(fs.readFileSync(0,'utf8'))
const [near,far]=await Promise.all(['near','far'].map(n=>loadImage(dir+n+'.png')))
const big=createCanvas(1000,960),g=big.getContext('2d'),small=createCanvas(500,480),s=small.getContext('2d')
const rad=Math.PI/180,angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
function fill(color,d){g.fillStyle=color;g.fill(new Path2D(d))}
function at(p,a,paint){g.save();g.translate(...p);g.rotate(a);paint();g.restore()}
function cut(source,path,x,y){g.save();g.clip(new Path2D(path));g.drawImage(source,-x,-y,512,768);g.restore()}
function start(){g.setTransform(2,0,0,2,-200,0);g.clearRect(100,0,500,480)}
function save(i,name){
 s.clearRect(0,0,500,480);s.drawImage(big,0,0,500,480)
 fs.writeFileSync((process.env.C1_ARM_OUT||dir)+(dispatch?'dispatch-':'wheel-')+name+i+'.png',small.toBuffer('image/png'))
}
function forearm(E,W,nearSide){
 const a=angle(E,W),len=Math.hypot(W[0]-E[0],W[1]-E[1])
 at(E,a,()=>{
  g.scale(len/90,1)
  fill('#e9b9ae','M-3 -15Q47 -14 92 -8L95 7L60 10L4 16Z')
  fill('#ffded2','M-3 -15Q46 -14 92 -8L95 6Q49 3 7 11Z')
 })
 at(W,a,()=>{
  fill('#ffded2','M-15 -8L2 -8Q13 -1 3 8L-15 8Z')
  const rest=nearSide?near:far
  if(nearSide&&dispatch)return
  if(nearSide){
    g.translate(-3,0);g.rotate(-Math.atan2(87,-24))
    cut(rest,'M-8 -1Q0 -1 7 5L10 -4L-5 -9Z',208,369)
  }else{
    g.translate(-3,0);g.rotate(Math.atan2(68,38))
    cut(rest,'M-15 6Q-11 15 0 16L7 2Q-2 4 -6 -7Z',431,183)
  }
 })
}
// Original v048 finger contours, in the C1 wrist frame.
function pointHand([x,y],f,k){
 const dir=f*(1-k)-.055*k;
 g.save();g.translate(x,y);g.rotate(f);g.translate(10,0);g.rotate(dir-f);
 const skin='#ffdbd1',shadow='#e4aaa6',light='#ffe4da';
 const fill=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 fill(shadow,'M-7 -7 L12 -9 L25 -11 L36 -6 L34 9 L25 15 L12 10 L-7 7 Z');
 fill(skin,'M-6 -8 L12 -10 Q22 -13 30 -10 L38 -6 L34 6 L24 12 L9 7 L-6 6 Z');
 // Uncurl the index separately so the wrist can settle before the fingertip.
 g.save();g.translate(27,-7);g.rotate(.45*(1-k));
 fill(skin,'M-5 -4 Q4 -5 12 -3 L34 -3 Q40 -2 37 1 L15 3 L0 4 Z');
 fill(light,'M0 -4 L12 -3 L34 -3 L31 -2 L5 -1 Z');
 fill(shadow,'M5 3 L33 1 L14 3.5 L6 4 Z');g.restore();
 fill(shadow,'M19 6 L26 -3 L37 -3 L40 4 L35 10 L30 11 L27 14 L22 12 Z');
 fill(skin,'M24 6 L28 -2 L36 -2 L39 3 L35 8 L32 7 L34 3 L31 2 L29 8 L26 12 L23 10 Z');
 fill(skin,'M10 -5 Q19 -11 23 -8 L34 0 Q35 4 31 4 L22 0 L16 5 Z');
 fill(shadow,'M15 6 L22 -1 L32 4 L23 2 Z');
 g.restore();
}
// Two extended fingers, tucked ring and little fingers. Based on the quill pose.
function quill(){
 fill('#c78087','M-6 -7L11 -8Q18 -14 32 -11L62 -10Q69 -9 66 -6L40 -4L61 0Q65 3 61 4L38 3L32 11Q19 16 12 9L-6 7Z')
 fill('#f3b6ac','M-6 -6L12 -7L31 -9L60 0Q64 2 61 3L37 2L31 10L21 12L12 7L-6 6Z')
 fill('#ffded2','M-6 -7L12 -8Q21 -13 34 -10L62 -10Q68 -9 65 -7L32 -4L26 0Q39 -3 43 2Q46 6 40 5L30 4L21 10L11 6L-6 6Z')
 fill('#ebafa8','M17 8L27 -4L23 5Z')
 fill('#fff0df','M29 -9L58 -9L37 -7Z')
}
for(const [i,j] of joints.entries()){
 const t=j.time??i/30
 if(j.skip)continue
 function q(a,b){const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
 const u=q(.05,.54)*(1-q(1.73,2.16)), drive=q(1.21,1.55)*(1-q(1.62,2.02))
 const raise=q(.04,.31)*(1-q(.42,.74))
 const cuff=q(.04,.29)*(1-q(.43,.75))
 const {ns:S,ne:E,nw:W,fs:F,fe:B,fw:H}=j
 start()
 if(dispatch&&raise>0){
   const a=angle(F,B)-Math.atan2(58,39),b=angle(B,H)
   at(F,a,()=>{
    fill('#594276','M-18 4L15 8L52 47Q58 64 40 64L13 60Z')
    cut(far,'M-30 -30H33L35 31L22 69L-14 64Z',354,193)
   })
   const swing=Math.sin(Math.PI*cuff)
   const tip=[-10+102*cuff+14*swing,61-49*cuff+7*swing]
   const edge=[-19+91*cuff+11*swing,43-56*cuff+6*swing]
   const base=[-5-13*cuff,-28+20*cuff],rim=[33+6*cuff,9-26*cuff]
   at(B,0,()=>fill('#a695b8','M-19 8L4 -47Q56 -1 '+rim+'L'+tip+'Q14 34 -19 8Z'))
   forearm(B,H,false)
   at(B,0,()=>{
    const fold=[rim[0]+(edge[0]-rim[0])*.72,rim[1]+(edge[1]-rim[1])*.72]
    fill('#bbaed0','M'+tip+'Q'+[-38+36*cuff,23+20*cuff]+' '+base+'L6 -49Q14 -19 '+rim+'L'+edge+'Z')
    fill('#fff4eb','M'+tip+'Q'+[-17+23*cuff,6+43*cuff]+' '+base+'L6 -49Q14 -19 '+rim+'L'+edge+'Z')
    if(cuff>.01)fill('#c9bad9','M'+rim+'L'+fold+'L'+[rim[0]-4*cuff,rim[1]+19*cuff]+'Z')
   })
   at(H,0,()=>cut(far,'M-6 -6L3 4L77 -1L76 -54L3 -49Z',431,183))
 }else if(dispatch||t<.066||t>=2.2)g.drawImage(far,0,0,512,768)
 else{

   const a=angle(F,B)-Math.atan2(58,39), b=angle(B,H)
   at(F,a,()=>cut(far,'M-30 -30H33L35 31L20 81L-14 64Z',354,193))
   const lag=q(.12,.61)*(1-q(1.81,2.2))
   const tip=[-10+9*lag-5*drive,61+3*lag+3*drive]
   const along=(x,y)=>[x*Math.cos(b)-y*Math.sin(b),x*Math.sin(b)+y*Math.cos(b)]
   const high=along(47-10*u,-13),low=along(11+21*u,31-18*u)
   const rim=along(54-6*u,15),back=along(10+21*u,35-7*u)
   at(B,0,()=>{
     fill('#594276','M-24 -12L-6 -29L10 -7L-9 28L-22 19Z')
     fill('#b3a6c9','M-14 8L'+high+'Q'+rim+' '+back+'L'+tip+'Z')
   })
   forearm(B,H,false)
   at(B,0,()=>{
     fill('#c4b6d3','M'+tip+'L-19 43Q-21 -4 -6 -29Q8 -23 '+high+'Q'+along(27,-5)+' '+low+'Z')
     fill('#fff4ea','M'+tip+'Q-16 -2 -4 -28Q7 -21 '+high+'Q'+along(26,-3)+' '+low+'Z')
   })
   at(H,(-4*u+8*drive)*rad,()=>cut(far,'M-6 -6L3 4L77 -1L76 -54L3 -49Z',431,183))
 }
 save(i,'far')
 start()
 if(dispatch?(t<.033||t>=.76):(t<.10||t>=2.09))g.drawImage(near,0,0,512,768)
 else{

  const a=angle(S,E)-Math.atan2(94,-28),b=angle(E,W)
  const rotate=(r,x,y)=>[x*Math.cos(r)-y*Math.sin(r),x*Math.sin(r)+y*Math.cos(r)]
  const along=(x,y)=>rotate(b,x,y)
  const lag=dispatch?q(.05,.29)*(1-q(.46,.75)):q(.12,.51)*(1-q(1.77,2.09)), sweep=q(1.30,1.66)*(1-q(1.71,2.04))
  // The purple bell ends on the upper arm. The lining passes behind the forearm.
  const root=rotate(a,-14,11), peak=rotate(a,22,-12), seam=rotate(a,29,-19)
  const tip=dispatch?[-69+95*lag,55+4*lag]:[-69+62*lag-14*sweep,55+24*lag+7*sweep]
  const opening=dispatch?q(.03,.17)*(1-q(.56,.74)):q(.09,.29)*(1-q(1.92,2.09))
  const lip=along(54-6*lag,-10-4*opening-(dispatch?28*(1-opening):0)),inner=along(43+8*opening-7*lag,12)
  const crease=along(61+11*opening,20),fold=inner.map((v,k)=>v*.49+crease[k]*.42+tip[k]*.09)
  const rim=along(78-15*lag,-9),bottom=along(82-23*lag,12+20*lag)
  at(E,0,()=>{
    fill('#ada0c3','M'+root+'L'+seam+'Q'+along(33,-24)+' '+lip+'Q'+rim+' '+bottom+'L'+tip+'Z')
    fill('#9383ab','M'+tip+'Q'+along(48,1)+' '+inner+'L'+lip+'Q'+rim+' '+bottom+'L'+tip+'Z')
  })
  at(S,a,()=>cut(near,'M-29 -38H32L31 81L23 91L-41 105L-69 90Z',260,188))
  forearm(E,W,true)
  at(E,0,()=>{
    fill('#c4b7d6','M'+root+'L'+along(-5,17)+'L'+along(-5,-1)+'L'+peak+'L'+seam+'Q'+along(39,-35+12*opening)+' '+lip+'Q'+along(42,0)+' '+inner+'Q'+along(63+12*opening,17)+' '+tip+'Z')
    fill('#fff4eb','M'+tip+'Q'+[-41+20*lag,29+8*lag]+' '+peak+'Q'+along(34,-14)+' '+lip+'Q'+along(43,-1)+' '+inner+'Q'+crease+' '+tip+'Z')
    fill('#cdbfdc','M'+along(14,9)+'L'+fold+'Q'+along(60,16)+' '+inner+'Z')
  })
  if(dispatch){
   if(t>=.10&&t<.66)pointHand(W,b,q(.09,.28)*(1-q(.44,.65)))
   else at(W,b-Math.atan2(87,-24),()=>cut(near,'M-8 0L7 4L10 67L-28 68Z',208,369))
   at(W,b,()=>{
    g.fillStyle='#ffded2';g.beginPath();g.ellipse(1,0,10,7.4,0,0,Math.PI*2);g.fill()
    g.rotate(-Math.atan2(87,-24))
    cut(near,'M-8 -1Q-2 -1 7 6L9 -5Q0 -10 -5 -10Z',208,369)
   })
  }else{
  const roll=1-q(.10,.33)+q(1.76,2.09)
  const hand=(-30*liftAngle()+5*drive+104*roll)*rad
  function liftAngle(){return q(.31,.58)*(1-q(1.23,1.50))}
  at(W,hand,()=>{
   if(roll>.85){g.rotate(-104*rad);cut(near,'M-13 -4L14 4L10 67L-28 68Z',208,369)}
   else quill()
  })
  }
 }
 save(i,'near')
}
