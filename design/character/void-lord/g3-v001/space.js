'use strict'
function poly(g,pts,c,w=0){
 g.beginPath();g.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
 if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}
}
function ellipse(g,x,y,w,h,c,l=0,a=0){
 g.beginPath();g.ellipse(x,y,w,h,a,0,TAU)
 if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function glow(g,x,y,r,c){
 const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00')
 g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)
}
function star(g,x,y,r,c,t=1){
 g.save();g.translate(x,y);g.scale(t,1)
 poly(g,[0,-r,r*.16,-r*.18,r*.83,0,r*.16,r*.18,0,r,-r*.16,r*.18,-r*.83,0,-r*.16,-r*.18],c)
 g.restore()
}
function clip(g,pts,f){g.save();poly(g,pts,'#0000');g.clip();f();g.restore()}
function blade(g,pts,c,w=1){
 const [x,y,X,Y]=pts,d=Math.hypot(Y-y,X-x),a=(Y-y)/d*w,b=(x-X)/d*w
 poly(g,[x,y,(x+X)*.5+a,(y+Y)*.5+b,X,Y,(x+X)*.5-a,(y+Y)*.5-b],c)
}
function reflect(g,x,y,r){
 g.translate(x,y);g.rotate(r);g.scale(1,-1);g.rotate(-r);g.translate(-x,-y)
}
const mirrorFacets=[
  [-125,-100,-40,-85,63,82,-108,-37],
  [-112,-58,58,67,-88,36],
  [-78,43,37,57,-42,90],
  [-31,-126,29,-91,76,72],
  [38,-91,116,-45,78,63],
  [126,-41,85,58,121,29]]
