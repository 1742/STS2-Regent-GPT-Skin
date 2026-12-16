function bladeOrbit(){
 // Local Godot Curve2D handles, sampled by distance before applying the Path2D transform.
 const knots=[[0,0,0,0,-16.632,-119.646],[-36.9344,211.325,36.9344,-211.325,139.842,-282.813],[-.387668,0,.387668,0,19.2266,-629.169],[39.851,-223.279,-39.851,223.279,-158.67,-458.995],[0,0,0,0,-18.0291,-119.646]];
 const pts=[];let length=0;
 for(let j=0;j<4;j++)for(let k=0;k<=100;k++){
  const t=k/100,u=1-t,a=knots[j],b=knots[j+1],p=[0,1].map(d=>u**3*a[4+d]+3*u*u*t*(a[4+d]+a[2+d])+3*u*t*t*(b[4+d]+b[d])+t**3*b[4+d]);
  if(pts.length){const q=pts.at(-1);length+=Math.hypot(p[0]-q[0],p[1]-q[1])}
  pts.push([...p,length])
 }
 return {pts,length};
}
if(typeof module!=="undefined")module.exports=bladeOrbit;
