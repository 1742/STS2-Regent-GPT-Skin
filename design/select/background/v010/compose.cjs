const fs=require('fs'),{createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
// Keep v009 A's visible bounding-box centre fixed in plate coordinates.
const scale=.95*865/1427,x=1256-556*scale,y=445.5-722*scale;
async function compose(actor){
 const plate=await loadImage(__dirname+'/../v008/background.png');
 const g=createCanvas(plate.width,plate.height).getContext('2d');
 g.imageSmoothingQuality='high';g.drawImage(plate,0,0);
 // Reflect about the same water line as v009. The smaller tail now sits higher.
 const start=Math.round(879*2-(y+1435*scale));
 for(let i=0;i<plate.height-start;i++){
   g.globalAlpha=.22*(1-i/(plate.height-start));
   g.drawImage(actor,0,1434-i/scale,actor.width,1/scale,x+2*Math.sin(1.6*i),start+i,actor.width*scale,1);
 }
 g.globalAlpha=1;g.drawImage(actor,x,y,actor.width*scale,actor.height*scale);
 return g.canvas;
}
module.exports={compose,scale,x,y};
if(require.main===module)loadImage(__dirname+'/../v009/A-character.png').then(compose)
 .then(c=>fs.writeFileSync(__dirname+'/source.png',c.toBuffer('image/png')));
