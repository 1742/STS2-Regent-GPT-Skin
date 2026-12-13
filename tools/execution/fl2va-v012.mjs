// Run from project root. The print inserts are sampled from this very shot.
import fs from 'node:fs';
import {canvas} from './fl2va-v006.mjs';
import {makeApproach} from './fl2va-v008.mjs';
import {encode,light} from './fl2va-closeup.mjs';
import {createCanvas,W,H,g,body,PI,cos,sin,exp,tau,ink,black,paper,snow,violet,deep,lilac,gold,sun,
 clamp,mix,ease,rand,xy,path,fill,stroke,poly,line,oval,star,clear,lens,rays,coda} from './fl2va-impact.mjs';
const dir=process.argv[2]??'assets/character/execution/fl2va/v012';
fs.mkdirSync(dir,{recursive:true});
const {draw,hit}=makeApproach(12,{peak:30,reach:2.25});
const A=[760,365],B=[991,134];
// Posterize selected crops once, preserving the eye and the tiny combatants.
function print(sx,sy,w,h,breaks,colors){
 const c=createCanvas(w,h),ctx=c.getContext('2d');
 const frame=g.getImageData(sx,sy,w,h),d=frame.data;
 const cols=colors.map(s=>s.slice(1).match(/../g).map(q=>parseInt(q,16)));
 for(let i=0;i<d.length;i+=4){
   const x=i/4%w,y=Math.floor(i/4/w);
   const l=.27*d[i]+.58*d[i+1]+.15*d[i+2]+5*cos(.72*x+.46*y)*cos(.72*y-.46*x);
   const q=breaks.filter(v=>l>v).length;
   [d[i],d[i+1],d[i+2]]=cols[q];
 }
 ctx.putImageData(frame,0,0);return c;
}
draw(0);
const cards=[print(224,270,155,210,[54,131],[ink,violet,paper]),print(745,347,145,112,[45,132],[ink,violet,paper]),print(950,347,145,112,[52,156],[ink,violet,paper])];
draw(80);
const eye=print(310,222,385,178,[90,168,212],[ink,violet,lilac,paper]);
draw(105);
const touch=print(338,99,578,311,[37,154,213],[ink,violet,gold,paper]);
function strip(img,x,y,a,w,h,shear,zoom,accent){
 g.save();g.translate(x,y);g.rotate(a);
 const p=[[-w/2+shear,-h/2],[w/2,-h/2],[w/2-shear,h/2],[-w/2,h/2]];
 path(p);g.closePath();stroke(ink,13);g.clip();
 const z=Math.max(w/img.width,h/img.height)*zoom;
 const u=img.width*z,v=img.height*z;
 g.drawImage(img,-u/2,-v/2,u,v);
 g.fillStyle=accent;g.fillRect(-w/2,-h/2,w,4);
 g.restore();
}
function montage(t){
 const enter=1-ease(t,17,21),out=ease(t,30,36);
 const dx=-140*enter-657*out-3.25*(t-23);
 if(t>=36)return;
 g.save();g.translate(dx,0);
 strip(eye,285,358-dx*.32,-.291,624,170,77,1.01+.006*(t-18),sun);
 strip(touch,436-(t-23)*4.2,592-dx*.72+(t-23)*2.1,-.528,518,131,63,1.01,lilac);
 for(let j=0;j<3;j++){
   const x=102+111*j+(t-23)*1.9,y=107+(-30*j+5*j*j)-58*enter;
   strip(cards[j],x,y,-.084,106,j?83:131,12,1,j?lilac:gold)
 }
 g.restore();
}
// Converging stone floor. The radial seams continue up the sides of lifted slabs.
function floor(t){
 clear(black);
 const p=ease(t,9,17),x=A[0],y=529-35*p;
 g.save();g.translate(x,y);
 light(g,0,-140,710,.72,.67,'#5227ba');
 for(let j=0;j<180;j++){
   const u=rand(j)*1350-800,v=-rand(j+257)*574;
   if(j%13===1)star(u,v,3,5,sun);else oval(u,v,1,1,lilac);
 }
 function point(i,k){
   const a=tau*i/24+.14*(rand(37*(i%24)+k)-.5);
   const r=k**1.57*86*(1+.43*rand(i%24+k*31))*(1-.18*p);
   return [r*cos(a),r*sin(a)*.276];
 }
 for(let k=3;k>=0;k--)for(let i=0;i<24;i++){
   const ps=[point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1)];
   const l=rand(15*k+i),lift=k===0?0:Math.max(0,l-.43)*128*p;
   const u=ps.map(([a,b])=>[a,b-lift]);
   poly([...ps,...u.slice().reverse()],'#0d0922');
   poly(u,l<.4?'#171032':l<.8?'#211842':'#372361');
   line(u,l>.58?lilac:'#8157cb',1.1+1.4*p);
   line([u[1],u[3]],'#654494',.72);
 }
 for(let i=0;i<5;i++){
   const r=(220+i*165)*(1-.45*p);
   oval(0,0,r,r*.27,i%2?gold:lilac,i%2?1.4:2.3);
 }
 for(let i=0;i<52;i++){
   const a=i*2.4,r=(224+rand(29+i)*640)*(1-.3*p);
   const u=r*cos(a),v=r*.22*sin(a)-p*(54+rand(i)*424),s=(6+rand(17+i)**3*37)*(.41+.59*p);
   g.save();g.translate(u,v);g.rotate(a+p*(rand(i+44)-.5)*4);g.scale(s,s);
   poly([[-1,0],[-.46,-.85],[.55,-.62],[.95,.52],[-.21,.86]],'#392566');
   poly([[-1,0],[-.46,-.85],[.55,-.62],[.16,-.15]],lilac);
   poly([[.16,-.15],[.55,-.62],[.95,.52],[-.21,.86]],ink);
   g.restore()
 }
 light(g,0,0,515,.2,.84,'#b785ff');light(g,0,0,424,.038,.92);
 g.restore()
}
const cuts=[-.34,.55];
// Divide the body into four along the two orbital tangents. The pieces
// stay together in the dark beat and separate in depth as the body lifts.
function beetle(x,y,sc,rot,squash,gap,c,edge){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(sc*(2-squash),sc*squash);
 for(let j=0;j<4;j++){
   const a=cuts[j%2]+(j>>1)*PI,b=cuts[(j+1)%2]+((j+1)>>1)*PI;
   g.save();g.translate(...xy((a+b)/2,gap/Math.sin((b-a)/2)));
   path([[0,0],xy(a,1120),xy(b,1120)]);g.clip();
   g.scale(3.86,3.86);g.translate(-50,-1);g.lineJoin='round';
   g.lineWidth=1.5;g.strokeStyle=edge;g.stroke(body);g.fillStyle=c;g.fill(body);
   g.clip(body);
   const shade=c===black?'#21153e':c===snow?lilac:c;
   poly([[34,-20],[51,-45],[84,-41],[105,-21],[53,-7]],shade);
   line([[34,-20],[51,-42],[66,-23],[93,-29]],edge,.48);
   oval(19,22,6.5,6.5,edge);oval(19,22,4.9,4.9,c);star(19,22,2.9,4.1,edge);
   g.restore();
 }
 g.restore()
}
function rings(t,front,mono){
 const p=ease(t,9,17);
 g.save();g.translate(...A);g.translate(0,p*33);
 for(let j=7;j>=0;j--){
   const side=j%2?1:-1,n=j>>1,major=n===0;
   const a=cuts[j%2]+side*n*.34+.026*side*(Math.max(0,t-9)+Math.min(0,t-4));
   const r=(major?990:390+n*57)*(1-(major ? .82 : .52)*p),b=r*(.09+.058*n+p*.18);
   const off=side*((1-p)*(b+n*27+(1-ease(t,0,4))*290));
   const start=(side>0?PI:0)+(front?0:PI);
   g.save();g.rotate(a);g.translate(0,off);
   if(!major){g.setLineDash([63,12,10,12]);g.lineDashOffset=side*t*27}
   const drawArc=(col,w)=>{
     g.beginPath();g.ellipse(0,0,r,b,0,start,start+PI);stroke(col,w)
   };
   if(major){
     drawArc(mono?paper:ink,front?19:8);
     drawArc(mono?black:side===1?gold:violet,front?12:4);
     if(!mono)drawArc(snow,front?4:1.5);
   }else drawArc(mono?ink:n===2?lilac:gold,1.8);
   const angle=start+PI*((t*.091+j*.285)%1);
   star(r*cos(angle),b*sin(angle),major?14:6,major?21:9,mono?ink:sun);
   g.restore()
 }
 g.restore()
}
function first(t){
 const mono=t===4,collapsing=t>=10,p=ease(t,10,16);
 const dark=t<4||collapsing;
 if(dark)floor(t);else rays(t,false,mono,A);
 const pulse=exp(-.55*Math.max(0,t-5));
 g.save();
 g.translate(8*pulse*sin(3*t),-10*pulse*cos(2.4*t));
 rings(t,false,mono);
 const x=A[0],y=A[1]+p*32;
 beetle(x,y,.93+.09*pulse,-.07*p,1-.33*ease(t,14,16),t<4?0:6.5-3*p,dark?ink:black,dark?lilac:mono?snow:paper);
 rings(t,true,mono);
 if(t<4){
   const r=1-ease(t,0,3);
   light(g,654,338,361,1,.87*r);
   star(654,338,743*r,432*r,snow);
 }else{
   for(let i=0;i<38;i++){
     const a=rand(i+4)*tau,d=158+rand(i+66)*32*(t-3);
     const [u,v]=xy(a,d),k=rand(i+47)*13+3;
     g.save();g.translate(x+u,y+v);g.rotate(a+.21*t);
     poly([[-k,0],[k,-k*.47],[k*.34,k*.61]],mono?black:i%3===0?gold:dark?lilac:ink);
     g.restore();
   }
   const r=collapsing ? .1+.7*p**3 : pulse;
   if(!mono){light(g,x,y,210*r,1,.86);light(g,x,y,680*r,.034,.95)}
   star(x,y,145*r,114*r,mono?snow:sun);star(x,y,110*r,99*r,snow);
 }
 if(collapsing){
   const b=ease(t,11,16);light(g,...B,124,.71,b,'#9582ff');
   star(...B,32*b,47*b,paper);
 }
 g.restore();
 if(!dark)lens(2.33*pulse+.72)
}


