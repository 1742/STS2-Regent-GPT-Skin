// A uses the clean sanctuary plate and an independent transparent illustration.
const fs=require('fs'),{createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function main(){
 const plate=await loadImage(__dirname+'/../v008/background.png');
 const actor=await loadImage(__dirname+'/A-character.png');
 const a=createCanvas(actor.width,actor.height).getContext('2d');
 a.drawImage(actor,0,0);
 const data=a.getImageData(0,0,actor.width,actor.height).data;
 let l=actor.width,t=actor.height,r=-1,b=-1,clear=0;
 for(let y=0;y<actor.height;y++)for(let x=0;x<actor.width;x++){
   const alpha=data[4*(y*actor.width+x)+3];
   if(!alpha)clear++;
   if(alpha<32)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 if(!clear||r<0)throw Error('Check cutout alpha');
 const s=Math.min(865/(b-t+1),735/(r-l+1)),x=1256-(l+r)*s/2,y=13-t*s;
 console.log({l,t,r,b,clear,x,y,s});
 const g=createCanvas(plate.width,plate.height).getContext('2d');
 g.imageSmoothingQuality='high';g.drawImage(plate,0,0);
 for(let i=0;i<plate.height-880;i++){
   g.globalAlpha=.22*(1-i/(plate.height-880));
   g.drawImage(actor,0,b-1-i/s,actor.width,1/s,x+2*Math.sin(1.6*i),880+i,actor.width*s,1);
 }
 g.globalAlpha=1;g.drawImage(actor,x,y,actor.width*s,actor.height*s);
 fs.writeFileSync(__dirname+'/A-source.png',g.canvas.toBuffer('image/png'));
}
main().catch(e=>{console.error(e);process.exitCode=1});
