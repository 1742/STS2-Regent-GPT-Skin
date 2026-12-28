const {pose,hits,add,sub,mul,lerp,mix,polar,step,pulse,sat,D}=require('./motion.cjs')
const {use,group,alpha,poly,path,line,oval,star,actor,createCanvas,ink,white,lilac,violet}=require('./ink.cjs')
const {sin,cos,abs,PI,min,max,exp}=Math
const gold='#edb97c',sun='#ffe0a3',deep='#151020',X=1110,Y=-242
let c
function rnd(i){let n=sin(i*278.113+149)*11334;return n-Math.floor(n)}
function field(y,h,colors){
 const grad=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
 c.fillStyle=grad;c.fillRect(-500,y,2800,h)
}
function glow(x,y,r,tint){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
let bg
function backdrop(){
 if(bg)return bg
 const tmp=c
 bg=createCanvas(3200,1620)
 c=bg.getContext('2d');use(c);c.scale(1.2,1.2);c.translate(435,1060)
 field(-1070,1070,['#100d23','#201738','#624274','#d68b8a'])
 const O=[813,-610]
 glow(...O,550,'#dd9ac444')
 for(let i=0;i<410;i++){
  let x=-282+2300*rnd(i),y=-1030+836*rnd(i+647)
  if(i%17===0)star('#ffe0c4af',[x,y],2,5)
  else oval('#ffeedb85',[x,y],rnd(i+12)*1.1+.25)
 }
 // Occulted violet sun and two tilted celestial tracks
 for(let r of [188,212,349,356,530])oval('#ecb8c362',O,r,r,r===356?2:.85)
 for(let i=0;i<120;i++)line('#edc7c69c',1,add(O,polar(i*3,349)),add(O,polar(i*3,i%5===0?334:344)))
 oval('#ffdbb7',O,157);oval('#2c1c42',add(O,[-8,-9]),152)
 oval('#b58db35f',O,138,138,1)
 oval('#e7b7c98c',O,448,67,1,-.215)
 for(const a of [28,62,115,161,190,215,285,330]){
  let v=add(O,polar(a,212))
  star('#fbd6bf',v,6,10)
 }
 for(let i=0;i<3;i++){
  let b=-290,r=35+i*18
  while(b<2050){
   const y=-258+i*64-82*rnd(b+i*8),col=['#513555','#37264d','#281b40'][i]
   poly(col,[b,-80],[b,y+29],[b+9,y+29],[b+10,y],[b+20,y],[b+23,y-25-rnd(b)*111],[b+27,y],[b+r*.75,y+5],[b+r,y+44],[b+r,-80])
   if(i===1)line('#ffaa8b68',1.6,[b+22,y+26],[b+22,y+54])
   b+=r
  }
 }
 for(let [x,y,sc] of [[-120,-120,1.11],[108,-194,.74],[1525,-194,.74],[1746,-120,1.11]]){
  group([x,y],0,()=>{
   path('#211730','M-68 80 V-40 H-52 V-64 H-31 V-753 H-111 V-1060 H117 V-752 H32 V-65 H53 V-38 H68 V80Z')
   path('#503250','M-34 -740 V-62 H-22 V-718 L0 -619 L22 -718 V-62 H34 V-740Z')
   star('#e7ae94',[0,-351],17,85,.15)
   line('#d8a59b70',1,[0,-564],[0,-120])
   for(let v of [-64,-46,-738])line('#dfa88a86',3,[-53,v],[53,v])
  },sc)
 }
 for(let x of [410,1216]){
  line('#ecb99f73',1,[x,-1040],[x,-464]);star('#ffd4b5',[x,-474],6,24)
  oval('#e1b5a88e',[x,-474],18,28,1)
 }
 // Marble terrace
 field(-128,444,['#493055','#322342','#1a132a','#100d1b'])
 for(let i=-20;i<=20;i++)line('#c69db926',1,[815+i*67,-126],[815+i*340,313])
 for(let y of [-127,-121,-91,-44,55,143,267])line('#edc8d745',1,[-405,y],[2145,y])
 for(let r of [590,635,649,710,722])oval('#e6ac9260',[812,30],r,r*.18,1.4)
 for(let x=130;x<=1600;x+=56)star('#ecc09779',[x,125],5,2)
 c=tmp;use(c);return bg
}
function recoil(t){
 let x=0,y=0,a=0
 for(let i=0;i<3;i++){
  let f=t-hits[i]
  if(f<0)continue
  let v=sin(min(PI,f*.184))*exp(-f*.047)
  x+=v*[71,37,116][i];y+=v*[19,-65,12][i];a+=v*[22,-28,42][i]
 }
 return [x,y,a]
}
function target(t){
 const [dx,dy,a]=recoil(t),alive=1-step(t,156,173),w=sin(t*.087)*5
 alpha(alive,()=>oval('#0b08175e',[X+dx,0],118,13))
 const impact=hits.some(k=>t>=k&&t<k+2)
 group([X+dx,Y+dy+w],a,()=>{
  const pulse=step(t,151,164),glint=impact?'#fff9ed':gold
  alpha(alive,()=>{
   glow(0,0,196,impact?'#ffd4a697':'#ffac630c')
   for(let r of [98,113,122])oval('#f3c790be',[0,0],r,r,1.3)
   for(let i=0;i<60;i++){
    let q=i*6+t*.58
    line(glint,i%5?1:2,polar(q,114),polar(q,i%5?119:125))
   }
  })
  // Six independently suspended plates break away from the core at the third contact.
  for(let i=0;i<6;i++){
   const j=t-151,k=max(0,j),z=(i*60-90)+sin(.056*t)*7
   const v=polar(z,95+sin(t*.12+i)*4+min(k,25)*(4+rnd(i)*4))
   v[1]+=.16*k*k-2*k
   alpha(1-step(j,16,36+rnd(i)*13),()=>group(v,z+90+k*6*(i%2?1:-1),()=>{
    path('#1b1428','M0 -63 L38 -7 L29 20 L0 42 L-29 20 L-38 -7Z')
    path(glint,'M0 -63 L38 -7 L29 20 L0 42 L-29 20 L-38 -7Z',2.5)
    path('#654055','M0 -56 L-31 -6 L0 18Z')
    path('#ab6c62','M0 -56 L31 -6 L0 18Z')
    path(glint,'M0 -56 L13 -15 L0 9 L-13 -15Z')
    star('#6b4051',[0,-13],7,17)
    path(gold,'M-27 10 L0 25 L27 10 L0 36Z')
   },.81,i%3===0?1.22:.86))
  }
  alpha(1-step(t,153,160),()=>{
   oval(deep,[0,0],62);oval(glint,[0,0],59,59,3);oval('#945661',[0,0],50,50,2)
   star(gold,[0,0],53,53,.39,t*.55)
   star(ink,[0,0],44,44,.39,t*.55)
   star(impact?'#fff':sun,[0,0],25,35,.32)
   glow(0,0,49,'#ffb5694a')
  })
 })
}
function streak(t){
 for(const [from,to,x,y,n] of [[60,69,371,739,1],[191,202,799,360,-1]]){
  alpha(pulse(t,from,from+3,to-2,to+6),()=>{
   for(let i=0;i<17;i++){
    let v=rnd(i+872),dy=-224+(v-.5)*229
    let u=(t-from)/(to-from)
    let a=mix(x,y,sat(u*.95-.41*rnd(i))),b=mix(x,y,sat(u+.57*rnd(99+i)))
    poly(i%3===1?'#e3cfffc9':'#9f4dffa1',[a,dy],[b,dy-8*n],[a-96*n,dy+2+v*5])
   }
   for(let b of [x,y]){
    let h=231*pulse(t,from,from+3,to-2,to+6)
    let v=[b,-223]
    star('#af5dff',v,13,h,.09,24)
    line('#f2daff',1.8,add(v,polar(-66,h)),add(v,polar(114,h)))
   }
  })
 }
}
function trails(t){
 // Edges sampled from the same moving grips used to draw the two blades.
 for(let [i,on,off] of [[1,71,84],[0,100,114],[1,145,161],[0,145,161]]){
  if(t<on||t>off+6)continue
  const a=[],b=[],m=[]
  for(let j=0;j<=36;j++){
   let u=j/36,l=pose(max(on,t-5.5+5.5*u)).limbs[i]
   a.push(l.tip);b.push(lerp(l.tip,l.hand,u*.85));m.push(lerp(l.tip,l.hand,.08*u))
  }
  alpha(pulse(t,on,on+3,off-4,off+3),()=>{
   poly('#8831fa63',...a,...b.reverse())
   poly('#dbacffd6',...a,...m.reverse())
   line('#f6dfff',1.6,...a)
  })
 }
}
function theorem(t){
 // Two mirror axes intersect at the target. Draw the image of the incident ray.
 const opacity=pulse(t,126,142,151,165)
 if(!opacity)return
 const center=[X,Y],k=step(t,126,150)
 group(center,0,()=>alpha(opacity,()=>{
  const a=41+38*(1-k),b=-26-38*(1-k),r=158+10*(1-k)
  oval('#cf9bff90',[0,0],r,r,.9)
  for(const theta of [a,b]){
   const p=polar(theta,r),q=mul(p,-1)
   line('#d7baffac',1.2,p,q)
   for(let v of [p,q]){
    oval('#c398ff',v,5,5,1.5);star('#ffffff',v,2.6)
   }
  }
  const left=polar(a+180,r),right=polar(b+180,r)
  line('#c69cfaab',1,left,right)
  for(let i=0;i<3;i++){
   let theta=b+2*i*(a-b)
   const v=polar(theta,r)
   star('#d6b6ff',v,i===2?7:3,i===2?7:3)
   c.strokeStyle='#d6a2ff';c.lineWidth=1.2;c.beginPath()
   c.arc(0,0,129-i*5,b*D,theta*D);c.stroke()
  }
 }))
}
function contact(t){
 for(let i=0;i<3;i++){
  let j=t-hits[i];if(j<0||j>42)continue
  let v=[X,Y+sin(hits[i]*.087)*5],a=[11,-25,41][i],n=i===2?2:1
  for(let b=0;b<n;b++){
   const q=b?-26:a
   alpha((1-step(j,2,12)),()=>{
    group(v,q,()=>{
     const l=241+j*14
     poly('#b86bff',[-l*.57,0],[0,-11],[l,0],[0,7])
     poly('#fff1ff',[-l*.59,0],[0,-4],[l*.88,0],[0,3])
    })
   })
  }
  alpha(1-step(j,1,8),()=>{
   glow(...v,132,'#eabeffae');star('#ffefff',v,34*n,69*n,.2,16-j*4)
  })
  alpha(1-step(j,1,16),()=>oval('#ffe6fe',v,23+8*j,18+8*j,max(.6,3-j*.2)))
  for(let k=0;k<21*n;k++){
   let h=rnd(k+68),u=j/(13+rnd(k+145)*26),angle=360*rnd(331+k)
   if(u>=1)continue
   let s=polar(angle,31+(1-(1-u)**3)*(43+h*202)),w=add(v,[s[0],s[1]+j*j*.07])
   if(w[1]>0)continue
   let col=k%3===0?sun:k%3===1?'#e4c8ff':'#ad6afa'
   alpha(1-u,()=>group(w,angle+j*.8,()=>poly(col,[-36*h*(1-u),0],[0,-1-h*2],[9,0],[0,h*2])))
  }
 }
}
let layer
function render(ctx,t,{clean=false,fixed=false,nosword=false}={}){
 c=ctx;use(c)
 const W=c.canvas.width,H=c.canvas.height,p=pose(t)
 const focus=fixed?0:pulse(t,43,79,175,215)
 const rise=pulse(t,94,119,143,159)
 const power=fixed?.87:1+.16*focus-.25*rise-.10*pulse(t,48,68,75,91)
 const cx=800+focus*118,gy=H*(.785+.036*focus+.04*rise)
 let shake=0
 if(!clean)hits.forEach((h,i)=>{if(t>=h)shake+=sin((t-h)*2.5)*exp(-(t-h)*.31)*(i===2?9:5)})
 c.save();c.translate(W*.5+shake,gy-shake*.45);c.scale(W/1600*power,W/1600*power);c.translate(-cx,0)
 c.drawImage(backdrop(),-435,-1060,3200/1.2,1350)
 for(let i=0;i<50;i++)alpha(.25+.21*sin(t*.049+i),()=>star('#fbd7b4',[rnd(i+874)*1700,(rnd(i+42)*820+t*(.26+rnd(i)*.43))%820-820],1.5,3))
 target(t)
 const visible=1-pulse(t,61,63,65,67)-pulse(t,192,194,196,199)
 const cast=1-.67*pulse(t,116,130,135,150)
 alpha(visible*cast,()=>{
  oval('#110d2280',[p.H[0],2],145,13)
  for(let l of p.limbs)alpha(1-step(-l.foot[1],47,131),()=>oval('#130e21b8',[l.foot[0],0],40,5))
 })
 if(!clean){
  for(let i of hits)alpha(.14*pulse(t,i-4,i,i+1,i+10),()=>{c.fillStyle='#1a0b2a';c.fillRect(-435,-1060,2666,1350)})
  streak(t)
  if(t>66&&t<161||t>198&&t<205){
   let amount=pulse(t,67,69,71,75)+pulse(t,112,124,143,149)*.55+pulse(t,198,199,201,205)
   for(let j of [6,3])if(amount>0){
    let a=pose(t-j)
    if(!layer)layer=createCanvas(1024,1024)
    const fx=layer.getContext('2d')
    fx.clearRect(0,0,1024,1024);fx.save();fx.translate(512-a.H[0],870)
    actor(fx,a,{nosword:true});fx.restore();use(c)
    alpha(amount*(j===6?.09:.16),()=>c.drawImage(layer,a.H[0]-512,-870))
   }
  }
  theorem(t)
  trails(t)
 }
 if(visible===1)actor(c,p,{nosword})
 else if(visible>0){
  if(!layer)layer=createCanvas(1024,1024)
  const fx=layer.getContext('2d')
  fx.clearRect(0,0,1024,1024);fx.save();fx.translate(512-p.H[0],870)
  actor(fx,p,{nosword});fx.restore();use(c)
  alpha(visible,()=>c.drawImage(layer,p.H[0]-512,-870))
 }
 if(!clean)contact(t)
 c.restore()
}
module.exports={render}
