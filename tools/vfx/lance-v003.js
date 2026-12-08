// Preserve the selected sprite, including its alpha silhouette, at every phase.
// Project moving light and shadow onto the existing winding instead of swapping meshes.
function originalSpiral(tools,img){
 const {make,pi,T,S,C}=tools;
 const base=typeof module==='undefined'?spiralLance:require('./lance-v001.js');
 const wake=typeof module==='undefined'?spiralWake:require('./lance-wake.js');
 const surface=make(740,184),h=surface.getContext('2d');
 h.scale(2,2);
 function body(g,spin,engaged){
  h.globalCompositeOperation='source-over';
  h.clearRect(0,0,370,92);
  h.drawImage(img,0,0,370,92);
  h.globalCompositeOperation='source-atop';
  // Sweep across the near half of the cone. The crescent socket stays still.
  const phase=(spin/T)%1;
  function sweep(offset,width,color){
   h.fillStyle=color;
   for(let i=-2;i<6;i++){
    const edge=(j,side)=>{
     const a=(j/32-.5)*pi,turn=i+phase+offset+.80*S(a)/2+.14*a/pi+side*width*(.45+.55*C(a));
     const x=45+79*turn-1.45*turn*turn;
     const radius=Math.max(0,43*(1-(x-20)/350));
     const y=46-2*radius/43+radius*S(a);
     h.lineTo(x,y)
    };
    h.beginPath();
    for(let j=0;j<=32;j++)edge(j,-1);
    for(let j=32;j>=0;j--)edge(j,1);
    h.closePath();h.fill()
   }
  }
  h.save();h.beginPath();h.rect(42,0,297,92);h.clip();
  h.globalAlpha=engaged;
  sweep(.51,.205,'rgba(61,13,68,.23)');
  sweep(.06,.115,'rgba(255,196,93,.25)');
  sweep(.035,.046,'rgba(255,249,189,.49)');
  sweep(.018,.012,'rgba(255,255,245,.69)');
  h.restore();
  g.drawImage(surface,-366,-46,370,92);
 }
 return base(tools,null,1,wake(tools,body,false,true),true)
}
if(typeof module!=='undefined')module.exports=originalSpiral;
