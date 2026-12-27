// Advance in the same frame space as the baked flight and 60 Hz impact.
// Briefly carry the last reflection into the matching fracture masks.
module.exports=function surfaceLight(flightFrames){
 return {
  progress:0,gain:0,
  frame(i){
   this.progress=Math.min(1,1+i/flightFrames);
   const t=Math.max(0,Math.min(1,i/6));
   this.gain=1-t*t*(3-2*t)
  }
 }
};
