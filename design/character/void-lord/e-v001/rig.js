'use strict'
// E bind space, origin at the top left of the 1024 x 1536 illustration.
// The pose sampler and bilinear triangle rasterizer follow G3's idle rig.
const rig=(()=>{
 const pad=48,W=512+2*pad,canvas=surface(W,768+2*pad)
 const buffer=canvas.createImageData(W,canvas.canvas.height),dst=buffer.data
 const parts={},nodes=[],faces=[],px=205/1513
 // Register on both boots, not the extent of the flowing fabric.
 const fit={E:[506,12,1525],D:[504,12,1523]}
 function bind(id){
  if(window.flatLord)return flatLord.bind(art.E2)
  const [ox,top,foot]=fit[id],k=1513/(foot-top)
  const c=surface(1024,1536)
  c.drawImage(art[id],506-ox*k,1525-foot*k,1024*k,1536*k)
  // Split the lower sleeve from the tail. The opening between the fingers
  // reveals a small continuation of the white dorsal plate on E.
  const outline=new Path2D('M335 683 L407 711 L380 801 L347 838 L338 875 L324 898 L316 920 L297 923 L267 882 L259 807 Z')
  const hand=surface(190,260);hand.translate(-240,-678)
  hand.clip(outline);hand.drawImage(c.canvas,0,0)
  c.save();c.globalCompositeOperation='destination-out';c.fill(outline);c.restore()
  c.save();c.clip(outline)
  const y=873
  c.fillStyle='#fff';c.strokeStyle='#08080a';c.lineWidth=3
  c.beginPath();c.moveTo(252,y-3);c.quadraticCurveTo(314,y+9,350,y)
  c.lineTo(350,924);c.lineTo(255,935);c.closePath();c.fill();c.stroke()
  c.beginPath();c.moveTo(245,888);c.quadraticCurveTo(320,930,345,896);c.stroke()
  c.restore()
  // Overlap the black forearm at the join.
  c.save();c.clip(outline);c.fillStyle='#030305';c.fill(new Path2D('M366 679L413 685L381 716L351 707Z'));c.restore()
  const tex=surface(512,768);tex.drawImage(c.canvas,0,0,512,768)
  return {tex:tex.getImageData(0,0,512,768).data,hand:hand.canvas,out:surface(240,260,2.5)}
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

  b.hip=joint(root,543,660,0,track('hipx'),-(track('hipy')+3)*1.5)
  b.chest=joint(b.hip,566,636,-track('spine')-.75*track('chest'),track('chestx'),-track('chesty')*1.75)
  b.head=joint(b.chest,572,351,-track('neck')-track('head'),0,-track('necky'))
  b.upper=joint(b.chest,481,441,-.88*track('near_upper'))
  b.lower=joint(b.upper,444,602,-.82*track('near_elbow'))
  b.hand=joint(b.lower,374,693,-.54*track('near_hand',4))
  b.arm=joint(b.chest,666,451,-.92*track('far_upper'))
  b.fore=joint(b.arm,728,561,-.88*track('far_elbow'))
  b.fingers=joint(b.fore,832,625,-.98*track('far_hand',5))
  let parent=b.head
  for(const [i,[x,y]] of [[494,241],[388,370],[265,480],[169,613]].entries()){
   parent=b['h'+i]=joint(parent,x,y,-.85*track('hair'+(i+1),i*2))
  }
  for(const [n,k] of [['left','front'],['right','rear']])
   b[n]=joint(b.hip,541,677,-track(n+'_panel')*.96,track(k+'_foldsx')*.67,-track(k+'_foldsy')*.65)
  parent=b.left
  for(const [i,[x,y]] of [[298,927],[171,985],[79,1103],[58,1307]].entries()){
   parent=b['t'+i]=joint(parent,x,y,-1.22*track('tail'+(i+1)))
  }
  if(gesture)gesture(f,b,joint,point)
  return b
 }
 function weights(x,y){
  const m={hip:1}
  const ramp=(a,b,q)=>{const t=clamp((q-a)/(b-a));return t*t*(3-2*t)}
  function add(n,r){for(const k in m)m[k]*=1-r;m[n]=(m[n]||0)+r}
  add('chest',ramp(658,452,y))
  add('head',ramp(410,323,y))
  const upper=ramp(550,470,x)*ramp(415,536,y)*ramp(845,746,y)*ramp(256,336,x)
  add('upper',upper);add('lower',upper*ramp(536,644,y));add('hand',upper*ramp(635,698,y))
  const far=ramp(652,719,x)*ramp(406,495,y)*ramp(787,676,y)
  add('arm',far);add('fore',far*ramp(518,586,y));add('fingers',far*ramp(762,855,x))
  const locks=ramp(468,333,x+.51*Math.max(0,y-542))*ramp(141,262,y)*ramp(923,819,y)
  const length=(470-x)*.63+(y-235)*.77
  for(let i=0;i<4;i++)add('h'+i,locks*ramp(154*i-40,154*i+157,length))
  add('root',ramp(754,1294,y))
  const flow=ramp(710,1227,y)
  add('left',ramp(471,301,x)*flow);add('right',ramp(565,744,x)*flow)
  const tail=ramp(842,1013,y)*ramp(318,47,x)
  const dist=y-887+.5*Math.max(0,298-x)
  for(let i=0;i<4;i++)add('t'+i,tail*ramp(129*i,129*i+166,dist))
  add('root',ramp(1160,1310,y)*ramp(285,352,x)*ramp(794,679,x))
  return Object.entries(m).filter(([,w])=>w>.000001)
 }
 let gesture
 function init(overlay){
  gesture=overlay
  parts.E=bind('E')
  parts.D=window.flatLord?{...parts.E,out:surface(240,260,2.5)}:bind('D')
  const step=16,stride=65
  for(let y=0;y<=1536;y+=step)for(let x=0;x<=1024;x+=step){
   const n=nodes.length
   nodes.push({x,y,links:weights(x,y)})
   if(!x||!y)continue
   let visible=false
   for(let j=(y-step)/2;j<y/2&&!visible;j++)for(let i=(x-step)/2;i<x/2;i++){
    const p=(j*512+i)*4+3
    if(parts.E.tex[p]||parts.D.tex[p]){visible=true;break}
   }
   if(visible){
    const a=nodes[n-stride-1],b=nodes[n-stride],c=nodes[n],d=nodes[n-1]
    faces.push([a,b,c],[c,d,a])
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

 let last=-1,bones
 function sprite(id,f){
  const p=parts[id]
  if(p.frame===f)return p.out.canvas
  if(last!==f){bones=pose(f);skin(bones);last=f}
  dst.fill(0)
  for(const t of faces)triangle(p.tex,t[0],t[1],t[2])
  canvas.putImageData(buffer,0,0)
  const g=p.out
  g.clearRect(0,0,240,260)
  g.save();g.translate(120,235);g.scale(px,px);g.translate(-506,-1525)
  g.drawImage(canvas.canvas,-pad*2,-pad*2,W*2,canvas.canvas.height*2)
  const m=bones.hand
  g.transform(m.c,m.s,-m.s,m.c,m.x,m.y)
  g.drawImage(p.hand,240,678)
  g.restore()
  p.frame=f
  return g.canvas
 }
 return {init,sprite,nodes,faces,pose,skin}
})()
