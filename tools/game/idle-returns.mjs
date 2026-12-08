// Compare two default ten-motion smoke captures at their visible handoffs.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const ff=require.resolve('../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const [old,current,out]=process.argv.slice(2);
const runs=[old,current].map(dir=>({
    rows:fs.readFileSync(path.join(dir,'motions.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(',')),
    image:i=>loadImage(path.join(dir,'f'+String(i).padStart(5,'0')+'.jpg'))
}));
const names={attack:'Attack',guard:'Guard',skill:'Skill',power:'Power',command:'Command',dispatch:'Minion',sweep:'Blade',hurt:'Hurt'};
function panel(w,h){
    const c=createCanvas(w,h),g=c.getContext('2d');
    g.fillStyle='#161923';g.fillRect(0,0,w,h);
    g.fillStyle='white';g.font='bold 16px Arial';g.textAlign='center';
    return [g,file=>fs.writeFileSync(file,c.toBuffer('image/png'))];
}
const [sheet,save]=panel(928,48+232*8),[video,frame]=panel(816,516);
['Old / ending','Old / idle','C / ending','C / idle'].forEach((s,i)=>sheet.fillText(s,215+202*i,30));
// The framebuffer can lag the scene label by one sample. Locate the larger
// change in the character crop. Hurt stays live, so use the track boundary.
async function boundary(run,name){
    const i=run.rows.findIndex((v,n)=>n&&v[3]==='idle'&&run.rows[n-1][3]===name);
    if(i<2)throw Error('Missing return '+name);
    if(name==='hurt')return i;
    const [g]=panel(92,182),pixels=[];
    for(let n=i-1;n<=i+1;n++){
        g.drawImage(await run.image(n),-241,-278);
        pixels.push(g.getImageData(0,0,92,182).data);
    }
    function delta(a,b){
        let sum=0;
        for(let k=1;k<a.length;k+=4)sum+=Math.abs(a[k]-b[k]);
        return sum;
    }
    return delta(pixels[0],pixels[1])>delta(pixels[1],pixels[2])?i:i+1;
}
let count=0;
for(const [k,[name,label]] of Object.entries(names).entries()){
    const ends=await Promise.all(runs.map(run=>boundary(run,name)));
    console.log(name,ends);
    const y=48+k*232;
    sheet.fillText(label,54,y+116);
    for(const [j,run] of runs.entries())for(let z=0;z<2;z++){
        sheet.drawImage(await run.image(ends[j]+z-1),220,260,200,230,115+(j*2+z)*202,y,200,230);
    }
    for(let f=-24;f<16;f++){
        video.fillStyle='#161923';video.fillRect(0,0,816,516);video.fillStyle='white';
        video.fillText(label+'   /   '+(f<0?'returning':'idle')+'   /   0.5x',408,22);
        for(const [j,run] of runs.entries()){
            let n=ends[j],t=Number(run.rows[n][0])+f/40;
            while(n>0&&+run.rows[n][0]>t)n--;
            while(n+1<run.rows.length&&Math.abs(run.rows[n+1][0]-t)<Math.abs(run.rows[n][0]-t))n++;
            video.fillText(j?'C + aligned':'Previous',204+408*j,47);
            video.imageSmoothingEnabled=false;
            video.drawImage(await run.image(n),220,260,200,230,4+408*j,56,400,460);
        }
        frame(path.join(current,'return'+String(count++).padStart(3,'0')+'.png'));
    }
}
save(path.join(out,'idle-actions.png'));
execFileSync(ff,['-loglevel','error','-y','-framerate','20','-i',path.join(current,'return%03d.png'),
    '-frames:v',String(count),'-c:v','libx264','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'idle-actions.mp4')]);
