// Reuse the E2 sampler and the foreground of the local battle reference.
// Run this function inside the renderer with the original 1280 x 720 HUD.
module.exports=async function compose({folder,ids,lifts}){
 const get=async src=>{const i=new Image();i.src=src;await i.decode();return i}
 art.E2=await get(inputs.E2)
 const arena=await get(inputs.dark)
 rig.init()
 events=schedule(19,'usual')
 const overlay=battleOverlay(arena)
 const result={}
 for(const id of ids){
  const bg=await get(root+'assets/character/lord/void/'+folder+'/source/'+id+'.png')
  const g=surface(1280,720)
  g.imageSmoothingQuality='high'
  // Lift distant horizons clear of both enemy foot positions.
  const lift=lifts[id]||0
  const sy=Math.round(bg.height*.72)
  g.drawImage(bg,0,0,bg.width,sy,0,-lift,1280,518)
  g.drawImage(bg,0,sy,bg.width,bg.height-sy,0,518-lift,1280,202+lift)
  for(const [x,y,w] of [[819,446,53],[1023,463,58]]){
   g.fillStyle='#0c0c205e'
   g.beginPath();g.ellipse(x,y,w,6,0,0,2*Math.PI);g.fill()
  }
  g.drawImage(overlay.canvas,0,0)
  worlds[floor]=g.canvas
  // Identical pose and camera, only toggle the D6 burst.
  for(const key of ['idle','glitch']){
   const plan=events
   if(key==='idle')events=[]
   if(display(290)!==(key==='idle'?'E':'D'))throw Error('unexpected pose')
   result[id+'-'+key]=screen.toDataURL().split(',')[1]
   events=plan
  }
 }
 return result
}
