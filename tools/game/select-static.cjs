// Stage the approved still and both native button states in the Godot build.
const fs=require('fs'),path=require('path');
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
async function main(project){
 const design=path.resolve(__dirname,'../../design/select');
 const icons=path.join(project,'images/packed/character_select');
 const scenes=path.join(project,'scenes/screens/char_select');
 for(const dir of [icons,scenes,path.join(project,'gpt_regent')])fs.mkdirSync(dir,{recursive:true});
 fs.copyFileSync(path.join(__dirname,'select-static.tscn'),path.join(scenes,'char_select_bg_regent.tscn'));
 fs.copyFileSync(design+'/background/v010/source.png',path.join(project,'gpt_regent/select.png'));
 fs.copyFileSync(design+'/portrait/v002/copper.png',path.join(icons,'char_select_regent.png'));
 // The original green plate provides a clean silhouette, including gaps in the hair.
 const a=await loadImage(design+'/portrait/v001/A-source.png');
 const g=createCanvas(a.width,a.height).getContext('2d');g.drawImage(a,0,0);
 const im=g.getImageData(0,0,a.width,a.height),p=im.data;
 for(let i=0;i<p.length;i+=4){
   const k=Math.max(0,Math.min(1,(Math.min(p[i+1],p[i+2])-p[i]-4)/74));
   p[i]=p[i+1]=p[i+2]=Math.round(58*k);
 }
 g.putImageData(im,0,0);
 const h=createCanvas(132,195).getContext('2d');h.imageSmoothingQuality='high';
 h.drawImage(g.canvas,0,0,132,195);h.strokeStyle='#ffffff30';h.lineWidth=2;h.strokeRect(1,1,130,193);
 fs.writeFileSync(path.join(icons,'char_select_regent_locked.png'),h.canvas.toBuffer('image/png'));
}
main(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
