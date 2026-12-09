import {tiles} from './execution-tiles.mjs'
import {sanctuaryPortrait} from './execution-sanctuary.mjs'
// Fixed portrait underneath a breakable impact plate. All times are frames
// from contact at 30 fps. Each shard carries its own piece of the outgoing shot.
export function build({C,c,g,still,regal,bowed,background,rand,S,at,glow,fleck,hero,enemy,cracks,ink,gold,white,X,Y}){
 const W=1280,H=720
 function copy(){
  const a=C(W,H);a.getContext('2d').drawImage(c,0,0);return a
 }
 if(background)sanctuaryPortrait({g,still,regal,bowed,plate:background,glow,fleck})
 else{
 const sky=g.createLinearGradient(0,0,0,H)
 for(const [t,col] of [[0,'#110f2a'],[.52,'#322749'],[.83,'#75506a'],[1,'#ce8962']])sky.addColorStop(t,col)
 g.fillStyle=sky;g.fillRect(0,0,W,H)
 glow(646,422,560,510,'#ffae66',.34)
 for(let j=0;j<110;j++){
  const x=rand(j)*1600-150,y=720-145*x/W+rand(j+4)*130
  glow(x,y,110+rand(j+31)*360,5+rand(j+8)*30,j%2?'#ef9465':'#9f8cfc',.055,-.13)
 }
 for(let j=0;j<165;j++){
  const x=rand(j)*W,y=rand(j+123)*H,r=.4+rand(j+44)**5*1.6
  fleck(x,y,r,r*1.25,0,white,.18+rand(j+35)*.47)
 }
 g.imageSmoothingQuality='high'
 g.drawImage(still,-697,12,still.width*1.1,still.height*1.1)
 }
 const portrait=copy()
 function plate(t){
  const light=S(13,31,t)
  g.fillStyle=gold;g.fillRect(0,0,W,H)
  for(let j=0;j<104;j++){
   const a=rand(j)*6.283,l=310+rand(j+31)*400+6*(t-3)
   fleck(X+Math.cos(a)*l,Y+Math.sin(a)*l,l*.62,rand(j+2)**4*24+1,a,ink,1-.75*S(3,23,t))
  }
  // A dark ground makes the first unlit faults readable before they ignite.
  g.fillStyle=ink;g.beginPath();g.moveTo(0,524)
  for(let x=0;x<=W;x+=16)g.lineTo(x,532+rand(x)*7)
  g.lineTo(W,H);g.lineTo(0,H);g.fill()
  cracks(t,'#704355')
  if(light){
   g.save();g.globalAlpha=light;g.shadowBlur=16;g.shadowColor='#ff7c19'
   cracks(t,gold);g.shadowBlur=5;cracks(t,white);g.restore()
   for(let j=0;j<90;j++){
    let age=t-15-rand(j)*12
    if(age>0)fleck(rand(j+2)*W,548+rand(j+10)*152-age*4,1,2+age*.22,0,white,light)
   }
  }
  hero(t,ink);enemy(0,ink)
  glow(X,Y,540,34,'#ffad29',light)
  glow(X,Y,86,190,'#ffc242',light*.58)
 }
 const pieces=tiles(W,H,rand).map(p=>({...p,start:31+(H-p.y)/47+rand(p.j+19)*2.6}))
 let surface
 function drawPiece({x,y,poly,start,j},t){
  const a=Math.max(0,t-start),h=a*a*(5+rand(j+62)*4)
  if(y-h< -230)return
  at(x+(x-600)*h*.00042,y-h,(rand(j+11)-.5)*a*.14,1,()=>{
   g.scale(1.004,1.004*Math.max(.16,1-a*.046))
   g.beginPath();for(const [u,v] of poly)g.lineTo(u-x,v-y);g.closePath()
   if(a>0){g.strokeStyle='#ffcf68';g.lineWidth=3;g.stroke()}
   g.clip();g.drawImage(surface,-x,-y)
  })
 }
 function plume(t){
  const power=S(27,34,t)*(1-S(47,56,t))
  const front=705-Math.max(0,t-31)*46
  // Staggered vents erupt across the floor. Their bases rise with the break.
  for(let j=0;j<68;j++){
   const x=rand(j+310)*1400-60,age=t-27-rand(j+9)*5
   if(age<0)continue
   const y=front-80+rand(j+42)*136
   const h=(75+rand(j+51)**2*410)*S(0,5,age),w=22+rand(j+25)*82
   const a=(x-550)*.00039+(rand(j+14)-.5)*.27
   if(h<1)continue
   glow(x,y-h*.29,w*1.9,h,'#ff7915',power*.55,a)
   at(x,y,a,power,()=>{
    const q=g.createLinearGradient(0,0,0,-h)
    q.addColorStop(0,'#fff9c900');q.addColorStop(.25,'#fffbd3')
    q.addColorStop(.7,'#ffb73bb0');q.addColorStop(1,'#ffbb3300')
    g.fillStyle=q;g.beginPath();g.moveTo(-w,18);g.lineTo(-w*.26,-h*.54)
    g.lineTo(-w*.18,-h*.35);g.lineTo(0,-h);g.lineTo(w*.3,-h*.32);g.lineTo(w,16);g.fill()
   })
   glow(x,y-47,w*1.25,94,white,power*.55)
  }
  glow(X,front-240,66,640,'#fff598',power)
  glow(X,front-280,14,630,white,power)
  glow(640,front-70,1200,155,white,power*.65)
 }
 return t=>{
  if(t<=30){plate(t);if(t>27)plume(t);return}
  if(!surface){plate(31);surface=copy()}
  g.drawImage(portrait,0,0)
  if(t<60){
   for(const piece of pieces)drawPiece(piece,t)
   plume(t)
  }
  for(let j=0;j<580;j++){
   const age=t-30-rand(j+70)*14
   if(age<0||age>32)continue
   const x=rand(j+11)*W,v=13+rand(j+41)*53
   const y=745-age*v+.18*age*age
   const rock=j%6===0,r=rock?4+rand(j+20)*21:1+rand(j+9)*2
   const p=S(0,2,age)*(1-S(10,28,age))*(1-S(49,rock?55:68,t))
   fleck(x+(x-600)*age*.011,y,r,rock?r*.57:r*3,rock?age*.17+j:(x-600)*.00032,rock?ink:white,p)
  }
 }
}
