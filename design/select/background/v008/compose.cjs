// Keep the clean plate and transparent character independent.
const fs=require('fs'),{createCanvas,loadImage}=require('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const read=n=>loadImage(__dirname+'/'+n+'.png');
async function main(prefix){
 const [plate,actor]=await Promise.all(['background',prefix+'character'].map(read));
 const tmp=createCanvas(actor.width,actor.height).getContext('2d');
 tmp.drawImage(actor,0,0);
 const pixels=tmp.getImageData(0,0,actor.width,actor.height).data;
 let l=actor.width,t=actor.height,r=-1,b=-1,clear=0;
 for(let y=0;y<actor.height;y++)for(let x=0;x<actor.width;x++){
   const a=pixels[4*(y*actor.width+x)+3];
   if(!a)clear++;
   if(a<24)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 if(!clear||r<0)throw Error('Check character alpha');
 const w=1920,h=1080,g=createCanvas(w,h).getContext('2d');
 g.imageSmoothingQuality='high';g.drawImage(plate,0,0,w,h);
 // Keep both boots to the right of the random-character button.
 const scale=Math.min(933/(b-t+1),938/(r-l+1)),x=(prefix?1534:1521)-(l+r)*scale/2,y=38-t*scale;
 console.log({l,t,r,b,clear,scale,x,y});
 // A faint reflected tail breaks up on the water below the hovering figure.
 for(let row=0;row<98;row++){
   const sy=b-1-row/scale;
   g.globalAlpha=.19*(1-row/98);
   g.drawImage(actor,0,sy,actor.width,1/scale,x+Math.sin(row*1.7)*2+Math.sin(row*.43)*3,982+row,actor.width*scale,1);
 }
 g.globalAlpha=1;
 g.drawImage(actor,x,y,actor.width*scale,actor.height*scale);
 fs.writeFileSync(__dirname+'/'+prefix+'source.png',g.canvas.toBuffer('image/png'));
}
main('').then(()=>main('B-')).catch(e=>{console.error(e);process.exitCode=1});
