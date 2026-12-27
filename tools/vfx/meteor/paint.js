// The artwork uses local coordinates. The default trail uses flat fills.
// The moon is painted as one illustration, then cut along the moving fracture masks.
function paintedMeteor({g,at,fill,line,star,r,out,rand,slabs,mix,trailPalette,surface},contact=null,ownDebris=false){
 const Path=typeof Path2D==='undefined'?require('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas').Path2D:Path2D;
 const paths=new Map(),ink='#362c42',shade='#54465f',mauve='#88768e',lilac='#b6a6bb',rose='#e2ccd1',ivory='#fff1db',sun='#ffdb94',hot='#fffaf0';
 function shape(d,c,edge,w=1){
  if(!paths.has(d))paths.set(d,new Path(d));
  const p=paths.get(d);
  if(c){g.fillStyle=c;g.fill(p)}
  if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}
  return p
 }
 function sky(t,night){
  if(!night)return;
  const f=out(t/165)*(1-r(t,370,850));
  at(0,0,0,f,()=>{
   const wash=g.createLinearGradient(0,55,0,465);
   wash.addColorStop(0,'rgba(10,10,29,.79)');wash.addColorStop(.4,'rgba(21,17,43,.55)');
   wash.addColorStop(.78,'rgba(32,24,47,.15)');wash.addColorStop(1,'rgba(32,24,47,0)');
   g.fillStyle=wash;g.fillRect(0,55,1280,410);
   for(let j=0;j<38;j++)at(35+rand(j)*1210,69+rand(j+74)*161,0,.22+.35*rand(j+17),()=>{
    if(j%9===0)star(3.3,.65,ivory);else{g.fillStyle=lilac;g.fillRect(0,0,1.6,1.6)}
   })
  })
 }
 // Flat, interrupted lips around shallow hollows, with the light on the leading side.
 function hollow(x,y,a,s,light){
  at(x,y,a,1,()=>{
   g.scale(s,s);
   shape('M-22 0Q-18-14 0-15L15-10 23-2Q22 12 4 15L-12 11Z',light?mauve:shade);
   shape('M-18 0Q-9-12 7-10L19-4 14 3Q10-4 1-4L-7-2 -12 4Z',light?shade:ink);
   const lip='M-23 2L-13 9Q4 18 23-2L19 8 5 16-10 14Z';
   shape(lip,light?ivory:lilac);
   if(surface?.gain){
    const d=(x+.53*y+89-161*surface.progress)/34;
    at(0,0,0,surface.gain*Math.exp(-d*d),()=>shape(lip,'#f7ffff'))
   }
   shape('M-10-16L-3-19 9-17 1-17Z',light?rose:mauve);
  })
 }
 const boundary='M-96-12L-83-50 -61-62 -42-85Q-15-91 2-86L29-81 39-87 68-63 80-42 94-23 91 8Q85 42 56 65L30 79 0 85-27 71-52 70-74 48-85 19Z';
 function moon(){
  const p=shape(boundary,lilac,ink,4);g.save();g.clip(p);
  // Broad terminator with broken ledges. The interior stays quiet at battle size.
  shape('M-108-104H106V104H-99L-57 53Q-3 60 29 21L20 23Q61-18 39-71L32-97Z',rose);
  shape('M-99-105H22Q56-61 26-21L34-24Q-6 32-46 26L-34 32Q-71 34-104 13Z',mauve);
  shape('M-105-91L-5-108 11-68 0-48 7-50Q-27-4-69-10L-60-4-96-9Z',shade);
  shape('M-90-52L-59-62-43-84-16-89-39-70-47-53-66-46-74-30Z',lilac);
  shape('M-94-13L-79 2-61 9-68 14-36 22-48 24-74 18-67 29-83 24Z',shade);
  shape('M42-80Q83-27 59 11L65 6Q45 57-15 75L-2 78-33 85 31 94 112 34 98-63Z',ivory);
  shape('M69-37L79-25 75-15 81-22 82-4 73 10 77-7Z',lilac);
  shape('M-44 46L-23 49-1 42-9 50 11 46-10 57-32 57Z',mauve);
  shape('M8 69L30 58 22 66 47 53 34 66Z',lilac);
  // A curved reflection below the crater rims and the inked fractures.
  if(surface?.gain)at(0,0,.49,surface.gain,()=>{
   const x=-89+161*surface.progress;
   const sheen=g.createRadialGradient(x-126,0,78,x-126,0,179);
   sheen.addColorStop(0,'#a2caff00');sheen.addColorStop(.36,'#bbdcff69');
   sheen.addColorStop(.5,'#e6f8ffaa');sheen.addColorStop(.73,'#b0d5ff48');
   sheen.addColorStop(1,'#aacfff00');
   g.globalCompositeOperation='screen';g.fillStyle=sheen;g.fillRect(-105,-105,210,210);
   at(x,0,0,.66,()=>shape('M-20-68Q1-36 0-11L-4-16Q-2-39-20-68ZM0-3Q1 22-11 51Q-6 31-5 10Z','#f5ffff'))
  });
  hollow(-36,-35,-.55,1.08,false);hollow(-56,-6,-.35,.37,false);
  hollow(39,4,-1.08,.57,true);hollow(29,12,-1,.18,true);
  hollow(37,-45,.95,.49,true);hollow(-49,39,.55,.47,false);
  shape('M-11-70L-2-53-7-59-14-55-9-63ZM-72 28L-65 36-58 39-66 39ZM-24-1L-7-8-16 1ZM43 34L49 22 53 24Z',shade);
  shape('M-68-44L-52-52-55-48ZM-18 16L-9 11-4 12ZM52-28L56-16 53-19ZM-35 62L-20 65-27 67Z',ivory);
  // A few connected fissures and exposed pale core. Avoid outlining every facet.
  shape('M-80 49L-39 24-29 27-4 4-12-7 9-16 8-34 25-54 16-35 18-13-5-4 4 5-26 32-39 29ZM0 5L26 23 48 19 71 44 45 24 25 28ZM-4 5L-7 32-18 44-11 31Z',ink);
  shape('M-63 40L-39 26-28 29 0 5-8-5 13-14 12-33 23-52 14-32 15-13-5-4 3 5-27 31-39 28ZM0 6L27 25 47 21 64 38 46 23 26 27Z',sun);
  at(1,5,.24,1,()=>{star(23,4,ivory);star(14,2,hot)});
  g.restore();shape('M68-63L80-42 94-23 91 8Q85 42 56 65L30 79 0 85',null,sun,3);
 }
 // On contact the matching cut edges light up.
 function slab(j,h){
  const p=slabs[j];g.save();g.beginPath();
  p.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
  moon();
  if(h>0){
   g.clip(paths.get(boundary));
   at(0,0,0,h,()=>{line([...p,p[0]],sun,8);line([...p,p[0]],hot,3)})
  }
  g.restore()
 }
 function bow(){
  shape('M28-100Q122-70 112 7L108-5Q105 73 37 101L53 87 14 102Q98 60 98-9Q96-66 28-100Z',ivory);
  shape('M56-86Q108-54 102 7Q101 35 78 63Q113 5 83-53Z',sun);
  shape('M104-50Q126-13 111 29M94 60L82 74',null,ivory,1.5)
 }
 const wake=trailPalette??{shade,mauve,lilac,rose,ivory,sun};
 function trail(o,a,t){
  const {shade,mauve,lilac,rose,ivory,sun}=wake;
  const u=t-270,p=out((u-50)/295);
  // Draw the flame as separate brush-shaped tongues along the curved orbit.
  // Each entry is distance behind the head, then signed offset from the orbit.
  function tongue(pts,c){
   fill(pts.map(([d,w])=>{
    const v=a-(d+.14*p+.07*Math.max(0,1-d*7)*Math.abs(w)/100)*(.73+.38*r(t,80,270)),q=o.point(v),ang=o.tangent(v);
    const offset=w*(1-.45*p)+Math.sin(14*d+t*.018)*d*9;
    return [q[0]-Math.sin(ang)*offset,q[1]+Math.cos(ang)*offset]
   }),c)
  }
  at(0,0,0,r(t,15,65)*(1-r(u,50,270)),()=>{
   tongue([[0,-90],[.26,-101],[.57,-75],[.5,-62],[.98,-43],[.79,-26],[1.13,3],[.69,26],[.74,34],[.36,84],[.13,89],[0,72]],shade);
   tongue([[0,-80],[.26,-97],[.48,-82],[.34,-77],[.65,-53],[1.12,-37],[.76,-17],[.86,-9],[.38,8],[.11,27]],lilac);
   tongue([[0,-92],[.15,-99],[.33,-94],[.22,-90],[.6,-63],[.48,-60],[.79,-38],[.36,-54],[.19,-41],[.09,-66]],ivory);
   tongue([[.08,-87],[.39,-70],[.31,-64],[.6,-48],[.26,-58]],sun);
   tongue([[0,90],[.15,101],[.28,87],[.23,88],[.48,61],[.4,61],[.81,27],[.59,34],[.65,23],[.31,38],[.17,20]],rose);
   tongue([[0,98],[.11,105],[.31,88],[.19,92],[.56,54],[.37,62],[.25,65],[.15,77],[.04,66]],ivory);
   tongue([[.08,56],[.39,21],[.3,21],[.71,-4],[.52,1],[.6,-10],[.24,-3],[.13,12]],mauve);
   tongue([[.09,-7],[.23,-29],[.2,-19],[.51,-29],[.3,-13],[.32,-9],[.16,3]],ivory);
   tongue([[.16,112],[.27,99],[.47,85],[.29,102]],sun);
   tongue([[.27,-109],[.62,-83],[.47,-87]],rose);
   for(let i=0;i<20;i++){
    const f=(rand(i)+t*.0015)%1,v=a-.73*f;
    at(...o.point(v),o.tangent(v),1-f,()=>at(0,(i%2?1:-1)*(86+rand(i+8)*66)*(1-.54*f),0,1,()=>{
     if(i%4===0)star(6,1.3,ivory);else fill([[-16,0],[2,-3],[6,1],[-3,2]],i%3?rose:sun)
    }))
   }
  })
 }
 // Shallow, uneven lifted plates. Gaps are dark wedges with an intermittent lip.
 function ground(u,far,layered=false,fadeTime=u){
  const p=out(u/145);
  at(0,6,0,1-r(fadeTime,360,895),()=>{
   if(!layered){
    // The offline arena is a single image. Reserve the feet of each test enemy
    // and the neighbouring creature. In game this layer belongs behind actors.
    g.beginPath();g.rect(-300,-55,600,120);
    g.moveTo(-54,-53);g.lineTo(56,-53);g.lineTo(56,-3);
    g.lineTo(-13,far?1:6);g.lineTo(-54,-2);g.closePath();
    if(!far)g.rect(153,-50,110,66);
    g.clip('evenodd');
   }
   g.scale(.45+.55*p,.34+.66*p);
   shape('M-186 4L-122-7-82-6-63-15-13-10 20-15 68-10 88-14 115-5 171 0 131 7 91 8 56 19 8 16-23 24-58 16-113 15-98 10Z','#211b2bd9');
   shape('M-177 1L-110-9-72-6-88 0-128 0-99 3ZM-76-7L-57-21-22-12-37-5ZM43-9L81-21 110-8 81-4ZM90 3L131-6 159 1 117 4ZM-83 10L-49 4-33 15-90 13ZM34 12L72 5 99 7 58 15Z','#534957');
   shape('M-110-9L-72-6-99-5ZM-76-7L-57-21-35-15-56-16ZM43-9L81-21 93-15 76-16ZM90 3L131-6 141-4ZM-83 10L-49 4-61 9Z','#a38a90');
   shape('M-42 1L-89-2-110 5-153 3-209 13-157 6-111 9-88 4ZM16 4L78 0 105 10 154 9 192 18 152 12 101 14 77 5ZM-11 5L-35 19-64 20-84 32-59 23-30 23 3 9ZM42 6L58 18 90 22 102 28 88 24 53 21Z','#211b27');
   at(0,0,0,1-r(u,90,510),()=>{
    shape('M-127 3L-87 0-64 4-95 3ZM-54-15L-26-8-47-9ZM42-7L78-16 65-9ZM48 4L78 2 106 11 77 5ZM-5 6L-29 19-52 20-32 17Z',sun);
    shape('M-68 1L-32-3 3 0 50-5 31 2 55 4 10 5-24 12-11 5Z',ivory)
   })
  })
 }
 function cloud(x,y,size,side,age,seed,alpha){
  at(x,y,side*(age*.44-.12),alpha*.91,()=>{
   g.scale(side*size*(.83+rand(seed)*.4),size*(.55+.33*rand(seed+41)));
   if(seed%2){
    shape('M-2.2 .55Q-1 .28-.8-.35Q-.55-.68-.3-.59C.02-1.43 1.28-.83 1.02-.17Q1.58 .38 .82 .69Q.32 .92-.16 .56Q-.77 .85-1.2 .53Z',shade);
    shape('M-1.8 .53Q-.96 .12-.81-.36L-.6-.44Q-.22-.38-.14-.7C.4-1.23 1.12-.51 .78-.17Q.62-.56 .22-.31Q-.07 .01 .3 .24Q-.36-.07-.66 .22Z',mauve);
    shape('M-.27-.66Q.47-1.29 .88-.42Q.4-.88-.27-.66ZM-1.16 .12Q-.8-.6-.44-.38Z',rose)
   }else{
    shape('M-2 .4Q-.9 .31-.51-.31C-.02-.98 .46-.94 .67-.41Q1.4-.46 1.31 .31Q.95 .88 .44 .58Q.13 .92-.5 .4Z',shade);
    shape('M-1.67 .39Q-.89 .26-.49-.32Q.28-1.1 .57-.34Q-.04-.6-.21 .13Q-.72 .04-1.67 .39ZM.4 .22Q.94-.58 1.16 .26Q.9-.03 .4 .22Z',mauve);
    shape('M-.49-.32Q.05-.95 .39-.57Q.04-.72-.49-.32Z',rose)
   }
   if(age<.42)at(0,0,0,1-r(age,.13,.42),()=>shape('M-1.8 .39Q-.85 .07-.6-.42Q-.83 .17-1.8 .39Z',sun))
  })
 }
 function impact(u){
  const p=out(u/350);
  for(const side of [-1,1])at(0,33,0,1-r(u,105,400),()=>{
   g.scale(side*(.22+.78*p)*(side>0?1.08:1),.55+.45*p);
   shape('M11 0Q135 2 222-62Q195-28 150-17L170-19Q125 3 11 0Z',ivory);
   shape('M75-18L142-34 122-25 190-57Q128-19 75-18ZM128 6Q234-4 263-47Q247-3 128 6Z',rose);
   shape('M90 1L167-13 146-5 199-10Z',sun)
  });
  if(!ownDebris)for(let i=0;i<40;i++){
   const a=Math.PI*(1+rand(i)),d=(49+rand(i+78)*200)*(.16+p);
   at(Math.cos(a)*d+26*p,Math.sin(a)*d*.66+u*u*.00042,a+u*.002,1-r(u,85,330+i%6*46),()=>{
    if(i%5===0){star(7,1.6,ivory);return}
    fill([[-13,0],[3,-4],[10,1],[0,5]],i%3?shade:mauve);
    fill([[-13,0],[3,-4],[10,1],[2,-1]],i%2?sun:ivory)
   })
  }
  if(contact)return contact(u);
  at(0,5,0,1-r(u,58,193),()=>{
   shape('M-140 19L-51-5-80-36-19-13-9-62 13-14 63-53 44-19 126-32 61 3 89 13 18 11-37 29-15 13Z',ink);
   shape('M-133 17L-42-4-66-26-12-7-8-47 9-7 49-38 31-14 113-29 39 3 71 9 9 7-24 20-10 9Z',sun);
   shape('M-100 11L-19-3-24-10-5-6 0-26 6-4 93-23 22 1 42 5-9 5Z',hot);
   at(0,0,-.28,1,()=>star(75,7,hot))
  })
 }
 return {sky,moon,slab,bow,trail,ground,cloud,impact}
}
if(typeof module!=='undefined')module.exports=paintedMeteor;
