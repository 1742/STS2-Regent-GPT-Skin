// World-space neck rig. The jaw and skull stay in the same local frame as
// the beam. The neck follows a cubic spine with a moving shoulder and nape.
function breathRig(g,dragon,fixedOpen=false){
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,q)=>a+(b-a)*q;
 const ease=(t,a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
 const scale=.413,join=1030,mid=338;
 function pose(t,far){
  const entry=ease(t,18,205),exit=ease(t,755,1070),lift=ease(t,269,566);
  const recoil=ease(t,219,273)*(1-ease(t,273,353));
  const settle=ease(t,516,620)*(1-ease(t,620,738));
  const x=468+lift*(far?102:66)-12*recoil-8*settle;
  const y=265+10*ease(t,151,219)-lift*69-12*recoil+9*settle;
  const X=far?1024:815,Y=far?456:440,start=468;
  // Both casts open straight down. Interpolate the beam bearing, so the
  // head rotates evenly instead of snapping through most of its arc early.
  const q=ease(t,254,530),tilt=q*Math.atan2(X-x,Y-y);
  const ground=mix(450,Y,q),end=mix(start,x,ease(t,254,320))+(ground-y)*Math.tan(tilt);
  const angle=Math.PI/2-tilt-.98-.32*(1-entry)-.29*exit-.07*ease(t,700,790);
  return {x:x-165*(1-entry)-208*exit,y:y-395*(1-entry)-388*exit,angle,
   start,end,ground,sweep:(end-start)/(X-start),entry,exit};
 }
 // Map two triangles per mesh cell. Overdraw subpixel seams within the
 // silhouette. The last cross section matches the rigid skull exactly.
 function triangle(src,dst){
  const [[u,v],[a,b],[c,d]]=src,[[x,y],[i,j],[k,l]]=dst;
  const det=(a-u)*(d-v)-(b-v)*(c-u);
  const A=((i-x)*(d-v)-(k-x)*(b-v))/det,B=((j-y)*(d-v)-(l-y)*(b-v))/det;
  const C=((k-x)*(a-u)-(i-x)*(c-u))/det,D=((l-y)*(a-u)-(j-y)*(c-u))/det;
  g.save();
  g.transform(A,B,C,D,x-A*u-C*v,y-B*u-D*v);
  const U=Math.min(...src.map(q=>q[0])),V=Math.min(...src.map(q=>q[1]));
  g.drawImage(dragon,U-6,V-6,39,170,U-6,V-6,39,170);g.restore()
 }
 function draw(t,p,jaw){
  const {x,y,angle,entry,exit}=p,co=Math.cos(angle),si=Math.sin(angle);
  const dx=(join-1403)*scale,dy=(mid-592)*scale;
  const nx=x+dx*co-dy*si,ny=y+dx*si+dy*co;
  const pull=ease(t,204,466),wave=ease(t,246,385)*(1-ease(t,385,578));
  const off=330*(1-entry)+320*exit;
  const root=[-116,237+65*pull-23*wave-off];
  const shoulder=[44,202-105*pull-56*wave-off];
  const tangent=angle+.35,reach=175-22*pull;
  const nape=[nx-reach*Math.cos(tangent),ny-reach*Math.sin(tangent)+26*wave];
  function section(f){
   const h=1-f,u=join*f;
   const center=[0,1].map(j=>h**3*root[j]+3*h*h*f*shoulder[j]+3*h*f*f*nape[j]+f**3*[nx,ny][j]);
   const turn=mix(-.15,angle,ease(f,.15,1))-.13*Math.sin(Math.PI*f);
   // Follow the painted centre of each source cross section.
   const cy=mid+110*h*h-68*Math.sin(Math.PI*f);
   const w=scale*(1+.22*h);
   return [0,125,220,310,400,490,585,740].map(v=>({src:[u,v],dst:[center[0]-(v-cy)*w*Math.sin(turn),center[1]+(v-cy)*w*Math.cos(turn)]}))
  }
  let left=section(0);
  for(let i=1;i<=40;i++){
   const right=section(i/40);
   for(let row=1;row<left.length;row++)for(const tri of [[left[row-1],right[row-1],left[row]],[right[row-1],right[row],left[row]]]){
    const dst=tri.map(v=>v.dst);
    // Expand the clip perpendicular to each edge by one pixel without
    // changing texture coordinates (thin triangles need edge normals).
    const expanded=dst.map(([x,y],j)=>{
     const [a,b]=dst[(j+1)%3],[c,d]=dst[(j+2)%3],m=Math.hypot(a-x,b-y),n=Math.hypot(c-x,d-y);
     const ux=(a-x)/m,uy=(b-y)/m,vx=(c-x)/n,vy=(d-y)/n;
     const k=.8/Math.max(.015,Math.abs(ux*vy-uy*vx));
     return [x-k*(ux+vx),y-k*(uy+vy)]
    });
    g.save();g.beginPath();for(const q of expanded)g.lineTo(...q);g.closePath();g.clip();
    const src=tri.map(v=>v.src);
    triangle(src,dst);g.restore()
   }
   left=right
  }
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.translate(-1403,-592);
  if(fixedOpen){
   // Keep both jaws in the original undivided head artwork throughout.
   const left=join-2,w=dragon.width-left,h=dragon.height;
   g.drawImage(dragon,left,0,w,h,left,0,w,h)
  }else jaw(1-ease(t,80,215),join-2);
  g.restore()
 }
 return {pose,draw}
}
if(typeof module!=='undefined')module.exports=breathRig;
