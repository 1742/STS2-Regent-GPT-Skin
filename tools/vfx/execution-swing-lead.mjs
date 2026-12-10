import fs from 'node:fs'

// Run through execution-opening-v001.mjs --swing-v002 to share the battle rig
// and the original fracture timing without rebuilding the historical cut.
export async function leadIn({root,tmp,ff,enc,g,c,loadImage,sk,idle,S,raster,orb,mix,smooth,breakAway,glow,version}){
 const dir=root+'/swing/'+version
 const night=version==='v003'
 const plate=await loadImage(night?dir+'/sanctuary.png':'design/select/background/v008/background.png')
 const start=await loadImage(dir+'/start.png')
 let origin
 for(let i=0;i<32;i++){
  const t=i/30,f=10+i*1.65,p=smooth(10,31,i)
  sk.setToSetupPose()
  idle.apply(sk,-1,t,true,[],1,S.MixBlend.replace,S.MixDirection.mixIn)
  sk.updateWorldTransform(S.Physics.update)
  const hand=sk.findBone('far_hand')
  const hx=648+hand.worldX+60*hand.a+38*hand.b
  const hy=1572-hand.worldY-60*hand.c-38*hand.d-158+6*Math.sin(t*Math.PI/2)
  const z=.137*Math.pow(night?5.6:5.05,p)
  const x=mix(320+(hx-620)*.137,720,p)-hx*z
  const y=mix(498+(hy-1572)*.137,245,p)-hy*z
  const ox=x+hx*z,oy=y+hy*z
  if(i===3)origin=[ox,oy]
  if(night){
   // Keep the horizon below the distant columns and match the take at the cut.
   const horizon=Math.round(mix(447,612,p)),line=Math.round(plate.height*.85)
   g.drawImage(plate,0,0,plate.width,line,0,0,1280,horizon)
   g.drawImage(plate,0,line,plate.width,plate.height-line,0,horizon,1280,720-horizon)
  }else{
   g.drawImage(plate,-90*p,-95*p,1280+240*p,720+135*p)
   g.fillStyle='#10143155';g.fillRect(0,0,1280,720)
  }
  breakAway(f,...(origin||[ox,oy]))
  g.drawImage(raster(),x,y,1120*z,1632*z)
  const flash=smooth(1,5,i)*(1-smooth(5,14,i))
  glow(ox,oy,110+100*z,90+100*z,'#ffbf54',.16+.75*flash)
  const size=336*z
  g.drawImage(orb(t,8,2),ox-size/2,oy-size/2,size,size)
  // Match on the star instead of dissolving two different faces together.
  if(i>=30)g.drawImage(start,0,0,1280,720)
  const glint=smooth(26,30,i)*(1-smooth(30,32,i))*(night ? .42 : 1)
  glow(ox,oy,185,145,'#ffcf76',glint*.72)
  glow(ox,oy,280,4,'#fff3cb',glint)
  glow(ox,oy,230,5,'#ffdd96',flash)
  fs.writeFileSync(tmp+'/f'+i+'.jpg',c.toBuffer('image/jpeg',97))
 }
 ff('-framerate','30','-i',tmp+'/f%d.jpg',...enc,dir+'/lead.mp4')
 for(let i=0;i<32;i++)fs.unlinkSync(tmp+'/f'+i+'.jpg')
 fs.rmdirSync(tmp)
}
