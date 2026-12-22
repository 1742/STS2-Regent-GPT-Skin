// Open-grid A intro. Render through marquee.py. Tick is the output frame, n follows the original action.
const {createCanvas,loadImage,Path2D}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const path=require('node:path')
const W=1600,H=900,pi=Math.PI,K='#080623',V='#5823ff',L='#bcaaff',A='#ffcf00',C='#ffffff',O='#ec7110'
let tick
let c=createCanvas(1920,1080),g=c.getContext('2d'),stage,actor,art,ghost,starInk,n,variant='A'
const sat=x=>Math.min(1,Math.max(0,x)),sm=x=>x*x*(3-2*x),ease=(a,b)=>sm(sat((n-a)/(b-a))),pop=(a,b)=>1-(1-sat((n-a)/(b-a)))**3
function at(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
function alpha(a,fn){if(a<=0)return;g.save();g.globalAlpha*=a;fn();g.restore()}
function box(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
function line(col,w,x,y,X,Y){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function contour(p){let z=new Path2D();z.moveTo(...p[0]);for(let i=1;i<p.length;i++)z.lineTo(...p[i]);z.closePath();return z}
function fill(cl,p){g.fillStyle=cl;g.fill(p)}
function edge(cl,w,p){g.strokeStyle=cl;g.lineWidth=w;g.stroke(p)}
function poly(col,...p){fill(col,contour(p))}
function disc(cl,x,y,r){g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=cl;g.fill()}
function ring(cl,x,y,r,t){g.beginPath();g.arc(x,y,r,0,2*pi);g.strokeStyle=cl;g.lineWidth=t;g.stroke()}
function diamond(x,y,w,h,col){at(x,y,0,()=>{g.scale(w,h);fill(col,new Path2D('M0 -1 Q.065 -.088 1 0 Q.065 .088 0 1 Q-.065 .088 -1 0 Q-.065 -.088 0 -1'))})}
function tone(cl,x,y,w,h,d,fall=1){g.beginPath();for(let j=0;j<h/d;j++)for(let i=0;i<w/d;i++){let u=x+(i+j%2*.5)*d,v=y+j*d,r=d*.48*(1-fall*j*d/h);g.moveTo(u+r,v);g.arc(u,v,r,0,2*pi)}g.fillStyle=cl;g.fill()}
function text(s,x,y,size,col,font='Georgia',weight=700){g.fillStyle=col;g.font=weight+' '+size+'px "'+font+'"';g.fillText(s,x,y)}
function starSeal(x,y,s,a){
  if(s<=.01)return
  at(x,y,a,()=>{g.scale(s,s)
    let p=contour(Array.from({length:16},(_,i)=>{let a=i*pi/8,r=i%2?31:i%4?65:99;return [Math.cos(a)*r,Math.sin(a)*r]}))
    g.save();g.translate(7,10);edge(K,21,p);g.restore();edge(K,17,p);edge(C,10,p);fill(A,p)
    for(let k=0;k<8;k++)at(0,0,k*pi/4,()=>poly(K,[0,0],[k%2?57:90,0],[27,-11]))
    disc(K,0,0,23);diamond(0,0,19,22,C)
  })
}
function keyplate(src,colour){
 const cv=createCanvas(1024,1536),j=cv.getContext('2d');j.drawImage(src,0,0)
 j.globalCompositeOperation='source-in';j.fillStyle=colour;j.fillRect(0,0,1024,1536)
 return cv
}
function drawActor(x,y,h,bw,outline=6){
 let w=h/1.5
 const draw=(im,dx,dy)=>g.drawImage(im,x-w*.51+dx,y-h+dy,w,h)
 if(outline>0){
   for(let i=0;i<12;i++)draw(ghost,Math.sin(i*pi/6)*outline+9,Math.cos(i*pi/6)*outline+11)
   for(let i=0;i<12;i++)draw(starInk,Math.sin(i*pi/6)*outline,Math.cos(i*pi/6)*outline)
 }
 draw(bw?ghost:actor,0,0)
 if(bw){
    diamond(x+.265*w,y-.654*h,h*.058,h*.083,A)
    diamond(x+.265*w,y-.654*h,h*.022,h*.04,C)
 }
}
function floorGrid(){
 const q=ease(7,13),u=ease(17,24)
 if(!q)return
 at(382,563,-.036*q,()=>{
   g.scale(1,q)
   const project=(x,z)=>[x*z,405*z-66]
   for(let j=0;j<10;j++){
     let z=.078*1.44**(j+sat((tick-8)/31)),zz=z*1.44
     if(z>1.7)break
     for(let i=-16;i<30;i++){
       let x=204*i+60,X=x+204
       if(x*z>1450||X*z<-480)continue
       let p=contour([project(x,z),project(X,z),project(X,zz),project(x,zz)])
       let hot=(i+2*j+50)%9===0
       alpha((hot?.56:.08)*q,()=>fill(hot?A:(i+j)%2?V:K,p))
       edge(hot?C:'#b8baff',1.15+z*1.2,p)
     }
   }
   for(let i=0;i<3;i++)ring(i==1?C:A,0,20,86+i*38+4*(n-8),i===2?4:1.2)
 })
}
function checks(x,y,a,w,h,sz,fg,bg,shift){
 at(x,y,a,()=>{
   box(bg,0,0,w,h)
   g.beginPath();g.rect(0,0,w,h);g.clip()
   for(let j=0;j<h/sz;j++)for(let i=-2;i<w/sz+2;i++)if((i+j)%2)box(fg,i*sz+shift%(sz*2),j*sz,sz+.5,sz+.5)
 })
}
// Each letter gets a local tangent along a receding banner.
function tape(x,y,a,w,slope,ht,str,fc,bc,t,start,weight=700,font='Georgia'){
 if(t<=0)return
 at(x,y,a,()=>{
   let top=d=>ht+d*slope
   let d=w*t
   g.save();g.beginPath();g.rect(0,-460,d,920);g.clip()
   let p=contour([[0,-ht],[w,-top(w)],[w,top(w)],[0,ht]])
   alpha(bc===K?.3:.94,()=>fill(bc,p));edge(C,3,p)
   g.clip(p)
   let pos=start
   for(let ch of str){
     let size=top(pos)*(font==='Georgia'?1.35:1.63)
     g.font=weight+' '+size+'px "'+font+'"'
     let l=g.measureText(ch).width
     at(pos,0,0,()=>{g.transform(1,.53*slope,-.14,1,0,0);text(ch,0,size*.55,size,fc,font,weight)})
     pos+=l+size*.023
   }
   g.restore()
 })
}
function ribbons(){
  let t=pop(8,15),exit=ease(17,22)
  if(variant==='A'){
    at(0,-480*exit,0,()=>{
      tape(390,468,-.286,1730,.085,34,'   GRAND FINALE',K,A,t,116-(n-15)*2)
      tape(383,520,-.112,1620,.022,18,'   /   THE LAST ACT   /   THE LAST ACT   /   THE LAST ACT   /   THE LAST ACT',C,V,pop(10,16),24-5*(n-14),900,'Arial')
      at(367,499,-.62,()=>{g.scale(1,t);checks(0,-52,0,t*1250,60,30,K,C,tick*7)})
      if(tick>=12&&tick<=22){
        const f=(tick-12)/10
        at(390,468,-.286,()=>{
          const d=120+1070*f, h=34+d*.085
          alpha(.24*Math.sin(f*pi),()=>poly(C,[d+14,-h],[d+71,-h-5],[d-35,h-3],[d-92,h-8]))
          bloom(d,-h,85,17,'#ffe879',Math.sin(f*pi)*.93)
          alpha(Math.sin(f*pi),()=>diamond(d,-h,17,33,C))
        })
      }
      if(n>=12)starSeal(1538+40*exit,132-3*(n-14),pop(11,14)*.88,-.28+tick*.05)
    })
    at(0,340*exit,0,()=>{
      tape(370,565,.204,1640,.045,13,'    CURTAIN CALL    /    CURTAIN CALL    /    CURTAIN CALL    /    CURTAIN CALL',A,K,pop(11,16),0,900,'Arial')
      checks(418,643,.31,1000*pop(10,15),64,32,V,C,-tick*7)
    })
  }
}
function zoomActor(){
  let live=ease(7,13),slide=ease(17,22),k=ease(12,18)
  let h=267+live*42+213*k+220*slide
  let x=381-103*k-415*slide,y=613+66*k+182*slide
  if(n<8||n>21)return
  at(x,y,-.06*slide,()=>{
    if(n>=10){
     let radius=pop(9,15)*(100+70*k)
     disc(V,0,-h*.58,radius+8)
     disc(A,0,-h*.58,radius)
     ring(C,0,-h*.58,radius+15,2)
     for(let i=0;i<48;i++)at(0,-h*.58,i*pi/24+tick*.049,()=>box(i%4?C:A,radius+19,-1.5,i%4?8:29,3))
    }
    drawActor(0,0,h,n>=13,live*(6+k*3))
    if(n>14)starSeal(-98,h*-.13,.46*pop(14,17),-.11*n)
  })
}
function scatter(){
  for(let i=0;i<35;i++){
    let a=(i*2.399+n*.006),q=sat((n-10-i%5)*.082),r=q*(400+85*(i%11))
    let x=404+r*1.56*Math.cos(a),y=534+r*.8*Math.sin(a),s=(12+4*(i%7))*Math.sin(q*pi)
    if(x<0||x>W||y<0||y>H||s<.5)continue
    at(x,y,a+n*.09,()=>{
      if(i%4==0)diamond(0,0,s,1.6*s,C)
      else if(i%3==0){box(K,-s,-s,s*2,s*2);box(A,-s+3,-s+3,s*2-6,s*2-6)}
      else poly(i%2?A:L,[-s*.25,-s*.46],[s*1.43,0],[-s*.66,s*.48])
    })
  }
}
const eye=[[424,316],[1400,223],[1326,441],[360,475]]
const sword=[[0,425],[235,425],[258,476],[335,428],[376,299],[413,478],[479,478],[498,448],[518,478],[1600,478],[1600,574],[526,574],[497,609],[468,574],[411,574],[376,782],[339,587],[252,610],[273,766],[0,942]]
function bloom(x,y,w,h,color,power){
 alpha(power,()=>at(x,y,0,()=>{
   g.scale(w,h)
   let grad=g.createRadialGradient(0,0,0,0,0,1)
   grad.addColorStop(0,C);grad.addColorStop(.12,color);grad.addColorStop(1,color+'00')
   g.globalCompositeOperation='screen';box(grad,-1,-1,2,2)
 }))
}
function space(){
 g.drawImage(stage,0,0,W,H)
 if(n<8)return
 let dusk=sm(sat((tick-8)/21))
 alpha(.95*dusk,()=>box(K,0,0,W,H))
 bloom(420,488,1260,560,'#4620ed',dusk*.54)
 bloom(1270,668,1120,550,'#9242ef',dusk*.52)
 alpha(dusk,()=>{
   for(let j=1;j<125;j++){
     let x=(j*517.231+tick*(j%3+1)*.65)%W,y=(j*j*47.367+900-tick*2)%H
     if(j%16)disc(C,x,y,1.2)
     else diamond(x,y,5,8,C)
   }
 })
 alpha(1-.72*ease(17,31),floorGrid)
 alpha(ease(8,15)*.55*(1-ease(17,27)),()=>at(360,550,-.39,()=>{
   tone('#976aff',-150,-637,1090,670,16,.95)
   for(let i=0;i<15;i++)at(0,0,i*pi/7+.023*tick,()=>line(i%2?L:C,1,0,0,1250,0))
 }))
 const beat=n
   n=tick<13?tick:tick<27?13+(tick-13)*4/14:beat
   ribbons()
   n=beat
   scatter();zoomActor()
 bloom(384,492,470,120,'#7abaff',ease(9,14)*(1-ease(14,19))*.68)
 if(n>=19)alpha(ease(18,25),()=>at(420,470,-.45,()=>{
   g.scale(1,.49)
   for(let i=0;i<3;i++){
     let r=238+i*57+5*(n-22)
     ring(i==1?A:C,0,0,r,i==1?3:1.4)
     disc(C,r*Math.cos(n*.12+i*2),r*Math.sin(n*.12+i*2),11)
   }
 }))
}
function portrait(){
 if(n<14)return
 let q=1-ease(19,25),rush=1-pop(13,17)
 let open=ease(19,26),e=eye.map(([x,y],i)=>[x+open*(i===0||i===3?-1240:1070),y+open*(i<2?-630:560)])
 at(882+q*(148+5*(n-17))+1110*rush,390-135*rush,(-.118+rush*.16)*q,()=>{
   g.scale(1+.16*q,1+.16*q);g.translate(-882,-390)
   let cut=contour(e)
   alpha(q,()=>{
     checks(410,437,0,473,42,21,C,V,tick*8)
     poly(A,[491,233],[783,210],[746,281],[455,304])
     at(524,280,-.083,()=>text('L O R D',0,0,40,K,'Arial',900))
     fill(V,cut);edge(V,14,cut);edge(C,6,cut)
   })
   g.clip(cut)
   if(n<25){
     let m=new Path2D()
     m.rect(0,0,W,H);m.addPath(contour(sword));g.clip(m,'evenodd')
   }
   g.drawImage(art,0,0,W,H)
 })
 if(n>=17&&n<25){
   let d=1-pop(16,20),k=1-ease(20,25)
   at(92*k-1590*d,205*k+60*d,-.115*k,()=>{
     g.clip(contour(sword));g.drawImage(art,0,0,W,H)
   })
 }
 let t=sat((n-23)/14),x=1690-1230*t
 bloom(x,515,410,60,'#ffffa1',Math.sin(t*pi)*.82)
 alpha(Math.sin(t*pi),()=>{diamond(x,515,168,75,C);diamond(x,515,45,144,C)})
}
let color
function compose(){
 g.setTransform(1.2,0,0,1.2,0,0)
 let push=sat((n-31)/11)**2.5, z=1+.078*ease(19,37)+1.13*push
 at(886-push*71,390+push*33,0,()=>{
   g.scale(z,z);g.translate(-886,-390)
   space();portrait()
 })
 let light=ease(35,41),y=390+push*33+z*92
 bloom(800,y,2600,18+light*244,'#ffe3fa',light)
 alpha(light*.70,()=>box('#f4ecff',0,0,W,H))
 if(n===41){g.drawImage(color,0,0,W,H);alpha(.32,()=>box('#fff4ff',0,0,W,H))}
}
async function main(){
 ;[stage,actor,art,color]=await Promise.all(['../../../../assets/execution/lord/v333/entry/cuts/F000.png','../../../../assets/character/lord/battle/v016/source/idle.png',process.argv[3],process.argv[2]].map(n=>loadImage(path.resolve(__dirname,n))))
 // The game exporter differences two flat backdrops to recover live arena coverage.
 if(process.argv[4]==='black'||process.argv[4]==='white'){
   stage=createCanvas(W,H)
   const layer=stage.getContext('2d')
   layer.fillStyle=process.argv[4];layer.fillRect(0,0,W,H)
 }
 ghost=keyplate(actor,K);starInk=keyplate(actor,C)
 // Hold the hero in colour while the strips settle. Everything from silhouette onwards stays at 24 fps.
 for(tick=0;tick<52;tick++){
   n=tick<11?tick:tick<23?11+(tick-11)/6:tick-10
   compose()
   await new Promise((ok,fail)=>process.stdout.write(c.data(),err=>err?fail(err):ok()))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
