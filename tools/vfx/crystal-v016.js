// v016 replaces only the central contact star. Times use the held VFX clock.
function crystalMeteor(ctx,wide=false,crush=null){
 const base=ctx.platesOnly?null:typeof module==='undefined'?paintedMeteor:require('./paint-v011.js');
 const {g,at,fill,r,out,rand}=ctx;
 const ink='#322539',dark='#63516c',violet='#a38caf',pink='#e4bfc5',cream='#ffe6bd',white='#fffaf0';
 // Root, height, lateral throw, width, delay. Leave a gap over the target.
 const plates=[[-51,99,-81,30,11],[35,138,47,45,0],[-24,153,-38,39,23],
  [65,77,79,23,36],[-70,54,-77,18,46],[14,73,14,21,20],[-11,59,-52,24,0],[48,56,49,18,8]];
 if(wide){
  for(const p of plates){p[0]*=1.18;p[1]*=1.4;p[2]*=1.38;p[3]*=1.42}
  plates.push([-91,109,-111,34,46],[87,132,97,38,35],[-44,165,-26,29,15],
   [23,106,83,31,52],[-103,53,-103,24,66],[102,62,93,27,54])
 }
 function burst(u,flight=null){
  if(u>(flight?830:530))return;
  // Short, flat lip at first contact. The shards rise out of this seam.
  if(!ctx.platesOnly)at(0,30,0,1-r(u,42,186),()=>{
   fill([[-119,5],[-33,-8],[-55,-24],[6,-13],[74,-24],[35,-7],[121,1],[9,10]],ink);
   fill([[-104,3],[-11,-6],[-33,-19],[6,-9],[59,-20],[26,-5],[102,0],[3,6]],white)
  });
  (ctx.contactPlates || plates).forEach(([root,h,dx,w,delay,travel=1,fracture],i)=>{
   const age=u-delay;if(age<0)return;
   // An external impact can release the actual standing facets on contact.
   const impulse=ctx.plateImpulse?.(root,dx,i);
   const rise=out(r(age,-(delay?0:40),105+i%3*16)),breakAt=impulse?impulse.time-delay:(fracture ?? (115+i%4*18));
   const split=r(age,breakAt,breakAt+225),fade=flight?1-r(age-breakAt,269,482):1-r(split,.12,.89);
   const side=Math.sign(dx),push=impulse?.direction??side,tip=dx*rise,H=h*rise,facet=ctx.facetIndex??i;
   // Two pieces share a diagonal fracture until the upper facet breaks free.
   const A=[-w*.45,0],B=[w*.48,0],C=[tip+w*.32,-H*.77],D=[tip,-H],E=[tip-w*.48,-H*.66];
   const F=[tip*.27,-H*.36],L=[E[0]*.61+A[0]*.39,-H*.40],R=[C[0]*.41+B[0]*.59,-H*.31];
   at(root,32+i%3*2,0,fade*r(age,delay?0:-22,12),()=>{
    g.save();g.globalAlpha*=1-r(split,.06,.51);g.translate(0,split*12);g.scale(1,1-split);
    fill([A,L,F,R,B],ink);fill([[A[0]+3,-2],L,F,[2,-4]],facet%2?pink:violet);
    fill([F,R,[B[0]-3,-3]],cream);g.restore();
    const reach=wide?166+17*(i%7):58+7*i;
    g.save();
    if(flight){
     // Preserve the v018 silhouette through lift. Only move the broken cap
     // onto a falling arc after it separates from the rooted facet.
     const t=age-breakAt,duration=230+rand(i+16)*74;
     const rest=Math.min(15,H*.12),f=flight(t,duration,H*.5-rest,34+rand(i+54)*46,reach*.81*travel);
     const size=1-.69*r(t,0,duration);
     g.translate(tip*.5+push*f.x,-rest-f.h);
     g.rotate(push*f.spin*(.85+i*.17));g.scale(size,size)
    }else{
     g.translate(tip*.5+side*split*reach,-H*.5-(wide?173:94)*split+(wide?255:174)*split*split);
     g.rotate(side*split*(.7+i*.18));g.scale(1-(wide?.55:.73)*split,1-(wide?.42:.57)*split)
    }
    g.translate(-tip*.5,H*.5);
    fill([L,E,D,C,R,F],ink);
    const T=[D[0],D[1]+4],M=[tip*.86,-H*.69],P=[F[0],F[1]-3];
    fill([[L[0]+2,L[1]-2],[E[0]+2,E[1]],T,M,P],side>0?white:violet);
    fill([T,[C[0]-2,C[1]],M],facet%3?cream:pink);
    fill([M,[C[0]-2,C[1]],[R[0]-2,R[1]-3],P],side>0?pink:white);
    fill([T,M,P,[M[0]-3,M[1]]],white);
    g.restore();
    if(impulse&&age>=breakAt)impulse.splinters(age-breakAt,tip*.42,-H*.36);
   })
  });
  if(ctx.platesOnly)return;
  // Small chips lead the larger pieces and fall away on separate arcs.
  for(let i=0;i<(wide?32:13);i++){
   const p=r(u,-15+i%5*9,265+rand(i)*223),side=i%2?1:-1;
   const d=side*(18+p*(79+rand(i+30)*123)*(wide?2.15:1)),h=(46+rand(i+57)*125)*(wide?1.38:1);
   const age=u+(i<14?18:-i%5*13),f=flight?.(age,165+rand(i)*143,0,h*(i%6===0?.8:.27),(145+rand(i+30)*214)*(ctx.chipReach ?? 1));
   const spin=f?f.spin:p,alpha=f?r(age,0,12)*(1-r(age,170,381)):r(p,0,.06)*(1-r(p,.54,.94));
   at(f?side*(17+f.x):d,f?27-f.h:29-4*h*p*(1-p)+49*p*p,side*(.52+3*spin),alpha,()=>{
    const k=(.36+rand(i+8)*.69)*(wide?1.55:1);g.scale(k,k);
    fill([[-5,1],[2,-19],[6,3],[-1,11]],dark);
    fill([[-4,1],[2,-17],[1,3],[-1,9]],i%3?white:cream);
    fill([[2,-17],[5,2],[1,3]],pink)
   })
  }
 }
 if(crush)return crush(ctx,burst);
 const art=base(ctx,burst);
 if(wide){
  art.wide=true;
  // Secondary rock chips peel off after the nine original slabs separate.
  art.chips=u=>{
   for(let i=0;i<17;i++){
    const age=u-66-i%6*15,p=r(age,0,390+rand(i+38)*150);
    if(p<=0||p>=1)continue;
    const side=i%2?1:-1,k=(.5+rand(i+15)*.79)*(1-.44*p);
    const x=side*(21+out(p)*(126+rand(i+81)*215)),y=-18-4*p*(1-p)*(47+rand(i+43)*146)+165*p*p;
    at(x,y,side*(i+p*4),r(p,0,.07)*(1-r(p,.52,.96)),()=>{
     g.scale(k,k);
     fill([[-19,-6],[-6,-19],[15,-10],[19,4],[2,17],[-14,10]],ink);
     fill([[-17,-6],[-5,-17],[13,-9],[0,1],[-12,7]],violet);
     fill([[0,1],[13,-9],[16,3],[2,14],[-12,7]],dark);
     fill([[-16,-6],[-5,-17],[11,-10],[-5,-12]],cream)
    })
   }
  }
 }
 return art
}
if(typeof module!=='undefined')module.exports=crystalMeteor;
