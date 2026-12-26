// Render the offline example UI only. The accepted game plates already contain the sky.
const {createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const {once}=require('node:events')
const layout=require('../../../../assets/execution/lord/v334/studies/ending-wipe-turn/layout-study/proof.cjs')
async function main(){
  const card=await loadImage('assets/cards/game/seeking_edge.big.webp')
  const spec={title:'追踪之刃',card:'seeking_edge',value:92,over:17,turns:4,land:39,settle:43,layout:'H-7'}
  const canvas=createCanvas(1920,1080),g=canvas.getContext('2d')
  for(let i=0;i<235;i++){
    g.clearRect(0,0,1920,1080)
    layout.animate(g,card,spec,i<139?i:i-96,true)
    if(!process.stdout.write(Buffer.from(canvas.data())))await once(process.stdout,'drain')
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
