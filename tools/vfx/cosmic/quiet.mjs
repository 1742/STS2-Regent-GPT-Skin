import {brush,ink,cream,white,lilac,R,ramp,out} from '../shared/guard-paint.mjs';
const {sin,cos,PI,exp}=Math,TAU=PI*2;
const smooth=(t,a,b)=>{const u=ramp(t,a,b);return u*u*(3-2*u)};
const pulse=(t,c,w)=>exp(-(((t-c)/w)**2));
const life=t=>smooth(t,0,.145)*(1-smooth(t,.68,1.03));
const amber='#ff934b',pale='#fff0ca',purple='#ad89ff';
export function light(t){
 return life(t)*(.47+.53*pulse(t,.36,.105))
}
export function quiet(g,t,front){
 const alpha=life(t);
 if(!alpha)return;
 const {at,poly,glow,point}=brush(g);
 function line(color,w,draw,a=1){
  g.save();g.globalAlpha*=a;g.beginPath();draw();g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.stroke();g.restore()
 }
 function arc(x,y,r,a,b,col,width,v=1){
  line(col,width,()=>g.arc(x,y,r,a,b),v)
 }
 function rosette(x,y,s,color){
  const p=[];
  for(let j=0;j<8;j++)p.push([x+cos(j*PI/4)*s*(j%2?.24:.69),y+sin(j*PI/4)*s*(j%2?.24:1)]);
  poly(color,p)
 }
 function stone(x,y,a,s,trail,amount){
  at(x,y,a,amount,()=>{
   g.scale(s,s);
   glow(5,0,53,23,'#ff722e',.66);
   if(trail>0){
    for(let j=0;j<5;j++){
     const h=j*3.4-7,d=(22+R(j+5)*61)*trail;
     poly(['#ee6739','#ffad58','#ffedd1','#ffb458','#993c5d'][j],[[0,h-3],[d*.45,h-1],[d,h*.72],[d*.32,h+1],[1,h+3]],.9)
    }
   }
   poly(ink,[[-14,2],[-9,-6],[1,-10],[14,-6],[11,4],[3,9],[-7,7]],1,1.8);
   poly('#733f59',[[-14,2],[-9,-6],[1,-10],[14,-6],[3,1],[-6,5]]);
   poly('#ffb061',[[-14,2],[-9,-6],[1,-10],[5,-8],[-6,-4]]);
   poly('#d9754d',[[-14,2],[-6,-4],[5,-8],[0,-1]]);
   poly('#9d5260',[[5,-8],[14,-6],[8,-2],[-2,1]]);
   poly('#492f51',[[-14,2],[6,-2],[0,7],[-7,7]]);
   poly('#ffdf99',[[-13,2],[-9,-6],[1,-10],[-8,-4]]);
   poly('#c38078',[[3,9],[10,2],[13,-5],[11,4]])
  })
 }
 function dome(){
  const r=112*(.58+.42*out(ramp(t,0,.175))-.055*smooth(t,.73,1.02)),x=-4,y=-4;
  const hit=pulse(t,.36,.056)+.57*pulse(t,.51,.047);
  if(!front){
   glow(x,y,r*1.32,r*1.32,purple,.6);
   const d=g.createRadialGradient(x,y,20,x,y,r);
   for(const [p,c] of [[0,'#55456c54'],[.76,'#8a73b886'],[.955,'#c5aceda6'],[1,'#fff1ffed']])d.addColorStop(p,c);
   g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=d;g.fill();
   for(let i=0;i<40;i++){
    const a=TAU*R(i),b=r*Math.sqrt(R(i+131))*.96;
    rosette(x+b*cos(a),y+b*sin(a),.6+R(91+i),lilac)
   }
   glow(0,100,104,12,lilac,.46);
   return
  }
  arc(x,y,r,0,TAU,'#4a355b',3.2);
  arc(x,y,r,0,TAU,'#e9ceff',1.7);
  for(const [a,d,w] of [[-2.6,.94,4.4],[-1.51,.77,1.8],[-.63,.79,5],[.67,.34,2.8],[2.48,.74,2]]){
   const path=[];
   for(let j=0;j<=24;j++){
    const u=j/24,q=a+u*d+.09*t;
    path.push([x+(r-1)*cos(q),y+(r-1)*sin(q)]);
    const b=r-1-w*sin(u*PI);
    path.unshift([x+b*cos(q),y+b*sin(q)])
   }
   poly('#fff7ff',path,.83);
   arc(x,y,r-8,a+.12,a+d*.69,'#dbc5ff',1,.53)
  }
  glow(89,-61,41,40,'#ffcca1',.3+.46*hit);
  for(const [i,[a,when,s]] of [[-.57,.36,1.13],[.04,.51,.76],[-2.5,.42,.66],[-.94,.29,.46],[.49,.415,.46]].entries()){
   const dt=t-when,u=ramp(dt,0,.29),distance=r+13*s+Math.max(0,-dt)*582+u*43;
   const dx=cos(a),dy=sin(a),tx=x+dx*r,ty=y+dy*r;
   const fall=u*u*62;
   const v=smooth(dt,-.183,-.1)*(1-smooth(u,.28,1));
   stone(x+dx*distance,y+dy*distance+fall,a+u*(i%2?-4:4),s*(1-u*.63),1-smooth(dt,-.015,.058),v);
   if(dt<-.025||u>=1)continue;
   const f=pulse(dt,.014,.054)*smooth(dt,-.025,0);
   glow(tx,ty,37,37,amber,f);
   arc(x,y,r+1,a-.22-u*.35,a+.22+u*.35,pale,2.8,f);
   point(tx,ty,15*s,a,f);
   if(dt<0)continue;
   for(let j=0;j<4;j++){
    const b=a+(j%2?1:-1)*(.85+R(j+i)*.68),l=(19+R(i*5+j)*33)*u;
    at(tx+l*cos(b),ty+l*sin(b)+fall*.54,b+u*2,(1-u)*s,()=>{
     poly('#733c56',[[-4,0],[0,-3],[6,0],[-2,3]],1,.7);
     poly('#ffbd76',[[-4,0],[0,-3],[6,0],[-2,-1]])
    })
   }
   for(let j=0;j<10;j++){
    const b=a+(j%2?1:-1)*(.48+R(i*87+j)),l=(16+R(j*12)*48)*u;
    at(tx+l*cos(b),ty+l*sin(b)+fall*.6,b,1-u,()=>poly(j%3?amber:pale,[[0,-1],[9*(1-u),0],[-1,1]]))
   }
  }
 }
 g.save();g.globalAlpha*=alpha;dome();g.restore()
}
