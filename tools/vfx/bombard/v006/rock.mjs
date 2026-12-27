// The same painted rock is used intact and inside the nine v021 fracture masks.
export function bombardPaint(g,surface,leadingAngle){
const ink='#281b36',violet='#695074',mauve='#ae8094',red='#da432a',amber='#ff893c',gold='#ffcb59',hot='#fff7c7';
const {sin,PI}=Math,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-cl(x))**3;
const rand=i=>{const x=sin(i*93.85+14.841)*47328;return x-Math.floor(x)};
function at(x,y,a,f,draw){
 if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=cl(f);draw();g.restore()
}
function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
function fill(p,col,border,w=2){
 path(p);g.closePath();g.fillStyle=col;g.fill();
 if(border){g.lineWidth=w;g.strokeStyle=border;g.stroke()}
}
function line(p,col,w){path(p);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
function glow(x,y,w,h,col,alpha){
 at(x,y,0,alpha,()=>{
  g.scale(w,h);const f=g.createRadialGradient(0,0,0,0,0,1);
  f.addColorStop(0,col);f.addColorStop(.35,col+'86');f.addColorStop(1,col+'00');
  g.fillStyle=f;g.fillRect(-1,-1,2,2)
 })
}
function oval(x,y,w,h,col){
 g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fillStyle=col;g.fill()
}
function fissure(p,w,rim,delay=0){
 line(p,ink,w*2.2);line(p,red,w*1.55);line(p,gold,w);line(p,hot,w*.43);
 if(surface.gain){
  const heat=cl((surface.progress-delay)/(1-delay));
  at(0,0,0,surface.gain*heat,()=>{
   path(rim);g.clip();g.lineJoin='round';
   line(p,'#ff461947',w*4.7);line(p,'#ff7622ad',w*2.6);
   line(p,'#ffdf67',w*1.48);line(p,'#ffffed',w*.9)
  })
 }
}
// Large dark planes and chipped basins echo the meteor on the card.
function boulder(){
 const rim=[[-80,-19],[-57,-59],[-17,-80],[18,-77],[54,-60],[74,-29],[81,10],[67,45],[42,69],[10,81],[-31,75],[-57,54],[-76,22]];
 fill(rim,'#493451',ink,6);
 const inner=rim.map(([x,y],i)=>[.67*x-10+rand(i)*9,.71*y-11+rand(i+80)*8]);
 for(let i=0;i<rim.length;i++){
  const k=(i+1)%rim.length,a=rim[i],b=rim[k],e=inner[i],f=inner[k];
  fill([a,b,f,e],i<4?'#654960':i<10?'#c08483':'#885f79');
  fill([a,b,e],i>4&&i<10?'#ffb065':'#896781');
  fill([e,f,[-16,-6]],['#412c4d','#543b5b','#6c4c6a','#382940'][i%4]);
  if(i>=5&&i<=10)line([a,b],hot,3)
 }
 for(const [x,y,r,a] of [[-28,-34,24,-.35],[37,-19,15,.6],[-48,13,9,.3],[6,43,8,-.7],[1,-49,6,.3]]){
  at(x,y,a,1,()=>{
   oval(0,0,r,r*.72,mauve);oval(0,2,r*.98,r*.69,ink);oval(-2,4,r*.77,r*.45,'#432e4e');
   line([[-r*.63,0],[-r*.2,-r*.47],[r*.52,-r*.47]],'#2c203a',2)
  })
 }
 for(let i=0;i<23;i++){
  const x=rand(i+61)*98-51,y=rand(i+123)*94-50;
  fill([[x,y],[x+3,y-2],[x+rand(i)*8+3,y-3]],i%2?ink:mauve)
 }
 if(surface.gain){
  // Keep the incandescent edge facing the flight direction as the rock rolls.
  const q=surface.progress;
  path(rim);g.save();g.clip();
  at(0,0,leadingAngle(q),surface.gain,()=>{
   const fire=g.createLinearGradient(16-25*q,0,81,0);
   fire.addColorStop(0,'#ff440000');fire.addColorStop(.46,'#ff461856');
   fire.addColorStop(.77,'#ff561cba');fire.addColorStop(1,'#ff9937');
   g.fillStyle=fire;g.fillRect(-84,-84,168,168);
   const front=g.createRadialGradient(87,0,4,87,0,22+54*q);
   front.addColorStop(0,'#ffffff');front.addColorStop(.32,'#fffccd');
   front.addColorStop(.61,'#ffbe48cb');front.addColorStop(1,'#ff510000');
   g.globalAlpha*=q*q;g.fillStyle=front;g.fillRect(-84,-84,168,168)
  });
  g.restore()
 }
 fissure([[-65,41],[-37,30],[-20,31],[-3,9],[17,6],[23,-4],[45,-1],[66,-28]],5,rim);
 fissure([[-3,9],[-8,-4],[2,-16],[1,-29]],2.9,rim,.34);
 fissure([[17,6],[29,26],[26,37],[45,64]],3.3,rim,.17);
 glow(0,9,38,29,amber,.56);
 fill([[-18,13],[-5,7],[-5,-4],[-1,6],[12,4],[0,10],[0,23],[-4,12]],hot)
}
return {ink,violet,mauve,red,amber,gold,hot,cl,ease,rand,at,fill,line,glow,oval,boulder}
}
