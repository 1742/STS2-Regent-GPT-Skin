const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
const {createCanvas,loadImage}=require(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
const dir=path.join(root,'assets/select/portrait/v002/');
const read=n=>loadImage(dir+'source/'+n+'.png');
const save=(g,name)=>fs.writeFileSync(dir+name+'.png',g.canvas.toBuffer('image/png'));
function ctx(w,h){const g=createCanvas(w,h).getContext('2d');g.imageSmoothingQuality='high';return g}
async function legacyCopper(){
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
async function bot(){
 const out=path.join(root,'assets/select/portrait/v003');
 fs.mkdirSync(out+'/export',{recursive:true});
 const a=await loadImage(out+'/source/astra.png');
 // Anchor the square at bottom left. Keep the eyes and pin clear of the gold rim.
 const size=152;
 // Sample the old button itself so the background matches the in-game copper.
 const sample=ctx(8,8);
 sample.drawImage(await loadImage(dir+'export/copper.png'),0,0);
 const copper=Array.from(sample.getImageData(6,6,1,1).data).slice(0,3);
 const src=ctx(a.width,a.height);
 src.drawImage(a,0,0);
 const im=src.getImageData(0,0,a.width,a.height),d=im.data;
 // Key neutral charcoal at source resolution. The eyes are enclosed by cream.
 const mask=new Uint8Array(a.width*a.height),stack=[0];
 while(stack.length){
   const n=stack.pop(),i=4*n;
   if(n<0||n>=mask.length||mask[n]||d[i+2]>118||d[i+2]-d[i]>15)continue;
   mask[n]=1;
   if(n%a.width)stack.push(n-1);
   if(n%a.width<a.width-1)stack.push(n+1);
   stack.push(n-a.width,n+a.width);
 }
 // Reuse the same keyed portrait in the native 80 x 85 top-panel slot.
 const avatar=ctx(80,85),cut=ctx(a.width,a.height);
 const pixels=src.getImageData(0,0,a.width,a.height);
 for(let n=0;n<mask.length;n++)if(mask[n])pixels.data[4*n+3]=0;
 cut.putImageData(pixels,0,0);
 avatar.drawImage(cut.canvas,2,3,80,80);
 const icon=ctx(80,85);
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)
   if(x*x+y*y<=5)icon.drawImage(avatar.canvas,x,y);
 icon.globalCompositeOperation='source-in';
 icon.fillStyle='#392638';icon.fillRect(0,0,80,85);
 icon.globalCompositeOperation='source-over';icon.drawImage(avatar.canvas,0,0);
 fs.writeFileSync(path.join(out,'export/character_icon_regent.png'),icon.canvas.toBuffer('image/png'));
 for(const locked of [false,true]){
   const h=locked?195:196,g=ctx(132,h);
   const bg=locked?[58,58,58]:copper;
   for(let n=0;n<mask.length;n++){
     if(mask[n])d.set(bg,4*n);
     else if(locked)d.fill(0,4*n,4*n+3);
   }
   src.putImageData(im,0,0);
   g.fillStyle='rgb('+bg.join(',')+')';g.fillRect(0,0,132,h);
   g.drawImage(src.canvas,0,h-size,size,size);
   g.strokeStyle=locked?'#ffffff30':'#ffffff40';g.lineWidth=2;g.strokeRect(1,1,130,h-2);
   const name=locked?'char_select_regent_locked.png':'char_select_regent.png';
   fs.writeFileSync(path.join(out,'export',name),g.canvas.toBuffer('image/png'));
 }
}
(process.argv.includes('--legacy')?legacyCopper():Promise.resolve()).then(bot).catch(e=>{console.error(e);process.exitCode=1});
