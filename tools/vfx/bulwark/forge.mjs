// Bulwark A2. Local stage units are 720p pixels relative to the caster's chest.
const {cos,sin,abs,max,min,exp,pow,PI}=Math;
const sat=x=>max(0,min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
function ease(x,a,b){const v=sat((x-a)/(b-a));return v*v*(3-2*v)}
function R(i){let q=sin(i*52.3873+85.738)*39752.299;return q-Math.floor(q)}
const bell=x=>exp(-x*x);
const ink='#29203e',ivory='#fffad4',orange='#ff7937',lemon='#ffdd89';
function light(t){
 const peak=.208;
 return ease(t,.028,peak)*(.52+.48*bell((t-peak)/.094))*ease(t,.84,.42)
}
export function forge(g,t,paint){
 if(t<=0||t>=1.06)return;
 const power=light(t);
 function path(p,c,a=1,width=0){
  if(a<.003)return;
  g.globalAlpha=sat(a);g.beginPath();g.moveTo(...p[0]);
  for(let i=1;i<p.length;i++)g.lineTo(...p[i]);
  if(width){g.strokeStyle=c;g.lineWidth=width;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function stroke(p,c,w=1,a=1){path(p,c,a,w)}
 function grad(x1,y1,x2,y2,...colors){
  const h=g.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((c,i)=>h.addColorStop(i/(colors.length-1),c));return h
 }
 function shine(x,y,w,h,c,a,angle=0){
  if(a<.003||w<=0||h<=0)return;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=sat(a);
  g.translate(x,y);g.rotate(angle);g.scale(w,h);
  const f=g.createRadialGradient(0,0,0,0,0,1);
  f.addColorStop(0,c);f.addColorStop(.34,c+'67');f.addColorStop(1,c+'00');
  g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore();
 }
 function star(x,y,h,w,a){
  shine(x,y,h*1.52,h*1.52,orange,.78*a);shine(x,y,w*3,h*2,lemon,.6*a);
  path([[x,y-h],[x+w*.13,y-h*.11],[x+w,y],[x+w*.13,y+h*.11],[x,y+h],[x-w*.13,y+h*.11],[x-w,y],[x-w*.13,y-h*.11]],ivory,a)
 }
 function ember(x,y,dx,dy,scale,age,life,r){
  if(age<0||age>life)return;
  const f=age/life,a=ease(f,0,.08)*pow(1-f,.76),q=1-(1-f)**1.52;
  const px=x+dx*q,py=y+dy*q+47*f*f;
  const angle=Math.atan2(1.52*dy*Math.sqrt(1-f)+94*f,1.52*dx*Math.sqrt(1-f));
  const len=(3+11*r)*a*scale;
  g.save();g.translate(px,py);g.rotate(angle);
  shine(0,0,len*1.5,3*scale,orange,a*.82);
  path([[-len,0],[0,-scale],[len*.24,0],[0,scale]],r>.34?ivory:orange,a);
  g.restore()
 }
 function rock(x,y,w,h,rot,a,r){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(w,h);
  const L=[-.62,.14],T=[-.27,-.59],U=[.24,-.51],R=[.59,-.13],D=[.29,.47],K=[-.39,.42],M=[.02,-.1];
  path([L,T,U,R,D,K],ink,a);
  path([L,T,U,M],r>.45?'#645078':'#4f4568',a);
  path([M,U,R,D],'#343456',a);
  path([L,T,U,[-.21,-.38]],'#ffad65',a*.96);path([U,R,M],'#96819c',a*.69);
  g.restore()
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 paint(g,t,{path,stroke,shine,star,rock,ember,grad,light:power,R,ease,bell});
 g.restore()
}
