// Local research only. Never include reference footage in a mod build.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const require=createRequire(import.meta.url);
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const {orbitStudy}=require('./orbit-v008.js');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const hybrid=process.argv.includes("--v021"),stone=hybrid||process.argv.includes("--v020"),crush=stone||process.argv.includes("--v019"),wide=crush||process.argv.includes("--v018"),staged=wide||process.argv.includes("--v017"),crystal=staged||process.argv.includes("--v016"),spill=crystal||process.argv.includes("--v015")?require("./light-v015.js"):null,tracked=!!spill||process.argv.includes("--v014"),lit=tracked||process.argv.includes('--v013'),fx=lit?require('./impact-v013.js')(createCanvas,{},tracked,spill):null;
const illustrated=process.argv.includes('--v012'),painted=lit||illustrated||process.argv.includes('--v011'),heavy=painted||process.argv.includes('--v010'),version=hybrid?'v021':stone?'v020':crush?'v019':wide?'v018':staged?'v017':crystal?'v016':spill?'v015':tracked?'v014':lit?'v013':illustrated?'v012':painted?'v011':heavy?'v010':'v009';
const dest='references/strike-'+version+'/',cache='.godot/strike-claude-frames/';
for(const d of [dest,cache])fs.mkdirSync(d,{recursive:true});
function run(...args){const r=spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'});if(r.status)throw Error('ffmpeg failed')}
// 30 fps. Relative to 03:02.000 the arrow disappears on frame 4,
// damage appears on 9, and the first large contact shape appears on 11.
run('-ss','181.5','-i','references/claude-exhibition/局内演示.mp4','-frames:v','72','-vf','scale=1280:720:flags=lanczos,crop=1000:510:120:30','-start_number','0',cache+'%d.png');
const frames=await Promise.all(Array.from({length:72},(_,i)=>loadImage(cache+i+'.png')));
const scene=createCanvas(1280,720),pair=createCanvas(1000,1020),g=pair.getContext('2d');
const args=[scene.getContext('2d'),await loadImage('assets/vfx/strike/v007/arena.png'),await loadImage('assets/vfx/strike/v007/poses.png')];
const art=hybrid?(ctx=>require('./crystal-v016.js')(ctx,true,require('./crush-v019.js'))):stone?require('./stone-v020.js'):crush?require('./crush-v019.js'):crystal?(ctx=>require('./crystal-v016.js')(ctx,wide)):illustrated?require('./illustrated-v012.js')(await loadImage('assets/vfx/strike/v012/atlas.png'),require('./paint-v011.js')):painted?require('./paint-v011.js'):null;
const draw=heavy?require('./meteor-v010.js')(...args,require('./orbit-v008.js').orbitGeometry,art,fx,staged):orbitStudy(...args,true);
for(const mode of ['play','hit']){
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1000x1020','-r','60','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',dest+mode+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 // The selected reference moment is at 0.6 seconds in either output.
 for(let i=0;i<124;i++){
  const delta=(i-36)/60,ref=(mode==='hit'?26:19)+Math.floor((i-36)/2);
  const time=delta*1000+(mode==='hit'?270:0);
  draw(time,false,true);
  g.drawImage(scene,120,30,1000,510,0,0,1000,510);
  g.drawImage(frames[ref],0,510);
  for(const [j,label] of ['REGENT   /   '+version,'CLAUDE   /   FOOL'].entries()){
   const y=510*j;g.fillStyle='#101320ed';g.fillRect(12,y+12,204,36);
   g.fillStyle='#ffe0a1';g.font='bold 18px Arial';g.fillText(label,24,y+37)
  }
  g.fillStyle='#111522';g.fillRect(0,508,1000,4);
  g.fillStyle='#101320ed';g.fillRect(778,12,210,36);g.fillStyle='#ffe0a1';
  g.fillText((mode==='hit'?'IMPACT':'PLAY')+'    '+(delta>=0?'+':'')+Math.round(delta*1000)+' ms',790,37);
  if(mode==='hit'&&[30,36,45,60].includes(i))fs.writeFileSync(dest+'frame-'+i+'.png',pair.toBuffer('image/png'));
  if(!enc.stdin.write(pair.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end();if((await done)[0])throw Error(mode)
}
run('-i',dest+'hit.mp4','-filter_complex','setpts=2*PTS,fps=30,scale=660:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',dest+'hit.gif');
