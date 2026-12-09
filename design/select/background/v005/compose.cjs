// Composite the generated garment only. Coordinates refer to the 960px detail crop.
const fs=require('fs'),{createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function main(){
 const base=await loadImage(__dirname+'/../v004/source.png'),patch=await loadImage(__dirname+'/patch.png');
 const g=createCanvas(base.width,base.height).getContext('2d');
 g.drawImage(base,0,0);
 const old=g.getImageData(1080,90,320,320),layer=createCanvas(320,320).getContext('2d');
 layer.imageSmoothingQuality='high';layer.drawImage(patch,0,0,320,320);
 const fresh=layer.getImageData(0,0,320,320);
 const poly=[[296,390],[365,337],[377,282],[451,283],[500,274],[505,311],[542,329],[569,439],[605,669],[506,692],[439,665],[349,635],[307,591],[284,542],[282,459]];
 for(let y=0;y<320;y++)for(let x=0;x<320;x++){
   const u=x*3+1.5,v=y*3+1.5;let inside=false,d=Infinity;
   poly.forEach(([a,b],j)=>{
     const [c,e]=poly[(j+1)%poly.length],dx=c-a,dy=e-b;
     if((b>v)!=(e>v)&&u<a+dx*(v-b)/dy)inside=!inside;
     const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)));
     d=Math.min(d,Math.hypot(u-a-t*dx,v-b-t*dy));
   });
   const t=Math.max(0,Math.min(1,.5+(inside?d:-d)/26)),w=t*t*(3-2*t);
   for(let k=0;k<3;k++){const i=4*(320*y+x)+k;old.data[i]+=w*(fresh.data[i]-old.data[i])}
 }
 g.putImageData(old,1080,90);
 fs.writeFileSync(__dirname+'/source.png',g.canvas.toBuffer('image/png'));
}
main().catch(e=>{console.error(e);process.exitCode=1});
