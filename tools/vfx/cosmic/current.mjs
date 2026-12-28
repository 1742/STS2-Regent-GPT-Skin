// Render the two actors from the current C1 and Lord 081 battle sources.
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {writer,paper,grip,nib} from './write.mjs';
import {orb} from '../orrery-orb.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='build/vfx/defense/cosmic-v002/';
for(const suit of ['lord','astra'])fs.mkdirSync(out+suit,{recursive:true});
const frames=process.argv.includes('--still')?[0,11,22,39,54,71,94,110]:Array.from({length:56},(_,i)=>2*i);
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
const phase=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const settings=frames.map(i=>{
 const t=i/60;
 return [i,nib(t),phase(t,.065,.41,1.405,1.79),phase(t,.07,.415,1.38,1.78),
         phase(t,-.026,.134,.149,.395),phase(t,.209,.247,1.604,1.646)];
});
execFileSync(process.env.GPT_PYTHON||'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Scripts/python.exe',
 ['-B','tools/vfx/cosmic/astra-c1.py','--packed-parts'],{input:JSON.stringify(settings),stdio:['pipe','inherit','inherit']});
const cv=createCanvas(736,816),g=cv.getContext('2d'),scale=.4018/.41;
for(const [j,[i,page,wrist,fw]] of JSON.parse(fs.readFileSync(out+'astra/poses.json')).entries()){
 const t=i/60,[,,read,,fetch,turn]=settings[j];
 g.resetTransform();g.clearRect(0,0,736,816);
 g.translate(344,786-7.5/.41);g.scale(scale,scale);g.translate(-284,-751);
 g.drawImage(await loadImage(out+'astra/base'+i+'.png'),-160,-96);
 g.save();g.translate(...page);paper(g,t,phase(t,.1,.19,1.53,1.765));g.restore();
 g.drawImage(await loadImage(out+'astra/arm'+i+'.png'),-160,-96);
 g.save();g.translate(...wrist);
 grip(g,t,turn,phase(t,.272,.414,1.404,1.575),.67+.092*Math.sin(27*t)+.23*Math.exp(-(((t-.402)/.075)**2)));
 g.restore();
 const ox=fw[0]+30+47*read+22*fetch,oy=fw[1]-88-60*read-66*fetch+3*Math.sin(t*Math.PI/2);
 // The live orrery sheet starts at 8 s, independently of the C1 body.
 g.drawImage(orb(8+Math.floor(i/3)/20,8,2),ox-84,oy-84,168,168);
 fs.writeFileSync(out+'astra/'+i+'.png',cv.toBuffer('image/png'));
}
const lord=await writer();
for(const i of frames)fs.writeFileSync(out+'lord/'+i+'.png',lord(i/60).toBuffer('image/png'));