function mirror(g,world,ghosts=true){
 // Each mirror is parallel to a G3 blade, the two-reflection field uses the actual blade axes.
 const a=Math.atan2(1331-875,928-282),b=Math.atan2(1252-593,1005-751)
 const left=(-27.9),right=38.5,ma=Math.tan(a),mb=Math.tan(b)
 const ix=(18.6+21.3-left*ma+right*mb)/(mb-ma),iy=18.6+ma*(ix-left)
 glow(g,-8,-18,127,'#4b12ffb8')
 const facets=mirrorFacets
 for(let i=0;i<facets.length;i++){
  const v=facets[i]
  poly(g,v,'#0b0321')
  clip(g,v,()=>{
   g.save()
   if(i<4)reflect(g,-27.9,18.6,a)
   if(i>=2)reflect(g,38.5,-21.3,b)
   g.filter='grayscale(100%) invert(100%) contrast(160%)'
   g.globalAlpha=.64;g.drawImage(world,-320,-anchor);g.restore()
   g.globalCompositeOperation='source-over'
   poly(g,v,['#260454df','#20005775','#7338fcc2','#0b0620ec','#3f07b8bd','#1309306e'][i])
   if(ghosts){g.save();g.globalAlpha=.46;g.translate(i<3?-85:94,-4);g.scale(-.85,.85);actor(g,'A');g.restore()}
   for(let k=-9;k<10;k++)poly(g,[-145,k*13-41,135,k*13+65],'#c198ff44',.43)
  })
  poly(g,v.concat(v.slice(0,2)),i%2?'#ab73ff':'#e6d6ff',.82)
 }
 const rand=random(49)
 for(let i=0;i<35;i++){
  const x=(rand()*63+67)*(i%2?1:-1),y=rand()*144-96,h=rand()*17+4
  g.save();g.translate(x,y);g.rotate((i%2?-.18:.15)+rand())
  poly(g,[0,0,h*.35,-h*.2,h*.48,-h],['#ae83ff','#8251fe','#f7f4ff','#261353'][i%4]);g.restore()
 }
 blade(g,[-127,iy+ma*(-127-ix),ix,iy],'#f6e9ff',1.1);blade(g,[ix+(-126-iy)/mb,-126,ix,iy],'#d8baff',1.3)
 star(g,ix,iy,3.6,'#fdf2ff')
 blade(g,[-114,81,136,-60],'#ac6fff',.65)
 star(g,104,-41,8,'#fff')
}
function gaze(g){
 glow(g,10,-30,114,'#e07700b0')
 g.save();g.translate(0,-55);g.rotate(-.14)
 const slit=[-149,15,-86,-17,-107,-18,-23,-29,102,-39,78,-32,156,-37,95,0,124,1,63,16,-123,37,-91,21]
 poly(g,slit,'#ffd573')
 g.scale(.994,.94);poly(g,slit,'#0b0712')
 clip(g,slit,()=>{
  // A single eye from the existing divine hover illustration. Keep the second eye hidden.
  g.save();g.translate(134,-7);g.scale(-1,1);g.rotate(.07)
  g.filter='grayscale(100%) invert(100%) contrast(175%)'
  g.drawImage(art.eye,345,82,218,152,-4,-54,146,102);g.restore()
  g.save();g.globalCompositeOperation='screen'
  glow(g,68,-5,27,'#ff7b00ef');star(g,68,-5,14,'#ffdc5e',.32)
  blade(g,[24,-5,139,-5],'#fff1bc',.78);g.restore()
  for(let i=0;i<18;i++)poly(g,[-112+i*7,-36,-84+i*7,29],'#f3c77977',.6)
 })
 blade(g,[-163,17,82,-53],'#fff3b5',1.4)
 blade(g,[-82,43,157,-16],'#ffcb51',1.1)
 blade(g,[-86,47,121,1],'#fff5b7',.6)
 g.restore()
 const rng=random(8)
 for(let i=0;i<32;i++){
  const x=rng()*232-116,y=68-rng()*132
  g.save();g.translate(x,y);g.rotate(.45)
  const s=1+rng()*5;poly(g,[0,0,s*.6,s*.36,s*.8,-s*1.4],i%2?'#ffd656':'#100815')
  g.restore()
 }
 star(g,-97,-62,8,'#ffde7d');star(g,-67,-77,4,'#fff9db')
}
function fault(g,world){
 const rand=random(287)
 glow(g,-23,-25,135,'#14002ddd')
 for(const [x,c] of [[-23,'#ff1565'],[19,'#11fdff']]){
  g.save();g.translate(x,0);g.globalAlpha=.53
  const s=surface(200,226,R);s.translate(100,113);actor(s,'G')
  s.globalCompositeOperation='source-in';s.fillStyle=c;s.fillRect(-100,-113,200,226)
  for(let y=-103;y<103;){
   const h=1+rand()*13,dx=rand()*27-14
   g.drawImage(s.canvas,0,(y+113)*R,200*R,h*R,-100+dx,y,200,h)
   y+=h+rand()*5
  }
  g.restore()
 }
 for(let i=0;i<34;i++){
  const x=rand()*205-135,y=rand()*187-110,w=rand()*54+3,h=i%5===0?rand()*7+2:rand()*2+.4
  g.fillStyle=['#ff0056','#0ff8fc','#120d23','#dafefa'][i%4];g.fillRect(x,y,w,h)
  if(i%5===0){
   g.save();g.filter='invert(100%)';g.drawImage(world,376+x,anchor+y,w*1.5,h,x,y,w,h);g.restore()
  }
 }
}
const spaceFns={A:mirror,B:gaze,D:fault}
function front(g,id,body){
 if(id==='D'){
  for(const [x,y,w,h,dx] of [[-49,-72,78,3,6],[-61,0,99,3,-8],[-60,43,116,5,8]]){
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(dx,0);actor(g,body);g.restore()
   g.fillStyle='#2bffff';g.fillRect(x+dx,y,w*.24,.8)
  }
 }else if(id==='A'){
  star(g,-28,18,5,'#fff');star(g,39,-21,5,'#fff')
 }
}
