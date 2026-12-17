import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const root='references/astra-strike/',cache='.godot/strike-study/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const rig='assets/character/astra/motions/attack/spine-v053-v055/export/regent-study';
const read=file=>fs.readFileSync(file,'utf8');
const ids=['v043','claude','v053','v054','v055'];
const titles=['现版 Astra   v043','Claude   0.9.9.3','握掌坠星   v053','挥臂落星   v054','引星敕令   v055'];
const colors=['#c4ccdc','#ffc299','#b7decf','#cbbcff','#f2cbdf'];
if(process.argv.includes('--build')){
 function node(script,args=[],env=process.env){
  const r=spawnSync(process.execPath,['tools/rig/'+script+'.mjs',...args],{stdio:'inherit',windowsHide:true,env});
  if(r.error)throw r.error;
  assert.equal(r.status,0);
 }
 fs.mkdirSync(cache+'old/',{recursive:true});
 node('attack-study');
 node('crush-v028',['--v043',...Array.from({length:69},(_,i)=>String(i+40))],{...process.env,GPT_FRAME_DIR:cache+'old/'});
 for(const id of ids){
  if(id!=='claude'&&id!=='v043')node('attack-view',[id,'check']);
  node('attack-view',[id,'movie']);
 }
}
function encode(args){
 const result=spawnSync(ff,['-y','-loglevel','error',...args],{windowsHide:true,stdio:'inherit'});
 if(result.error)throw result.error;
 assert.equal(result.status,0);
}
if(!process.argv.includes('--html')){
 GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
 const c=createCanvas(2600,80),g=c.getContext('2d');
 g.fillStyle='#141a27';g.fillRect(0,0,c.width,c.height);g.textAlign='center';g.textBaseline='middle';
 titles.forEach((t,i)=>{g.fillStyle=colors[i];g.font='32px Ya';g.fillText(t,260+i*520,40);g.fillRect(32+i*520,76,456,4)});
 fs.writeFileSync(cache+'titles.png',c.toBuffer('image/png'));
 const input=ids.flatMap(id=>{
  const f=(id==='claude'?root:cache)+id+'.rgba';
  assert.equal(fs.statSync(f).size,120*520*680*4);
  return ['-f','rawvideo','-s','520x680','-pix_fmt','rgba','-r','50','-i',f];
 });
 const options=['-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','14','-g','10','-movflags','+faststart'];
 encode([...input,'-loop','1','-framerate','50','-i',cache+'titles.png','-filter_complex',
 '[0:v][1:v][2:v][3:v][4:v]hstack=inputs=5:shortest=1[body];[5:v][body]vstack=inputs=2:shortest=1[out]',
 '-map','[out]','-frames:v','120',...options,root+'cycle.mp4']);
 // One cycle at normal speed, one cycle at 1/4 speed, then a normal replay.
 encode(['-i',root+'cycle.mp4','-filter_complex',
 '[0:v]split=3[x][y][z];[y]setpts=4*PTS,fps=50,tpad=stop_mode=clone:stop=8,trim=end_frame=480[slow];[x][slow][z]concat=n=3:v=1:a=0,scale=1900:556:flags=lanczos[out]',
 '-map','[out]','-r','50',...options,root+'compare.mp4']);
 encode(['-ss','0.80','-i',root+'cycle.mp4','-frames:v','1','-vf','scale=1690:494:flags=lanczos',root+'lineup.png']);
}
if(!process.argv.includes('--movie')){
 const source=read('tools/rig/attack-player.mjs').replaceAll('export function','function');
 const prop=read('tools/vfx/orrery-orb.mjs').split('const tau=')[1].replace('export function orb','function orb');
 const obj={atlas:read(rig+'.atlas'),json:JSON.parse(read(rig+'.json')),png:'data:image/png;base64,'+fs.readFileSync(rig+'.png').toString('base64')};
 fs.writeFileSync(root+'study.js','const model='+JSON.stringify(obj)+';\n'+source+'\nconst C=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});\nconst tau='+prop);
 fs.copyFileSync('tools/rig/attack-review.html',root+'index.html');
}
