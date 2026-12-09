// Local visual study only. Original game portraits stay out of the mod.
const fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'../../../..');
const {createCanvas,loadImage,GlobalFonts}=require(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const ctx=(w,h)=>createCanvas(w,h).getContext('2d');
const save=(g,n)=>fs.writeFileSync(path.join(__dirname,n+'.png'),g.canvas.toBuffer('image/png'));
const game=n=>loadImage(root+'/references/game-assets/images/packed/character_select/char_select_'+n+'.png');
const names=['ironclad','silent','regent','necrobinder','defect','fool','random'];
function board(w,h){let g=ctx(w,h);g.imageSmoothingQuality='high';g.fillStyle='#171920';g.fillRect(0,0,w,h);return g}
function label(g,t,x,y){g.font='18px Ya';g.fillStyle='#efe6cc';g.fillText(t,x,y)}
async function run(){
 const originals=await Promise.all(names.map(game)), mask=await game('button_mask');
 const outline=ctx(144,208);outline.drawImage(await game('outline'),0,0,144,208);
 outline.globalCompositeOperation='source-in';outline.fillStyle='#eab434';outline.fillRect(0,0,144,208);
 const big=board(1120,470), rows=board(808,624);
 const titles=['原版储君','A   沉思','B   傲然','C   微笑'];
 for(let i=0;i<4;i++){
   const id=' ABC'[i],src=i?await loadImage(path.join(__dirname,id+'-source.png')):originals[2];
   const g=ctx(132,196);g.imageSmoothingQuality='high';g.drawImage(src,0,0,132,196);
   if(i){g.strokeStyle='#ffffff42';g.lineWidth=2;g.strokeRect(1,1,130,194);
     g.strokeStyle='#100d234f';g.beginPath();g.moveTo(1,195);g.lineTo(131,195);g.lineTo(131,1);g.stroke();save(g,id)}
   label(big,titles[i],16+278*i,34);big.drawImage(src,16+278*i,54,253,376);
   label(rows,i?id:'原版',20,84+i*154);
   for(let j=0;j<7;j++){
     const x=82+j*102,y=16+i*154,selected=j===2;
     const h=ctx(88,130);h.imageSmoothingQuality='high';h.drawImage(selected?g.canvas:originals[j],0,3,88,130);
     const data=h.getImageData(0,0,88,130),p=data.data;
     for(let k=0;k<p.length;k+=4){
       const v=Math.max(p[k],p[k+1],p[k+2]);
       for(let c=k;c<k+3;c++)p[c]=selected?p[c]*1.1:(v*.8+p[c]*.2)*.4;
     }
     h.putImageData(data,0,0);h.globalCompositeOperation='destination-in';h.drawImage(mask,0,0,88,130);
     if(selected)rows.drawImage(outline.canvas,x-7,y-4,102,138);
     rows.drawImage(h.canvas,x,y);
   }
 }
 save(big,'compare');save(rows,'lineup');
}
run().catch(e=>{console.error(e);process.exitCode=1});
