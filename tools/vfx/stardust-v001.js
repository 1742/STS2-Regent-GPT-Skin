// Offline Stardust study. Only a released shot has a position or a visible effect.
// Target selection is a preview fixture. In combat each shot takes the resolved enemy.
function stardust(g,bg,poses,make){
 const pi=Math.PI,S=Math.sin,C=Math.cos,R=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
 const rand=n=>{let q=S(n*43.91+17.4)*43758.5453;return q-Math.floor(q)};
 const ink='#30243f',white='#fffdf0',gold='#ffd475',lilac='#c3aff4';
 const colors=[[gold,'#bf764d','#fff3b6'],['#fff1cb','#bf8eb6',white],[lilac,'#8565ae','#f9eaff']];
 function at(x,y,a,f,fn){if(f<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=Math.min(1,f);fn();g.restore()}
 function poly(c,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
 function glow(x,y,w,h,c,f){at(x,y,0,f,()=>{g.scale(w,h);const d=g.createRadialGradient(0,0,0,0,0,1);
  d.addColorStop(0,c);d.addColorStop(.28,c+'77');d.addColorStop(1,c+'00');g.fillStyle=d;g.fillRect(-1,-1,2,2)})}
 function glint(x,y,s,c,angle=0){at(x,y,angle,1,()=>poly(c,[[s,0],[s*.17,s*.17],[0,s*.82],[-s*.17,s*.17],[-s,0],[-s*.17,-s*.17],[0,-s*.82],[s*.17,-s*.17]]))}
 // The long leading point and the alternating enamel facets stay readable in motion.
 function star(s,pal,spin){
  const [face,side,edge]=pal;
  at(0,0,spin,1,()=>{
   const p=[[1.26,0],[.22,.18],[0,.85],[-.16,.2],[-.98,0],[-.18,-.17],[0,-.85],[.2,-.19]];
   const scaled=k=>p.map(([x,y])=>[x*s*k,y*s*k]);
   poly(edge,scaled(1.14));poly(ink,scaled(1.09));
   const q=scaled(.87);for(let i=0;i<8;i++)poly([side,face,edge,side,face,edge,face,edge][i],[[0,0],q[i],q[(i+1)%8]]);
   glint(0,0,s*.38,white)
  })
 }
 // Shuffled groups prevent long runs of near-identical arcs. Jitter is stable on seek.
 function shot(i,seed,target){
  const k=seed*101+i*37,lane=(Math.floor(rand(seed+Math.floor(i/5))*5)+i*3)%5;
  const far=target==='random'?rand(k+7)>.5:target==='far';
  const X=(far?1023:814)+(rand(k+8)-.5)*42,Y=(far?424:407)+(rand(k+9)-.5)*30;
  const [sx,sy,ax,ay,bx,by]=[
   [244,299,329,75,-134,111],[212,405,110,244,-215,106],
   [227,355,431,506,-224,287],[266,261,479,167,-190,462],
   [236,435,342,494,-148,211]
  ][lane];
  const j=n=>rand(k+n)-.5;
  const P=[sx+37*j(1),sy+41*j(2)],A=[ax+110*j(3),ay+85*j(4)],B=[X+bx+110*j(5),by+100*j(6)];
  const point=v=>{const b=1-v;return [0,1].map(d=>b*b*b*P[d]+3*b*b*v*A[d]+3*b*v*v*B[d]+v*v*v*[X,Y][d])};
  const dir=v=>{const a=point(v-.001),b=point(v+.001);return Math.atan2(b[1]-a[1],b[0]-a[0])};
  return {k,P,X,Y,point,dir,pal:colors[[0,1,0,2,1][(i+seed)%5]],size:29+rand(k+10)*11,far}
 }
 const travel=205;
 const progress=u=>{const p=R(u,0,travel);return .46*p+.54*p*p};
 function ribbon(s,u){
  const {point,dir,pal,k}=s,head=progress(u),tail=progress(u-218);
  if(head<=tail)return;
  at(0,0,0,1-R(u,travel+5,travel+214),()=>{
   function strip(w,offset,color,lo=0,hi=1){
    const a=[],b=[];
    for(let j=0;j<=40;j++){
     const f=lo+(hi-lo)*j/40,v=tail+f*(head-tail),[x,y]=point(v),ang=dir(v),n=[-S(ang),C(ang)];
     const radius=w*Math.pow(f,.73)*(.19+.81*S(pi*f)**.6),d=offset*S(pi*f);
     a.push([x+n[0]*(d+radius),y+n[1]*(d+radius)]);b.push([x+n[0]*(d-radius),y+n[1]*(d-radius)])
    }
    poly(color,a.concat(b.reverse()))
   }
   strip(5,0,ink+'b0');strip(3.9,0,pal[0]);strip(1.8,-1,white);
   strip(1.2,12,lilac,.12,.86);strip(.85,-10,pal[2],.34,.97);
  });
  for(let j=0;j<76;j++){
   const n=k+j*13,v=rand(n+19),born=travel*(-.46+Math.sqrt(.46**2+2.16*v))/1.08;
   const age=R(u-born,0,170+rand(n+11)*175);
   if(age<=0||age>=1)continue;
   const [x,y]=point(v),d=(rand(n+4)-.5)*(13+age*72);
   at(x+d*.54,y+d+age*age*21,age,1-age,()=>{
    const c=j%3?pal[2]:pal[0];if(j%6===0)glint(0,0,7.5-3*age,c);else{g.fillStyle=c;g.fillRect(-1,-1,2.8,2.8)}
   })
  }
 }
 function impact(s,u,light){
  if(u<0||u>360)return;
  const {X,Y,k,pal,dir}=s;
  if(light){glow(X,Y,131,119,pal[0],.51*(1-R(u,0,197)));glow(X,Y+33,122,27,pal[0],.29*(1-R(u,5,205)))}
  at(X,Y,dir(1),1-R(u,17,118),()=>{
   const z=.84+.37*R(u,0,79);g.scale(z,z);
   poly(ink,[[-92,0],[-21,-10],[-30,-38],[-3,-17],[36,-47],[21,-9],[89,-4],[25,7],[41,33],[4,16],[-20,47],[-16,9]]);
   glint(0,0,67,pal[0],-.39);glint(0,0,79,white);glint(0,0,39,pal[2],.86)
  });
  for(let j=0;j<37;j++){
   const n=k+71*j,a=rand(n+1)*pi*2,p=R(u,0,185+rand(n+3)*173),d=(17+rand(n+4)*93)*(1-(1-p)**3);
   at(X+C(a)*d+.23*d,Y+S(a)*d*.74+p*p*30,a+p,1-R(p,.23,1),()=>{
    if(j%4===0)glint(0,0,10-6*p,pal[2],.4);
    else poly(j%2?pal[0]:white,[[8,0],[0,2],[-4,0],[0,-1.5]])
   })
  }
 }
 const mask=make(176,225),m=mask.getContext('2d');
 function draw(t,count=6,gap=145,target='random',seed=4,light=true){
  g.drawImage(bg,0,0);g.save();g.beginPath();g.rect(0,55,1280,487);g.clip();
  const released=Math.min(count,Math.max(0,1+Math.floor((t-125)/gap)));
  const hold=released?(released-1)*gap+440:0;
  const frame=Math.min(68,Math.round(18*R(t,0,74)+8*R(t,74,110)+5*R(t,110,310)+Math.max(0,t-Math.max(310,hold))/20));
  const active=[];
  let back=0,front=0,shine=gold;
  for(let i=0;i<count;i++){
   const u=t-125-i*gap;if(u<0)break;if(u>travel+370)continue;
   const s=shot(i,seed,target);active.push([s,u]);
   const f=R(u,0,15)*(1-R(u,26,155));
   if(f>back){back=f;shine=s.pal[0]}
   front=Math.max(front,u<travel?0:1-R(u-travel,0,130));
   if(light)glow(...s.P,102,103,s.pal[0],.38*f);
   at(...s.P,0,f,()=>{for(let j=0;j<8;j++){const a=j*pi/4,d=18+R(u,0,148)*35;glint(C(a)*d,S(a)*d,3,s.pal[2],a)}})
   ribbon(s,u);
   if(u<travel){
    const v=progress(u),[x,y]=s.point(v);
    at(x,y,s.dir(v),R(u,0,12),()=>{
     if(light)glow(0,0,83,66,s.pal[0],.42);
     star(s.size*(.58+.42*R(u,0,26)),s.pal,.38*S(v*5+s.k)+.65*(1-R(u,0,79)))
    })
   }
  }
  const sprite=(ctx,x,y)=>ctx.drawImage(poses,frame%10*352,Math.floor(frame/10)*450,352,450,x,y,176,225);
  sprite(g,226,273);
  if(light)for(const [dx,c,f] of [[4,shine,back],[-3,'#ffe7b9',front*.48]]){
   if(!f)continue;
   m.save();m.clearRect(0,0,176,225);sprite(m,0,0);m.globalCompositeOperation='source-in';m.fillStyle=c;m.fillRect(0,0,176,225);
   m.globalCompositeOperation='destination-out';sprite(m,dx,1);m.restore();
   at(226,273,0,.83*f,()=>{g.globalCompositeOperation='screen';g.drawImage(mask,0,0)})
  }
  for(const [s,u] of active)impact(s,u-travel,light);
  for(const [x,y] of [[743,456],[951,477]])g.drawImage(bg,x,y,148,18,x,y,148,18);
  g.restore()
 }
 draw.shot=shot;draw.travel=travel;return draw
}
if(typeof module!=='undefined')module.exports=stardust;