// Foreground fragments of the scale cross the print faster than the cut-ins.
function nearScale(t){
 g.save();g.translate(...B);
 for(let i=0;i<16;i++){
   const u=((t-17)*.048+rand(i+303))%1;
   const a=.61+i*.152;
   const radius=112+909*u*u,sz=(18+rand(i)*37)*u;
   const [x,y]=xy(a,radius);
   if(x < -412 && y<330)continue;
   g.save();g.translate(x,y);g.rotate(.14*sin(i+t*.32));
   if(i%3===0){
     star(0,0,1.16*sz,sz*1.52,ink,.23);
     star(0,0,.62*sz,sz*.87,sun,.2);
   }else if(i%3===1){
     g.rotate(a);oval(0,0,sz*1.7,sz*.85,ink,sz*.13);
     oval(0,0,sz,sz*.5,ink,sz*.14);oval(0,0,sz*.28,sz*.14,ink);
   }else{
     g.rotate(a);
     line([[-sz*1.6,0],[sz*1.6,0]],ink,sz*.15);
     for(let j=-2;j<=2;j++){
       const h=sz*(j===0 ? .78:.44);line([[sz*j*.55,-h],[sz*j*.55,h]],ink,sz*.13)
     }
   }
   g.restore()
 }
 g.restore()
}
function launch(t){
 const mono=t===17;
 rays(t,true,mono,B);
 const p=clamp((t-17)/15),s=1-(1-p)**2.05;
 const x=mix(A[0],B[0],s)-95*sin(PI*p),y=mix(A[1]+29,B[1],s)-53*sin(PI*p);
 const sc=(1-ease(t,28,33))/(1+4*p+14*p*p),r=ease(t,17,28);
 if(!mono)montage(t);
 g.save();g.translate(...B);
 for(let j=0;j<8;j++){
   const d=113+((j*97+(t-17)*22)%705);
   g.save();g.rotate(.57+.07*sin(j*.7+t*.21));g.scale(1,.47);
   if(j%2)g.setLineDash([8,26]);
   oval(0,0,d,d,mono?ink:j%2?ink:gold,j%2?3.5:1.5);
   g.restore();
 }
 g.restore();
 if(!mono){
   light(g,...B,207,1,.94,'#ffba58');light(g,...B,566,.052,.88);
 }
 const dim=1-.84*ease(t,30,36);
 star(...B,dim*(152+113*r),dim*(132+137*r),mono?ink:gold);
 star(...B,dim*(138+86*r),dim*(118+113*r),snow);
 if(t<33){
   for(const side of [1,-1]){
     const ps=[];
     for(let i=0;i<=18;i++){
       const q=p*i/18,a=1-(1-q)**2.05;
       ps.push([mix(A[0],B[0],a)-95*sin(PI*q)+side*(16+87*q),mix(A[1]+29,B[1],a)-53*sin(PI*q)+50*(p-q)])
     }
     if(p>0)line(ps,side===1||mono?ink:gold,3);
   }
   g.save();g.translate(x,y);g.rotate(.54);
   poly([[0,0],[-58*sc,114+350*p],[36*sc,95+270*p]],ink);
   g.restore();
   beetle(x,y,sc,-.13-7.7*s,.88+.12*ease(t,17,19),8+25*p,black,mono?snow:paper);
 }
 if(!mono)nearScale(t);
 lens(1.25+2.03*exp(-.45*(t-17)));
}
function film(f){
 if(f<hit)return draw(f);
 const t=f-hit;
 if(t<17)first(t);else if(t<36)launch(t);else coda(t,B);
}
await encode(dir+'/strike.mp4',canvas,72,f=>film(f+102));
await encode(dir+'/joined.mp4',canvas,174,film);
