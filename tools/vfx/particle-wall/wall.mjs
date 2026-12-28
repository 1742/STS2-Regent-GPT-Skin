// Local 720p stage coordinates. Render rear and front around the existing guard pose.
const {sin,cos,PI,abs,max,min,pow,exp,hypot}=Math, tau=2*PI;
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(x,a,b)=>{let q=sat((x-a)/(b-a));return q*q*(3-2*q)};
const bell=x=>exp(-x*x);
function rand(i){let f=sin(i*435.843+98.343)*8765.452;return f-Math.floor(f)}
const ice='#bcffff',white='#fffefa',mint='#4bffea',gold='#fff4ac',cyan='#00c8ef';
export function wall(g,t,rear){
 if(t<=0||t>.94)return;
 const peak=bell((t-.18)/.055),rise=smooth(t,0,.16),energy=rise*smooth(t,.73,.31);
 function line(points,c,w,a=1){
  if(a<=.002)return;
  g.globalAlpha=sat(a);g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function glow(x,y,r,c,a,sy=1){
  if(a<.002||r<.1)return;
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=sat(a);g.translate(x,y);g.scale(1,sy);
  const h=g.createRadialGradient(0,0,0,0,0,r);h.addColorStop(0,c);h.addColorStop(.34,c+'65');h.addColorStop(1,c+'00');
  g.fillStyle=h;g.fillRect(-r,-r,2*r,2*r);g.restore();
 }
 function spark(x,y,r,a){
  glow(x,y,2*r,gold,.51*a);line([[x-r*.72,y],[x-r*.1,y-r*.09],[x,y-r],[x+r*.1,y-r*.09],[x+r*.72,y],[x+r*.09,y+r*.09],[x,y+r],[x-r*.09,y+r*.09]],white,0,a)
 }
 // Project a rotating cube, with three differently lit facets and a sunlit bevel.
 function gem(x,y,r,ang,a,light=0){
  if(r<.18||a<.005)return;
  if(r>3)glow(x,y,r*2.7,mint,a*.29);
  let z=[x,y],v=Array.from({length:6},(_,i)=>[x+r*cos(ang+i*PI/3),y+r*sin(ang+i*PI/3)]);
  for(let i=0;i<6;i+=2){
   const f=[z,v[i],v[i+1],v[(i+2)%6]];
   line(f,[light>.52?white:gold,light>.4?ice:'#4bfcea','#009bc4'][i/2],0,a);
   line([z,v[i],v[i+1]],ice,0,a*.32);
   if(r>2)line([z,...f.slice(1)],i===0?white:ice,min(1,r*.14),a*.9);
  }
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 const pulse=energy*(.78+.22*peak);
 if(rear){
  glow(74,-18,155,cyan,pulse*.42);
  glow(65,100,127,mint,pulse*.42,.15);
  glow(92,99,78,ice,pulse*.33,.052);
  glow(95,-16,92,mint,pulse*.24,1.42);
 }
 if(rear){g.restore();return}
 glow(52,-39,48,ice,.48*bell((t-.115)/.068));
 const tiles=[];
 function add(i,j,p,dist,order,shade){
  const seed=i*77+j*339+22,r=rand(seed),l=rand(seed+2);
  const start=.115*dist+.035*r;
  const form=smooth(t,start,start+.081);
  const end=.38+.18*order+.059*l;
  const gone=smooth(t,end,end+.19);
  if(!form||gone>=1)return;
  const x=p.reduce((v,q)=>v+q[0]/4,0),y=p.reduce((v,q)=>v+q[1]/4,0);
  const fly=1-form,turn=fly*(r-.5)*2+gone*(l-.5)*3;
  let X=x,Y=y;
   X+=fly*(26+34*r)+gone*(22+52*l);Y+=(y+20)*(.28*fly+.32*gone);
  const s=(.21+.79*form)*(1-gone)*.89;
  p=p.map(([a,b])=>[X+s*((a-x)*cos(turn)-(b-y)*sin(turn)),Y+s*((a-x)*sin(turn)+(b-y)*cos(turn))]);
  const shine=bell((t-start-.082)/.039)+bell((t-end)/.048)*.65;
  const scan=bell((t-.171-.185*shade)/.033);
  const a=(.19+.81*form)*(1-gone*.88),br=sat(shine*.55+scan*.56);
  const tone=sat(.13+.48*r+.19*sin(j*.72+i*.45)+.36*br);
  tiles.push({p,X,Y,a,tone,br,r,l,i,j,fly,gone,scan});
 }
 {
  const P=(i,j)=>[124+(i-j)*9.45+(i+j)*1.12+3*peak,-16+(i+j)*13.7-(i-j)*1.8];
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   if(abs(i-j)>5||abs(i+j)>7)continue;
   const d=hypot(i,j)/5;
   add(i,j,[P(i-.5,j-.5),P(i+.5,j-.5),P(i+.5,j+.5),P(i-.5,j+.5)],d,1-d,d)
  }
  tiles.sort((a,b)=>b.X-a.X);
 }
 for(const {p,X,Y,a,tone:q,br,r,l,i,j,fly,gone,scan} of tiles){
  const c=(v)=>'rgb('+v.map(Math.round).join(',')+')';
  const grad=g.createLinearGradient(...p[0],...p[2]);
  grad.addColorStop(0,c([11+75*q,137+118*q,175+80*q]));grad.addColorStop(1,c([0,70+169*q,126+91*q]));
  {
   const side=p.map(([x,y])=>[x-13*(1-gone)*(1-fly),y-4]);
   for(let h of [2,3]){
    let m=(h+1)%4;line([p[h],p[m],side[m],side[h]],h===2?'#005680':'#12dbcb',0,a);
    line([side[h],p[h],p[m]],ice,.69,a*.85)
   }
  }
  const alpha=a*.94;
  line(p,grad,0,alpha);
  line([p[0],p[1],p[3]],ice,0,alpha*.23);
  line([p[3],p[0],p[1]],ice,1.1,a*.38);
  if(br>.12)line(p,br>.68?gold:mint,0,a*br*.54);
  if(scan>.18&&l>.42){
   line([p[2],p[3],p[0],p[1]],white,1.28,a*scan);glow(...p[0],14,gold,a*scan*.6)
  }
  if(fly>.1||gone>.12)gem(X,Y,3*(1-gone),t*9+r*5,a*(fly+gone),l);
 }
 {
  glow(124,-16,67,mint,energy*.26);
  spark(124+3*peak,-16,energy*(30+12*peak),energy);
 }
 for(let i=0;i<96;i++){
  const r=rand(i+89),s=rand(i+411),l=rand(i+394);
  const birth=.065+.137*l,age=sat((t-birth)/(.37+.33*s)),life=smooth(age,0,.16)*smooth(age,1,.35);
  if(!life)continue;
  const u=rand(i+45),v=(i%2?1:-1);
  let [x,y]= [124+(u-.5)*107,-18+v*(110-abs(u-.5)*119)];
  let f=1-(1-age)**3;
  x+=f*(r-.38)*86-9;y+=v*(3+f*14*s)+14*age*age-16*age;
  const size=(.65+5.45*r**4)*life;
  if(i%7===0)spark(x,y,size*2,life);
  else gem(x,y,size,l*7+t*(r*9-4),life,s);
 }
 glow(88,-24,115,mint,.16*peak);
 g.restore();
}
