// Run after GPT_REGENT_FILTER=1 smoke capture. No sharpening in the montage.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const [src,out]=process.argv.slice(2);
fs.mkdirSync(out,{recursive:true});
const modes=['A','B','C'],labels=['A   Mipmaps','B   No mipmaps','C   Mipmaps   −0.8'];
const pad=i=>String(i).padStart(3,'0');
const read=(m,k,i)=>loadImage(path.join(src,m+'-'+k+'-'+pad(i)+'.png'));
function panel(w,h){
    const canvas=createCanvas(w,h),g=canvas.getContext('2d');
    g.fillStyle='#141822';g.fillRect(0,0,w,h);
    g.imageSmoothingEnabled=false;
    g.fillStyle='#f4f6fb';g.font='bold 17px Arial';g.textAlign='center';
    return [g,file=>fs.writeFileSync(file,canvas.toBuffer('image/png'))];
}
const [still,save]=panel(816,514);
for(const [i,label] of ['Attack ending',...labels].entries()){
    const im=i?await read(modes[i-1],'attack',0):await read('A','attack-lead',9);
    const x=i*204+2;
    still.fillText(label,x+100,26);
    still.drawImage(im,x,40);
    still.drawImage(im,57,20,50,58,x,278,200,232);
}
save(path.join(out,'idle-filter.png'));
const [g,write]=panel(912,640);
let n=0;
for(const clip of ['attack','guard']){
    const history=modes.map(()=>[]),energy=[0,0,0];
    for(let i=-10;i<(clip==='attack'?100:40);i++){
        g.fillStyle='#141822';g.fillRect(0,0,912,640);g.fillStyle='#f4f6fb';
        g.fillText((clip==='attack'?'Attack':'Guard')+(i<0?'   /   action':'   /   idle'),456,28);
        for(const [j,m] of modes.entries()){
            const im=await read(m,i<0?clip+'-lead':clip,i<0?i+10:i),x=j*304;
            g.fillText(labels[j],x+152,62);
            g.drawImage(im,x+52,78);
            g.drawImage(im,22,16,100,102,x+2,322,300,306);
            if(i<0)continue;
            // Temporal second differences in the face and hair crop, excluding the orb.
            const p=g.getImageData(x+52+35,78+22,72,96).data,h=history[j];
            const y=Float32Array.from({length:p.length/4},(_,k)=>.213*p[4*k]+.715*p[4*k+1]+.072*p[4*k+2]);
            if(h.length===2){
                for(let k=0;k<y.length;k++)energy[j]+=Math.abs(y[k]-2*h[1][k]+h[0][k])/y.length;
                h.shift();
            }
            h.push(y);
        }
        write(path.join(src,'compare'+pad(n++)+'.png'));
    }
    console.log(clip,'mean absolute temporal second difference',energy.map(v=>v/(clip==='attack'?98:38)));
}
execFileSync(ff,['-loglevel','error','-y','-framerate','25','-i',path.join(src,'compare%03d.png'),
    '-frames:v',String(n),'-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'idle-filter.mp4')]);
