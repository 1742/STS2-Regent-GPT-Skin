const layers={},sprites={}
const names={G:'虚空常态',A:'双镜',B:'隙中眼',D:'失同步'}
const hues={G:'#ffdea0',A:'#be94ff',B:'#ffcd6c',D:'#6cfaff'}
function spacePlate(id,key){
 const tag=id+key
 if(!layers[tag]){
  const g=surface(352,288,R);g.translate(176,146)
  spaceFns[id](g,worlds[key])
  // Fade ambient light below the soles before it reaches the health strip.
  const fade=g.createLinearGradient(0,100,0,108)
  fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0')
  g.globalCompositeOperation='destination-in'
  g.fillStyle=fade;g.fillRect(-176,-146,352,288)
  layers[tag]=g.canvas
 }
 return layers[tag]
}
function sprite(id){
 if(!sprites[id]){
  const s=surface(212,238,R);s.translate(106,119);actor(s,id);sprites[id]=s.canvas
 }
 return sprites[id]
}
function paint(g,key,id,env=id,opacity=1){
 g.save()
 g.drawImage(worlds[key],0,0,1280,720)
 g.translate(320,anchor)
 ellipse(g,0,102.5,58,7,'#0b071d77')
 if(spaceFns[env]){
  g.save();g.globalAlpha=opacity;g.drawImage(spacePlate(env,key),-176,-146,352,288);g.restore()
 }
 g.drawImage(sprite(id),-106,-119,212,238)
 if(spaceFns[env]){
  g.save();g.globalAlpha=opacity;front(g,env,id);g.restore()
 }
 g.restore()
}
