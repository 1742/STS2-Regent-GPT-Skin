// Sample the approved concept directly. Only the teal backing has green above red.
function moonForge(image,make){
 const texture=make(image.width,image.height),ctx=texture.getContext('2d');
 ctx.drawImage(image,0,0);
 const pixels=ctx.getImageData(0,0,image.width,image.height),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  const a=Math.max(0,Math.min(1,(24-(d[i+1]-d[i]))/23));
  d[i+3]=Math.round(255*a)
 }
 ctx.putImageData(pixels,0,0);
 return function({g,at,glow,line}){
  const hot=(h,w)=>at(0,0,0,h,()=>{
   glow(0,0,w*1.8,46,'#ff9b32',.95);
   line([[-w,0],[w,0]],'#fff5bd',4)
  });
  return {
   ram(t,h){
    // Continue the neck past the top of the arena even at full extension.
    g.drawImage(texture,520,0,220,2,-44,-525,88,266);
    g.drawImage(texture,280,0,700,660,-140,-260,280,264);
    hot(h,94)
   },
   anvil(h){
    // Align the flat working surface rather than the centre of the horn.
    g.drawImage(texture,200,780,810,440,-193,-9,324,116);
    hot(h,101)
   }
  }
 }
}
if(typeof module!=='undefined')module.exports=moonForge;
