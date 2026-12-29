'use strict'
// G3 in source coordinates. The cuffs, hands and swords are two rigid attachments.
// Their masks and the skin weights are identical for all four materials.
const idleRig=(()=>{
 const parts={},background={},output={},pad=48
 const torso=surface(1024,1536),uv=surface(512,768)
 const low='M125 805L151 776L174 777L187 787L200 768L235 695L332 701L303 809L326 810L304 869L315 880Q340 900 358 888'
 const high='M633 478L655 490L655 421L787 414L1040 1194L970 1310L828 1039L723 685L672 610L625 585Z'
 // Measured contours. Keep the one-pixel dark edge across the black panels.
 const edges=[[358,888,946],[360,896,948],[365,907,951],[370,914,955],[375,919,958],[380,923,961],[390,931,968],[400,938,974],[420,953,988],[440,968,1002],[460,982,1015],[480,997,1029],[500,1012,1043],[520,1027,1056],[540,1042,1069],[560,1056,1083],[580,1071,1096],[600,1085,1110],[620,1099,1123],[640,1114,1136],[660,1128,1150],[680,1142,1164],[700,1157,1177],[710,1164,1184],[720,1171,1191],[730,1178,1198],[740,1186,1204],[762,1198,1218]]
 const bladeMask=new Path2D(low+edges.slice(1).map(([x,y])=>'L'+x+' '+y).join('')+
  'L978 1310L963 1370'+edges.slice().reverse().map(([x,,y])=>'L'+x+' '+y).join('')+'Q336 931 319 937Q325 911 300 904L283 897L234 937L260 877L200 859Z')
 function separate(original){
  const g=torso
  g.clearRect(0,0,1024,1536);g.drawImage(original,0,0)
  const cut=(path,x,y,w,h)=>{
   const s=surface(w/2,h/2,1)
   s.scale(.5,.5)
   s.translate(-x,-y);s.clip(path);s.drawImage(original,0,0)
   g.save();g.globalCompositeOperation='destination-out';g.fill(path);g.restore()
   return {pic:s.canvas,x,y,w,h}
  }
  const near=cut(bladeMask,120,680,842,682),far=cut(new Path2D(high),600,412,424,878)
  const samples=g.getImageData(0,0,1024,1536).data
  // Continue the flat-colour panels only inside the occlusion. The blade can
  // now swing clear of the dress without dragging the thigh or the star.
  function patch(x,y,path){
   const i=(y*1024+x)*4
   g.fillStyle='rgb('+samples.slice(i,i+3).join(',')+')'
   g.fill(new Path2D(path))
  }
  const saved=g.getImageData(0,0,1024,1536)
  g.clearRect(0,0,1024,1536)
  patch(225,957,'M221 915L316 887L317 960H220Z')
  patch(303,940,'M322 840L396 882L340 980H275Z')
  patch(380,911,'M341 832L560 824L388 1020H282Z')
  patch(431,948,'M308 1071L453 911L409 1032Z')
  patch(358,1025,'M277 1062L400 952L360 1070Z')
  patch(477,1102,'M435 950L633 1022L631 1190H450Z')
  patch(445,1048,'M435 953L477 959L450 1080H402Z')
  patch(546,990,'M504 899Q546 1038 496 1160H558L582 920Z')
  patch(649,1155,'M634 1089L703 1104L713 1216L615 1199Q636 1152 634 1089Z')
  patch(718,1156,'M708 1162L722 1147L745 1231H715Z')
  const repair=g.getImageData(0,0,1024,1536).data
  g.clearRect(0,0,1024,1536)
  g.lineWidth=3;g.fill(bladeMask);g.stroke(bladeMask)
  const mask=g.getImageData(0,0,1024,1536).data
  for(let y=862;y<1220;y++)for(let x=224;x<751;x++){
   const j=(y*1024+x)*4
   if(mask[j+3]&&y>876+(x-282)*.703-52){
    for(let k=0;k<4;k++)saved.data[j+k]=repair[j+k]
   }
  }
  g.putImageData(saved,0,0)
  // Overlap the original black sleeve by four pixels on each side of the cut.
  g.drawImage(original,245,688,86,15,245,688,86,15)
  g.drawImage(original,613,486,19,68,613,486,19,68)
  uv.clearRect(0,0,512,768);uv.drawImage(g.canvas,0,0,512,768)
  return {near,far,tex:uv.getImageData(0,0,512,768).data}
 }
 const deg=Math.PI/180
 function joint(parent,x,y,angle=0,dx=0,dy=0){
  const [u,v]=point(parent,x,y),a=parent.a+angle*deg,c=Math.cos(a),s=Math.sin(a)
  return {a,c,s,x:u+dx-c*x+s*y,y:v+dy-s*x-c*y}
 }
 function point(m,x,y){return [m.c*x-m.s*y+m.x,m.s*x+m.c*y+m.y]}
 function pose(f){
  const track=(n,delay=0)=>{
   const t=((f-delay)*2/3%480+480)%480,i=Math.floor(t),q=lordIdle[n]
   return (q[i]+(t-i)*(q[(i+1)%480]-q[i]))*.0001
  }
  const root={x:0,y:0,c:1,s:0,a:0},b={root}
  b.hip=joint(root,480,640,0,track('hipx')*1.03,-(track('hipy')+3)*1.35)
  b.chest=joint(b.hip,480,638,-track('spine')-.82*track('chest'),track('chestx'),-track('chesty')*1.68)
  b.head=joint(b.chest,489,345,-track('neck')-track('head'),0,-track('necky'))
  b.upper=joint(b.chest,403,421,-.8*track('near_upper'))
  b.lower=joint(b.upper,338,588,-.83*track('near_elbow'))
  b.arm=joint(b.chest,556,436,-.79*track('far_upper'))
  b.fore=joint(b.arm,585,524,-.86*track('far_elbow'))
  // Absolute wrist pitch limits the tip excursion while the elbows breathe.
  b.near=joint(b.lower,260,758,-b.lower.a/deg+.35*b.chest.a/deg-.84*track('near_hand',4))
  b.far=joint(b.fore,660,528,-b.fore.a/deg+.42*b.chest.a/deg-.56*track('far_hand',5))
  let prev=b.head
  for(const [i,[x,y]] of [[412,246],[328,337],[227,454],[135,595]].entries()){
   prev=b['h'+i]=joint(prev,x,y,-.78*track('hair'+(i+1)))
  }
  for(const [n,k] of [['left','front'],['right','rear']]){
   b[n]=joint(b.hip,480,685,-track(n+'_panel')*.86,track(k+'_foldsx')*.62,-track(k+'_foldsy')*.6)
  }
  prev=b.left
  for(const [i,[x,y]] of [[290,946],[178,1045],[92,1165],[83,1300]].entries()){
   prev=b['t'+i]=joint(prev,x,y,-1.4*track('tail'+(i+1)))
  }
  return b
 }

 // Piecewise skin weights in bind space. Fade dress motion out on the boot trim.
 function weights(x,y){
  const m={}
  const ramp=(a,b,q)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
  function blend(n,v){for(const k in m)m[k]*=1-v;m[n]=(m[n]||0)+v}
  blend('hip',1)
  if(y<780){
   blend('chest',ramp(632,445,y))
   blend('head',ramp(390,306,y))
   const arm=ramp(570,623,x)*ramp(445,496,y)*ramp(650,566,y)
   blend('arm',arm);blend('fore',arm*ramp(566,620,x));blend('far',arm*ramp(573,610,x))
   const sleeve=ramp(450,349,x)*ramp(408,530,y)*ramp(795,722,y)
   blend('upper',sleeve);blend('lower',sleeve*ramp(515,646,y))
   blend('near',ramp(592,681,y)*ramp(797,735,y)*ramp(353,319,x)*ramp(194,254,x))
   const hair=ramp(460,331,x)*ramp(115,252,y)*ramp(336,199,x+Math.max(0,y-568)*.49)
   const loose=ramp(293,146,x)*ramp(607,788,y)
   const flow=(434-x)*.62+(y-236)*.79
   for(let i=0;i<4;i++)blend('h'+i,Math.max(hair,loose)*ramp(i*147-43,i*147+135,flow))
  }
  if(y>=780&&x<214&&y<848)blend('h3',1)
  if(y>689&&!(y<848&&x<335)){
   const left=ramp(438,327,x),right=ramp(555,650,x)
   blend('root',ramp(771,1272,y))
   const wind=ramp(710,1235,y)
   blend('left',left*wind);blend('right',right*wind)
   const tail=ramp(909,1090,y)*ramp(280,115,x)
   const distance=(y-905)+.55*Math.max(0,280-x)
   for(let i=0;i<4;i++)blend('t'+i,tail*ramp(130*i,130*i+140,distance))
   blend('root',ramp(1176,1320,y)*ramp(314,381,x)*ramp(715,608+44*ramp(1360,1430,y),x))
  }
  return Object.entries(m).filter(([,w])=>w>.00001)
 }
 // CPU textured mesh. Use shared edge coordinates and bilinear sampling instead of
 // separately antialiased clip paths, which leave hairline seams between triangles.
 const canvas=surface(512+pad*2,768+pad*2),W=canvas.canvas.width
 const buffer=canvas.createImageData(W,canvas.canvas.height),dst=buffer.data
 const nodes=[],faces=[]
 function mesh(){
  const step=16,stride=1024/step+1
  for(let y=0;y<=1536;y+=step)for(let x=0;x<=1024;x+=step){
   const n=nodes.length
   nodes.push({x,y,links:weights(x,y)})
   if(x&&y&&x<=800){
    const a=nodes[n-stride-1],b=nodes[n-stride],c=nodes[n],d=nodes[n-1]
    const tex=parts.G.tex
    let visible=false
    for(let j=(y-step)/2;j<y/2&&!visible;j++)for(let i=(x-step)/2;i<x/2;i++)if(tex[(j*512+i)*4+3]>18){visible=true;break}
    if(visible)faces.push([a,b,c],[c,d,a])
   }
  }
 }
 function skin(bones){
  for(const v of nodes){
   let X=0,Y=0
   for(const [n,w] of v.links){
    const m=bones[n]
    X+=(m.c*v.x-m.s*v.y+m.x)*w;Y+=(m.s*v.x+m.c*v.y+m.y)*w
   }
   v.u=X*.5+pad;v.v=Y*.5+pad
  }
 }
 function triangle(tex,a,b,c){
  const x=b.u-a.u,y=b.v-a.v,z=c.u-a.u,w=c.v-a.v,det=x*w-y*z
  if(det<=0)throw Error('fold at '+a.x+','+a.y)
  const iz=.5/det,ux=((b.x-a.x)*w-(c.x-a.x)*y)*iz,uy=((c.x-a.x)*x-(b.x-a.x)*z)*iz
  const vx=((b.y-a.y)*w-(c.y-a.y)*y)*iz,vy=((c.y-a.y)*x-(b.y-a.y)*z)*iz
  let p=a,q=b,r=c
  if(p.v>q.v){p=b;q=a}
  if(q.v>r.v){r=q;q=c}
  if(p.v>q.v){const t=q;q=p;p=t}
  const top=Math.ceil(p.v-.5),end=Math.ceil(r.v-.5)
  for(let j=top;j<end;j++){
   const h=j+.5
   const l=p.u+(r.u-p.u)*(h-p.v)/(r.v-p.v)
   const t=h<q.v?p:r,k=t.u+(q.u-t.u)*(h-t.v)/(q.v-t.v)
   const start=Math.ceil(Math.min(l,k)-.5),stop=Math.ceil(Math.max(l,k)-.5)
   let u=a.x*.5-.5+(start+.5-a.u)*ux+(h-a.v)*uy,v=a.y*.5-.5+(start+.5-a.u)*vx+(h-a.v)*vy
   for(let i=start;i<stop;i++,u+=ux,v+=vx){
    const xx=Math.floor(u),yy=Math.floor(v)
    if(xx<0||xx>510||yy<0||yy>766)continue
    const m=4*(yy*512+xx),o=4*(j*W+i),fx=u-xx,fy=v-yy
    const A=(1-fx)*(1-fy)*tex[m+3],B=fx*(1-fy)*tex[m+7],C=(1-fx)*fy*tex[m+2051],D=fx*fy*tex[m+2055],alpha=A+B+C+D
    if(alpha<.5)continue
    dst[o+3]=alpha
    for(let n=0;n<3;n++)dst[o+n]=(tex[m+n]*A+tex[m+n+4]*B+tex[m+n+2048]*C+tex[m+n+2052]*D)/alpha
   }
  }
 }
 const reflection=surface(220,240,R)
 reflection.translate(110,120)
 let last=-1,bones
 function bladeAxes(){
  return [['near',282,875,930,1333],['far',751,593,1007,1255]].map(([n,x,y,tx,ty],k)=>{
   const [u,v]=point(bones[n],x,y),[p,q]=point(bones[n],tx,ty)
   return [(u-479)*scale,(v-743.5)*scale,(p-479)*scale,(q-743.5)*scale,k*7]
  })
 }
 function draw(g,id){
  const p=parts[id]
  dst.fill(0)
  for(const t of faces)triangle(p.tex,t[0],t[1],t[2])
  canvas.putImageData(buffer,0,0)
  g.save();g.scale(scale,scale);g.translate(-479,-743.5)
  g.drawImage(canvas.canvas,-pad*2,-pad*2,W*2,canvas.canvas.height*2)
  for(const n of ['far','near']){
   const {c,s,x,y}=bones[n]
   g.save();g.transform(c,s,-s,c,x,y);g.drawImage(p[n].pic,p[n].x,p[n].y,p[n].w,p[n].h);g.restore()
  }
  g.restore()
 }
 function setPose(f){
  if(last!==f){bones=pose(f);skin(bones);last=f}
 }
 function cutout(id,f){
  setPose(f)
  reflection.clearRect(-110,-120,220,240);draw(reflection,id)
  return reflection.canvas
 }
 function render(id,f){
  setPose(f)
  const key=floor+id
  if(!background[key]){
   const g=surface(364,262,R);g.translate(182,150)
   g.drawImage(worlds[floor],-320,-anchor,1280,720)
   ellipse(g,0,102.5,58,7,'#0b071d77')
   if(id==='A')mirror(g,worlds[floor],false)
   else if(spaceFns[id])g.drawImage(spacePlate(id,floor),-176,-146,352,288)
   background[key]=g.canvas
  }
  const g=output[id]??=surface(364,262,R)
  if(g.stamp===key+f)return g.canvas
  g.stamp=key+f;g.drawImage(background[key],0,0,364,262)
  g.save();g.translate(182,150)
  if(id==='A'){
   const s=reflection
   s.clearRect(-110,-120,220,240);draw(s,id)
   for(let i=0;i<mirrorFacets.length;i++)clip(g,mirrorFacets[i],()=>{
    g.globalAlpha=.46;g.translate(i<3?-85:94,-4);g.scale(-.85,.85)
    g.drawImage(s.canvas,-110,-120,220,240)
   })
   g.drawImage(s.canvas,-110,-120,220,240)
  }else draw(g,id)
  if(id==='A')for(const [x,y] of bladeAxes())star(g,x,y,5,'#fff')
  if(id==='D')for(const [x,y,w,h,dx] of [[-49,-72,78,3,6],[-61,0,99,3,-8],[-60,43,116,5,8]]){
   g.drawImage(g.canvas,(x+182)*R,(y+150)*R,w*R,h*R,x+dx,y,w,h)
   g.fillStyle='#2bffff';g.fillRect(x+dx,y,w*.24,.8)
  }
  g.restore()
  return g.canvas
 }
 function init(){
  // In the flattened study a broad diagonal colour test also caught the lining.
  // Bind that colour to the blade mask so the skirt retains no stationary stripe.
  const source={}
  torso.fill(bladeMask)
  initPaint(source,torso.getImageData(0,0,1024,1536).data)
  for(const id of 'GABD')parts[id]=separate(source[id])
  mesh()
 }
 return {init,render,cutout,bladeAxes,pose,skin,nodes,faces}
})()
