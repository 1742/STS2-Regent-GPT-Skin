// Screen coordinates, milliseconds. The selected enemy fixes the ellipse scale.
function orbitGeometry(far,left=false){
 // Screen y increases downward. A positive angle joins upper left to lower right.
 const x=far?1023:814,y=far?427:408,cx=320,cy=385,angle=(left?28:-28)*Math.PI/180,q=.45;
 const c=Math.cos(angle),s=Math.sin(angle),u=(x-cx)*c+(y-cy)*s,v=(-(x-cx)*s+(y-cy)*c)/q;
 const a=Math.hypot(u,v),b=a*q,end=Math.atan2(v,u);
 const point=t=>[cx+a*c*Math.cos(t)-b*s*Math.sin(t),cy+a*s*Math.cos(t)+b*c*Math.sin(t)];
 const tangent=t=>Math.atan2(-a*s*Math.sin(t)+b*c*Math.cos(t),-a*c*Math.sin(t)-b*s*Math.cos(t));
 return {x,y,cx,cy,a,b,angle,end,point,tangent}
}
function orbitStudy(g,bg,poses,left=false){
 const pi=Math.PI,tau=2*pi,cos=Math.cos,sin=Math.sin,cl=x=>Math.max(0,Math.min(1,x));
 const ramp=(t,a,b)=>cl((t-a)/(b-a)),ease=x=>1-(1-cl(x))**3;
 const gold='#ffca72',cream='#fff2bc',white='#fffff7',ink='#21162f',purple='#ab92eb';
 function at(x,y,r,a,fn){if(a<=0)return;g.save();g.translate(x,y);g.rotate(r);g.globalAlpha*=cl(a);fn();g.restore()}
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function line(p,c,w){path(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function poly(p,c){path(p);g.closePath();g.fillStyle=c;g.fill()}
 function star(r,w,c){poly([[r,0],[w,w],[0,r*.76],[-w,w],[-r,0],[-w,-w],[0,-r*.76],[w,-w]],c)}
 function glow(r,c,a){at(0,0,0,a,()=>{const f=g.createRadialGradient(0,0,0,0,0,r);
  f.addColorStop(0,c+'ff');f.addColorStop(.28,c+'7a');f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r)})}
 const rand=i=>{const x=sin(i*132.79+82.3)*43758.545;return x-Math.floor(x)};
 // Twelve interlocking sectors. The same facets break free after contact.
 const N=12,ring=(r,j)=>Array.from({length:N},(_,i)=>{
  const a=tau*i/N+(rand(i+17*j)-.5)*.22+j*.11,d=r*(.84+.24*rand(32*j+i));
  return [d*cos(a),d*sin(a)]
 });
 const rim=ring(47,1),mid=ring(30,2),core=ring(14,3),center=[-3,2];
 rim[2][0]*=.81;rim[7][1]*=.69;rim[10][1]*=1.13;
 core.forEach(p=>{p[0]-=5;p[1]+=4});
 const colors=['#31263f','#493956','#655071','#806a94','#a995b9','#d5bad0','#ffe1a2'];
 function rock(u,rotation){
  const split=ease((u-28)/340),fall=ramp(u,25,600)**2;
  for(let i=0;i<N;i++){
   const j=(i+1)%N,o=rim[i],h=rim[j],m=mid[i],n=mid[j],k=core[i],l=core[j];
   const dx=(o[0]+h[0])*.35,dy=(o[1]+h[1])*.35;
   const direction=Math.atan2(dy,dx),dist=split*(55+rand(i+72)*106);
   // Gravity stays vertical in screen space even while the asteroid rotates.
   const px=dx+cos(direction)*dist+split*43+sin(rotation)*fall*125;
   const py=dy+sin(direction)*dist*.68+cos(rotation)*fall*125;
   at(px,py,split*(rand(i+94)-.5)*6,1-ramp(u,190+i*7,470+i*9),()=>{
    const size=1-(.23+.53*rand(i+37))*split;g.scale(size,size);g.translate(-dx,-dy);
    const facets=[[o,h,m],[m,h,n],[m,n,k],[n,l,k],[k,l,center]];
    facets.forEach((f,z)=>{
     const light=(dx*.68-dy*.65)/32;
     const shade=Math.max(0,Math.min(6,Math.round(2+light*2.3+rand(i*8+z)*2.1-(z>2?1:0))));
     poly(f,colors[shade]);line([...f,f[0]],colors[shade],.7)
    });
    line([o,h],ink,4);line([o,h],dx>0?cream:purple,2.2);
    if([1,5,9].includes(i)||u>=0){line([o,m,k,center],'#3c2137',4);line([o,m,k,center],gold,u>=0?2.4:1.6)}
    if(i%3===0)line([m,n,l],cream,1.1);
    if(i%2===1)poly([m,[(m[0]+n[0])*.5,(m[1]+n[1])*.5],k],'#23182e88');
    if(u>=0)line([center,l,n,h],white,1.7)
   })
  }
 }
 function rail(o,t,overview){
  const opacity=overview?1:ramp(t,0,65)*(1-ramp(t,300,700));
  at(0,0,0,opacity,()=>{
   g.beginPath();g.ellipse(o.cx,o.cy,o.a,o.b,o.angle,0,tau);
   g.strokeStyle='#21172aac';g.lineWidth=6;g.stroke();g.strokeStyle=gold;g.lineWidth=2.1;g.stroke();
   for(let i=0;i<240;i++){
    const a=i*tau/240;
    at(...o.point(a),o.tangent(a),i%5?.53:1,()=>{
     line([[0,4],[0,i%5?7:13]],cream,i%5?1:1.6);
     if(i%15===0){glow(18,'#eaa345',.48);star(8,2,white)}
    })
   }
  })
 }
 function ribbon(o,a,len,w,off,c){
  const edge=side=>Array.from({length:81},(_,i)=>{
   const f=i/80,v=a-len*f,[x,y]=o.point(v),r=o.tangent(v);
   const d=off*(1-f)+side*w*(1-f)**1.65*(1+.42*sin(f*9));
   return [x-sin(r)*d,y+cos(r)*d]
  });
  poly([...edge(1),...edge(-1).reverse()],c)
 }
 function tail(o,a,t){
  const u=t-270,p=ease((u-22)/390),len=(.35+.94*ramp(t,85,270)**2)*(1-p);
  at(0,0,0,1-ramp(u,25,202),()=>{
   ribbon(o,a,len,46,0,'#8363c65c');ribbon(o,a,len*.93,31,0,'#9985d1bd');
   ribbon(o,a,len*.8,23,0,'#46304f');ribbon(o,a,len*.69,14,2,'#ffb25e');
   ribbon(o,a,len*.56,8,3,white);ribbon(o,a,len*.75,3,-34,cream);
   ribbon(o,a,len*.83,2,40,gold);ribbon(o,a,len*.55,4,27,'#e9d7ff');
   for(let i=0;i<54;i++){
    const f=(rand(i)+t*.0014)%1,v=a-len*f,d=(i%2?1:-1)*(23+rand(i+56)*49)*(1-.44*f);
    at(...o.point(v),o.tangent(v),1-f,()=>at(0,d,0,1,()=>{
     if(i%6===0)star(5,1.3,cream);else poly([[0,0],[-8-rand(i+30)*34,1],[4,2.6]],i%3?gold:purple)
    }))
   }
  })
 }
 function crash(o,u){
  if(u<0||u>680)return;
  const f=1-ramp(u,48,180),p=ease((u-20)/340),a=o.tangent(o.end);
  at(o.x,o.y+34,0,1-ramp(u,65,430),()=>{
   g.scale(1,.14);glow(146,'#ffc869',.86);
   for(let i=0;i<6;i++){g.beginPath();g.arc(0,0,40+105*ease(u/320),i*1.047,i*1.047+.79);g.strokeStyle=cream;g.lineWidth=4;g.stroke()}
  });
  at(o.x,o.y,a,1,()=>{
   at(0,0,0,f,()=>{
    glow(150,'#ffab44',.75);
    const points=Array.from({length:36},(_,i)=>{const r=i%2?22:52+rand(i)*52;return [cos(i*tau/36)*r,sin(i*tau/36)*r*.81]});
    poly(points,ink);poly(points.map(([x,y])=>[x*.79,y*.79]),gold);
    star(115,20,cream);star(85,14,white);at(0,0,1.4,1,()=>star(103,7,white));glow(62,'#fff7ba',.85)
   });
   for(let i=0;i<63;i++){
    const r=i*2.39996,d=18+(p+.09)*(46+rand(i)*119);
    at(cos(r)*d+p*19,sin(r)*d,r+p*(rand(i+6)-.5)*4,1-ramp(u,75+i%7*19,280+i%8*38),()=>{
     if(i%5===0){star(5,1,cream);return}
     const l=6+rand(i+8)*22;
     poly([[-l,0],[4,-4],[9,1],[-3,4]],ink);poly([[-l,0],[4,-2],[9,1]],i%3?gold:purple);line([[4,-2],[9,1]],white,1)
    })
   }
  })
 }
 return function draw(t,far=false,number=true,overview=false){
  const o=orbitGeometry(far,left),u=t-270;
  g.save();g.fillStyle='#0e1220';g.fillRect(0,0,1280,720);
  if(overview){g.translate(640,360);g.scale(.51,.51);g.translate(-o.cx,-o.cy)}
  g.drawImage(bg,0,0);
  if(overview){g.strokeStyle='#c8c6dc';g.lineWidth=2;g.strokeRect(0,0,1280,720)}
  // A fixed camera sees only a section of the orbit. Keep the hand and HUD legible.
  g.save();if(!overview){
   // Continue the orbit off the viewport behind the hand of cards.
   path([[0,57],[1280,57],[1280,720],[945,720],[858,584],[700,565],[570,573],[306,610],[288,720],[0,720]]);
   g.closePath();g.clip()
  }
  rail(o,t,overview);g.restore();
  const i=Math.min(68,Math.round(Math.min(Math.max(t,0)*4/3,Math.max(t,0)+90)/20));
  g.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225);
  if(overview){
   at(o.cx,o.cy,0,1,()=>{star(15,3,white);g.setLineDash([7,8]);line([[0,0],[o.x-o.cx,o.y-o.cy]],cream,1.5)})
  }
  if(t>=0&&t<960){
   // Find entry and contact by distance on the actual ellipse for both enemies.
   let start=o.end,hit=o.end;
   while(start>o.end-pi&&o.point(start)[1]>0&&sin(o.tangent(start))>0)start-=.002;
   while(Math.hypot(o.point(hit)[0]-o.x,o.point(hit)[1]-o.y)<38)hit-=.0005;
   const q=ramp(t,0,270),a=start+(hit-start)*(.85*q+.15*q**5);
   const [x,y]=o.point(a),r=o.tangent(a);
   g.save();if(!overview){g.beginPath();g.rect(0,54,1280,489);g.clip()}
   tail(o,a,t);
   at(x,y,r,1,()=>{
    if(u<70){glow(92,'#ffbc57',.68*(1-ramp(u,0,70)));glow(60,'#f2ccff',.7)}
    at(0,0,-1.1+q*1.5,1,()=>rock(u,r-1.1+q*1.5));
    if(u<0){g.beginPath();g.arc(0,0,47,-1.12,1.12);g.strokeStyle=cream;g.lineWidth=3;g.stroke()}
   });
   crash(o,u);g.restore();
   // The game draws the health HUD above this layer. Restore both bars and counters.
   if(!overview){
    g.drawImage(bg,741,454,153,48,741,454,153,48);
    g.drawImage(bg,945,477,155,28,945,477,155,28)
   }
   if(number&&t>=180)at(o.x-30,o.y-59-38*ease((t-180)/200),0,1-ramp(t,460,710),()=>{
    g.font='bold 55px Georgia';g.textAlign='center';g.lineWidth=7;g.strokeStyle=ink;g.strokeText('6',0,0);g.fillStyle=t<220?'#ff7960':cream;g.fillText('6',0,0)
   })
  }
  g.restore()
 }
}
if(typeof module!=='undefined')module.exports={orbitStudy,orbitGeometry};
