const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u,rad=Math.PI/180;
const add=([x,y],[u,v])=>[x+u,y+v],rot=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
// Monotone Hermite interpolation keeps contacts stationary and avoids overshoot.
function curve(t,keys){
 let i=keys.findIndex(k=>k[0]>t)-1;
 if(i<0)return keys[i===-1?0:keys.length-1].slice(1);
 const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=(t-a[0])/h;
 return a.slice(1).map((v,j)=>{
  const slope=k=>(keys[k+1][j+1]-keys[k][j+1])/(keys[k+1][0]-keys[k][0]);
  function tangent(k){if(!k||k===keys.length-1)return 0;const l=slope(k-1),r=slope(k);return l*r<=0?0:2*l*r/(l+r)}
  return mix(v,b[j+1],u*u*(3-2*u))+h*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
 });
}
const rigid=(o,a=0,p=[0,0])=>(x,y)=>add(o,rot([x-p[0],y-p[1]],a));
const span=([x,y],[X,Y],length)=>(u,v)=>{
 const a=Math.atan2(Y-y,X-x),d=Math.hypot(X-x,Y-y)/length;
 return add([x,y],rot([u,v*d],a-Math.PI/2));
};
export function pose(t){
 const [x,y,b,h]=curve(t,[[0,298,333,0,0],[.11,288,340,-5,-6],[.27,282,348,4,6],[.46,270,388,17,20],[.64,241,479,26,28],[.82,208,576,32,32],[.96,207,586,37,37],[1.08,209,595,39,42],[1.27,208,592,38,43],[1.6,208,593,38,44]]);
 const hip=[x,y],body=rigid(hip,b*rad,[298,333]),neck=body(296,173),head=rigid(neck,h*rad,[296,173]);
 const [kx,ky,ax,ay,foot]=curve(t,[[0,246,536,231,704,0],[.24,243,545,230,704,0],[.46,248,584,201,689,25],[.64,229,659,118,692,60],[.82,211,741,42,715,87]]);
 const [fx,fy]=curve(t,[[0,333,532],[.24,340,535],[.46,374,545],[.64,380,552],[.82,346,579],[1.08,344,581]]);
 const [ex,ey,wx,wy,angle]=curve(t,[[0,270,268,318,263,17],[.12,265,273,319,264,14],[.26,253,283,312,261,-18],[.43,232,291,292,242,-40],[.64,230,292,288,238,-43]]);
 const [u,v,turn]=curve(t,[[0,294,242,184],[.13,296,245,180],[.23,318,296,135],[.31,349,347,96],[.41,397,385,62],[.54,427,446,48],[.7,439,563,38],[.82,438,656,34],[.91,443,724,14],[.94,442,746,3],[.96,442,750,0]]);
 const shoulder=body(329,215+curve(t,[[0,0],[.48,5],[.96,20]])[0]),reach=[u,v];
 const elbow=curve(t,[[0,367,270],[.13,357,277],[.23,372,283],[.31,382,291],[.41,375,313],[.54,372,376],[.7,369,503],[.82,367,582],[.96,375,641],[1.08,365,647],[1.28,367,646]]);
 const [fall,hair,tail,cloth]=curve(t,[[0,0,0,0,0],[.14,.02,-3,1,-2],[.34,.09,1,-2,2],[.56,.33,13,5,8],[.74,.72,35,17,18],[.84,.96,43,27,21],[.99,1,36,17,8],[1.17,1,26,7,0],[1.39,1,29,2,0],[1.68,1,28,0,0]]);
 const rear=[kx,ky],ankle=[ax,ay],front=[fx,fy],p=body(ex,ey),q=body(wx,wy);
 return {
  hair:(X,Y)=>{const w=sat((Y-140+(280-X)*.35)/330),a=(h+(hair-h)*w)*rad;return add(add(neck,rot([X-296,Y-173],a)),[0,w*w*fall*30])},
  tail:(X,Y)=>{const w=sat((Y-420)/255),a=(fall*16+tail*w*.6)*rad;let [U,V]=rot([X-298,Y-333],a);return [x+U-fall*28,y+V*(1-.48*fall)+fall*22-tail*w*.9]},
  lining:(X,Y)=>{const w=Y/424;return [x+X*(1+.19*fall)-w*fall*36,y+Y*(1-.60*fall)-cloth*w]},
  rearThigh:span(hip,rear,200),rearShin:span(rear,ankle,170),rearBoot:rigid(ankle,foot*rad,[317,704]),
  farUpper:span(shoulder,elbow,94),farLower:span(elbow,reach,101),palm:rigid(reach,turn*rad),
  torso:body,cape:body,frontThigh:span(hip,front,200),frontShin:span(front,[317,704],170),boot:rigid([317,704],0,[317,704]),
  train:(X,Y)=>{const w=sat(Y/415);return [x+X*(1+.18*fall)-fall*Y*.25-cloth*w,y+Y*(1-.63*fall)-X*.13*fall-cloth*w*1.7]},
  fold:(X,Y)=>[x+X+fall*(18-Y*.45),y+Y*(1-.52*fall)-cloth*Y*.004],
  belt:body,nearUpper:span(body(258,219),p,94),nearLower:span(p,q,72),chestHand:(X,Y)=>rigid(q,(angle+b)*rad)(X*curve(t,[[0,.22],[.13,.25],[.24,.86],[.32,1]])[0],Y*curve(t,[[0,.45],[.12,.5],[.26,1]])[0]),
  head,eyes:head
 };
}
