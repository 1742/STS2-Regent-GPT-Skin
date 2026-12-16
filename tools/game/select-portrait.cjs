const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
const {createCanvas,loadImage}=require(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=path.join(root,'assets/select/portrait/v002/');
const read=n=>loadImage(dir+'source/'+n+'.png');
const save=(g,name)=>fs.writeFileSync(dir+name+'.png',g.canvas.toBuffer('image/png'));
function ctx(w,h){const g=createCanvas(w,h).getContext('2d');g.imageSmoothingQuality='high';return g}
async function main(){
 fs.mkdirSync(dir+'export',{recursive:true});
 const a=await read('portrait'),paint=await read('palette'),g=ctx(a.width,a.height);
 // Use only the new background colour. Keep the approved face and costume pixel for pixel.
 g.drawImage(paint,0,0);const rgb=g.getImageData(20,20,1,1).data;
 g.drawImage(a,0,0);const im=g.getImageData(0,0,a.width,a.height),d=im.data;
 for(let i=0;i<d.length;i+=4){
   const k=Math.max(0,Math.min(1,(Math.min(d[i+1],d[i+2])-d[i]-4)/74));
   if(k)for(let j=0;j<3;j++)d[i+j]=d[i+j]*(1-k)+rgb[j]*k;
 }
 g.putImageData(im,0,0);save(g,'source/copper-source');
 const h=ctx(132,196);h.drawImage(g.canvas,0,0,132,196);h.strokeStyle='#ffffff40';h.lineWidth=2;h.strokeRect(1,1,130,194);save(h,'export/copper');
}
main().catch(e=>{console.error(e);process.exitCode=1});
