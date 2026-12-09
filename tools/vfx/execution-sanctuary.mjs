// Composite existing game layers in the original kneeling portrait's coordinates.
export async function sanctuaryAssets(C,loadImage,pose){
 const plate=await loadImage('design/select/background/v008/background.png')
 const sword=await loadImage('assets/vfx/sovereign/orbit/v001/sprite-large.png')
 const actor=C(pose.width,pose.height),g=actor.getContext('2d')
 g.imageSmoothingQuality='high'
 g.save();g.translate(1215,503);g.rotate(Math.PI/2)
 g.beginPath();g.rect(-260,-130,756,260);g.clip()
 // Extend the wrapped section hidden by the hands. Keep the crystal and
 // star guard at their original aspect ratio.
 const start=-166*1.22
 g.drawImage(sword,0,0,60,160,start-32,-97.6,73.2,195.2)
 g.drawImage(sword,60,0,21,160,start+73.2-32,-97.6,58,195.2)
 g.drawImage(sword,81,0,919,160,start+81*1.22,-97.6,919*1.22,195.2)
 g.restore()
 // The cutout follows the outside of the cuff and the underside of each finger.
 // The original profile, hands, clothes and boot remain in front of the prop.
 g.beginPath();g.rect(0,0,pose.width,pose.height)
 const hole=[[1193,1000],[1193,534],[1180,520],[1157,519],[1152,511],
  [1162,496],[1192,482],[1199,464],[1199,397],[1210,377],[1222,369],
  [1224,376],[1214,382],[1212,387],[1216,389],[1212,392],[1217,398],
  [1220,399],[1219,402],[1227,408],[1228,414],[1244,414],[1244,468],
  [1320,478],[1320,1000],[1228,1000],[1222,990],[1211,982],[1207,975],
  [1203,975],[1193,965]]
 g.moveTo(...hole[0]);for(const p of hole.slice(1))g.lineTo(...p)
 g.closePath();g.clip('evenodd');g.drawImage(pose,0,0)
 return {actor,plate}
}

export function sanctuaryPortrait({g,still,regal,bowed,plate,glow,fleck}){
 // v014 uses this clean plate under its separate hovering character.
 g.drawImage(plate,0,-68,1280,788)
 const shade=g.createLinearGradient(0,0,1130,0)
 shade.addColorStop(0,'#20132f90');shade.addColorStop(.56,'#24163769');shade.addColorStop(1,'#16173315')
 g.fillStyle=shade;g.fillRect(0,0,1280,720)
 glow(636,505,490,375,'#ea914b',.24)
 glow(923,570,520,56,'#ffb761',.12)
 g.imageSmoothingQuality='high'
 if(bowed)g.drawImage(still,-622,18,still.width*1.05,still.height*1.05)
 else if(regal)g.drawImage(still,-604,26,still.width*1.065,still.height*1.065)
 else g.drawImage(still,-697,12,still.width*1.1,still.height*1.1)
 const guardY=bowed?566:regal?589:566
 glow(640,guardY,43,43,'#ffb946',.36)
 fleck(640,guardY,9,1,0,'#fff3bf',.8)
}
