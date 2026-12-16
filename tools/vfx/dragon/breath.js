// Millisecond preview. The mouth is the local origin for aiming and jaw motion.
function dragonBreath(g,bg,poses,dragon,fire,make,rigFactory=null,coreScale=1,crystalFactory=null){
 const rig=rigFactory?.(g,dragon);
 const clamp=x=>Math.min(1,Math.max(0,x)),r=(x,a,b)=>clamp((x-a)/(b-a)),s=(x,a,b)=>{let q=r(x,a,b);return q*q*(3-2*q)},mix=(a,b,q)=>a+(b-a)*q;
 const rand=i=>{let x=Math.sin(i*37.19+7.2)*43758;return x-Math.floor(x)},sin=Math.sin,cos=Math.cos,pi=Math.PI;
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=clamp(f);fn();g.restore()}
 function poly(p,c){g.beginPath();for(let v of p)g.lineTo(...v);g.closePath();g.fillStyle=c;g.fill()}
 function glow(x,y,w,h,color,f){at(x,y,0,f,()=>{g.scale(w,h);let grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,color);grad.addColorStop(.35,color+'83');grad.addColorStop(1,color+'00');g.fillStyle=grad;g.fillRect(-1,-1,2,2)})}
 function spark(x,y,a,l,w,c){at(x,y,a,1,()=>poly([[-l,0],[0,-w],[l*.3,0],[0,w]],c))}
 const gold='#ffbd3d',cream='#fff6ab',white='#ffffed';
 // Bend the neck towards offscreen space while the skull tracks the beam.
 // Each strip shares its boundary with the next, including the jaw hinge.
 function head(angle,closed){
  const bend=Math.max(0,-angle+.08);
  function neck(u){let q=Math.max(0,1-u/980);return [u-520*q*q,-bend*1600*q*q+470*q*q*q-105*Math.sin(pi*q)**2]}
  for(let u=0;u<980;u+=10){
   let [x,y]=neck(u),[X,Y]=neck(u+10);
   g.save();g.transform((X-x)/10,(Y-y)/10,0,1,x,y);
   g.drawImage(dragon,u,0,11,887,0,0,11,887);g.restore()
  }
  skull(closed,980)
 }
 function skull(closed,left){
  g.drawImage(dragon,left,0,1774-left,620,left,0,1774-left,620);
  // Only the lower jaw continues below this seam on the left of the open mouth.
  g.drawImage(dragon,1480,620,294,267,1480,620,294,267);
  function jaw(v){let d=v-620,k=closed*(.27+.73*s(d,-35,160));return [d*k*.86,v-d*k*.58]}
  for(let v=620;v<850;v+=5){
   let [x,y]=jaw(v),[X,Y]=jaw(v+5);
   g.save();g.transform(1,0,(X-x)/5,(Y-y)/5,x,y);
   g.drawImage(dragon,left,v,1480-left,7,left,0,1480-left,7);g.restore()
  }
 }
 // Offline stand-ins for the game's creature layer. Keep smoke behind the
 // silhouettes while contact light and the beam pass in front.
 function enemies(nearOnly=false){
  g.save();g.beginPath();
  for(const p of [
   [[764,415],[770,407],[776,405],[781,383],[793,378],[801,378],[807,365],[825,362],[830,366],[841,366],[858,383],[868,409],[865,427],[855,442],[850,443],[850,434],[839,432],[832,444],[826,445],[827,434],[800,428],[797,444],[792,445],[792,431],[783,437],[776,434],[766,434],[762,426]],
   [[975,442],[983,430],[994,432],[1000,408],[1014,395],[1025,394],[1030,400],[1044,388],[1058,387],[1072,399],[1077,426],[1074,446],[1080,460],[1074,461],[1064,450],[1044,455],[1040,464],[1034,463],[1034,453],[1010,452],[1005,465],[999,466],[999,454],[986,462],[979,458],[973,456]]
  ]){g.moveTo(...p[0]);for(let v of p.slice(1))g.lineTo(...v);g.closePath();if(nearOnly)break}
  g.clip();g.drawImage(bg,0,0);g.restore()
 }
 // Feather atlas margins to keep the glow inside its own cell.
 const flames=Array.from({length:6},(_,i)=>{
  let c=make(512,512),m=c.getContext('2d');m.drawImage(fire,i%3*512,i<3?0:512,512,512,0,0,512,512);
  let im=m.getImageData(0,0,512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++)im.data[4*(512*y+x)+3]*=s(Math.min(x,511-x),0,37)*s(y,0,45)*(1-s(y,i<3?430:416,i<3?464:446));
  m.putImageData(im,0,0);return c
 });
 function plume(x,y,u,k,seed,final){
  if(u<0||u>910)return;
  let age=u/(final?1:.81),fade=1-s(age,380,895),lift=s(age,210,880);
  const size=k*(.41+.59*(1-(1-r(age,0,145))**2)+.22*lift);
  glow(x,y-25*k,220*k,126*k,gold,.7*(1-s(age,60,315)));
  const times=[0,55,143,273,428,630];
  at(x-26*lift,y-80*lift,0,fade,()=>{
   g.scale((seed%2?-1:1)*size,size*(.92+.14*rand(seed)));
   for(let j=0;j<6;j++){
    let f=(j?s(age,times[j-1],times[j]):1)*(j===5?1:1-s(age,times[j],times[j+1]));
    at(0,0,0,Math.min(1,f*1.45),()=>g.drawImage(flames[j],-168,j<3?-284:-273,336,336))
   }
  });
  at(x,y,0,1-s(age,50,245),()=>{
   let w=k*(35+207*(1-(1-r(age,0,250))**3));
   g.beginPath();g.ellipse(0,0,w,w*.115,0,0,2*pi);g.strokeStyle=cream;g.lineWidth=3;g.stroke();
   for(let i=0;i<15;i++){
    let a=-pi*rand(i+seed),l=k*(24+138*rand(i+21))*r(age+14,0,90);
    spark(cos(a)*l,sin(a)*l,a,l*.7,2+5*rand(i),i%2?cream:gold)
   }
  });
  for(let i=0;i<(final?74:29);i++){
   let n=seed*81+i,p=r(age,rand(n)*48,360+390*rand(n+8)),stone=i%4===0;
   let dx=(rand(n+3)-.5)*460*p*k,dy=k*(-(180+520*rand(n+2))*p+710*p*p);
   if(dy>4||!p)continue;
   at(x+dx,y+dy,p*9,1-s(p,.48,1),()=>{
    if(stone){let z=k*(.25+rand(n+7));g.scale(z,z);poly([[-10,-4],[0,-10],[12,2],[5,9],[-7,5]],'#503949');poly([[-10,-4],[0,-10],[12,2],[-2,0]],'#e8ae60')}
    else spark(0,0,0,3+9*rand(n+1),1.6,i%2?gold:cream)
   })
  }
 }
 function beam(x,y,X,Y,t,f){
  if(!f)return;
  const L=Math.hypot(X-x,Y-y),a=Math.atan2(Y-y,X-x),w=(8.4+.65*sin(t*.17)+3*s(t,515,550))*f;
  at(x,y,a,f,()=>{
   g.globalCompositeOperation='lighter';
   for(let [k,c] of [[5,'#ff970913'],[3,'#ffab1729'],[1.65,'#ffbf355f'],[1.15,'#ffdc51'],[.77,white]]){
    let h=w*k*(k<=1.65?coreScale:1);poly([[0,-h*.77],[L,-h],[L,h],[0,h*.77]],c)
   }
   for(let i=0;i<24;i++){
    let p=(t*.003+rand(i))%1,side=i%2?1:-1;
    spark(p*L,side*w*(1.25+rand(i+45)*2)*sin(pi*p),0,14+rand(i+6)*86,.6+rand(i+4)*1.4,i%3?gold:cream)
   }
  });
  glow(X,Y-6,95,62,gold,.93*f);
  for(let i=0;i<24;i++){
   let p=(t*.006+rand(i+18))%1,a=-pi*rand(i),d=p*(38+rand(i+6)*80);
   spark(X+d*cos(a),Y+d*sin(a),a,19*(1-p),2*f,i%2?cream:gold)
  }
 }
 const crystals=crystalFactory?.({g,at,poly,r,rand,rig});
 return function draw(t,far=false,layer='preview'){
  const preview=layer==='preview';
  const X=far?1024:815,Y=far?456:440,hit=530;
  const pose=rig?.pose(t,far),start=pose?.start??(far?902:493),ground=pose?.ground??Y;
  const sweep=pose?.sweep??s(t,225,hit),end=pose?.end??mix(start,X,sweep),entry=s(t,20,200),exit=s(t,745,1070);
  const power=s(t,118,223)*(1-s(t,650,731)),fireOn=s(t,220,245)*(1-s(t,650,718));
  const burst=t-hit,shake=burst<0?0:Math.exp(-burst/67)*sin(burst*.142)*11;
  const x=pose?.x??((far?618:493)-164*(1-entry)-218*exit+15*sweep),y=pose?.y??(227-303*(1-entry)-307*exit+20*sin(pi*sweep)-12*sweep);
  const angle=Math.atan2(Y-(y+307*exit),end-(x+218*exit))-.98-.23*(1-entry)-.18*exit;
  if(preview){
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,54,1280,490);g.clip();
  if(shake){g.translate(0,shake*.6);g.drawImage(bg,0,0)}
  g.fillStyle='rgba(15,9,35,'+(.36*s(t,0,165)*(1-s(t,770,1250)))+')';g.fillRect(0,54,1280,490);
  const vanish=s(t,8,120),back=s(t,880,1100),hero=1-vanish+back;
  at(0,0,0,hero,()=>{let i=t<200?Math.round(25*r(t,0,80)):0;g.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225)});
  }
  if(preview||layer==='caster')for(let i=0;i<50;i++){
   let p=r(t<740?t:1120-t,rand(i)*82,325+rand(i+2)*125);
   if(!p||p===1)continue;
   let a=sin(pi*p);spark(313+(rand(i+1)-.5)*(92+135*p),441-rand(i+4)*144-p*226,-1.45,8*a,2*a,'#e6d2ff')
  }
  if(layer==='caster')return;
  if(preview||layer==='field'){
  const heat=s(t,220,270)*(1-s(t,690,1110));
  if(heat){
   glow((start+end)/2,rig?(450+ground)/2:Y,(end-start)*.75+90,43,gold,heat*.69);
   at(start,Y,0,heat,()=>{for(let i=0;i<78;i++){
    let p=i/78;if(p>sweep)break;
    spark(p*(X-start),(rig?(450-Y)*(1-p):0)+rand(i)*10-5,0,17+rand(i+6)*27,1+rand(i+3)*2,i%3?gold:cream)
   }})
  }
  const times=far?[255,355,412,450,492]:[255,361,424,478];
  if(rig){
   // Use the same path for the delayed explosions as for the live beam.
   times.forEach((time,i)=>{
    const q=rig.pose(time,far);
    plume(q.end,q.ground,t-time-72,far&&Math.abs(q.end-815)<80?.36:[.49,.69,.56,.77,.59][i],i+3,false)
   })
  }else for(let [i,time] of (far?[254,401]:[244,335,416,474]).entries())
   plume(mix(start,X,s(time,225,hit)),Y,t-time-72,(far?[.43,.62]:[.49,.69,.56,.77])[i],i+3,false);
  plume(X,Y,t-hit,1.28,9,true);
  crystals?.(t,far,times);
  if(preview)enemies();
  if(rig){if(pose.entry>0&&pose.exit<1)rig.draw(t,pose,skull)}
  else if(entry>0&&exit<1)at(x,y,angle,1,()=>{
   g.scale(.413,.413);g.translate(-1403,-592);
   head(angle,1-s(t,88,221)*(1-s(t,712,870)))
  });
  beam(x,y,end,ground,t,fireOn);
  if(power){
   g.globalCompositeOperation='lighter';
   glow(x,y,112,100,'#ffae31',.75*power);glow(x,y,38,38,cream,power);
   for(let i=0;i<28;i++){
    let p=(t*.003+rand(i))%1,a=rand(i+7)*pi*2,d=84*(1-p);
    spark(x+d*cos(a),y+d*sin(a),a,6*power,1.3*power,cream)
   }
   g.globalCompositeOperation='source-over'
  }
  }
  if(layer==='field')return;
  if(burst>=0){
   glow(X,Y-39,225,177,cream,.94*(1-s(burst,18,122)));
   at(X,Y-29,0,1-s(burst,25,172),()=>{
    for(let i=0;i<21;i++){
     let a=rand(i)*2*pi,l=(68+rand(i+10)*142)*(.65+.35*s(burst,0,90));
     at(0,0,a,1,()=>poly([[0,-10],[l,0],[0,9]],i%2?cream:white))
    }
   })
  }
  if(!preview)return;
  if(far)enemies(true);
  // Preserve combat UI over the effects.
  for(let [bx,by,w,h] of [[740,459,157,19],[948,479,157,18],[242,495,156,20]])g.drawImage(bg,bx,by,w,h,bx,by,w,h);
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports=dragonBreath;
