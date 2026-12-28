// Encode the marked ranges of a 40 fps offline combat capture.
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

const [outfit,...runs]=process.argv.slice(2);
if(!['astra','lord'].includes(outfit)||!runs.length)
  throw Error('Usage: node tools/vfx/gallery.mjs astra|lord RUN_DIR [RUN_DIR ...]');
const ffmpeg='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const clips=new Map();
for(const run of runs){
  const rows=readFileSync(join(run,'clips.csv'),'utf8').trim().split(/\r?\n/);
  for(let i=0;i+1<rows.length;i+=2){
    const [key,from]=rows[i].split(','),[end,to]=rows[i+1].split(',');
    if(!/^[a-z-]+(?:\/[a-z-]+)+$/.test(key)||end!=='end'||!(+to>+from))
      throw Error('Invalid capture range '+rows[i]);
    // CombatTest waits 1.75 s after contact. Keep the approach and impact,
    // skipping the variable delay while the previous turn finishes.
    const start=key==='bombard/turn' ? Math.max(+from,+to-103) : +from;
    clips.set(key,{run,from:String(start),count:to-start});
  }
}
// Older groups live under <outfit>/<key>. New groups keep both outfits
// under <key>/<version>. Resolve each marker against the selected inventory.
const expected=new Map();
for(const path of JSON.parse(readFileSync('tools/inventory/vfx.json','utf8')).groups.flatMap(g=>g.preview||[])){
  const rel=path.replace(/^design\/vfx\//,'');
  // Dedicated guard captures and rendered poses do not use the gallery run markers.
  if(/^(particle-wall|bulwark|reflect|invincible|cosmic)\//.test(rel))continue;
  const [folder,file]=('/'+rel).split('/'+outfit+'/');
  if(!file?.endsWith('.mp4'))continue;
  const prefix=folder ? folder.slice(1).replace(/\/v\d+$/,'/') : '';
  const key=prefix+file.slice(0,-4);
  if(expected.has(key))throw Error('Duplicate gallery key '+key);
  expected.set(key,rel);
}
const missing=[...expected.keys()].filter(key=>!clips.has(key));
if(!expected.size || missing.length)throw Error('Missing recordings: '+missing.join(', '));
for(const [key,{run,from,count}] of clips){
  if(!expected.has(key))throw Error(key);
  const out=join('build/vfx/gallery',expected.get(key));
  mkdirSync(dirname(out),{recursive:true});
  if(!existsSync(join(run,'f'+String(+from+count-1).padStart(5,'0')+'.jpg')))throw Error(key);
  execFileSync(ffmpeg,['-v','error','-y','-framerate','40','-start_number',from,
    '-i',join(run,'f%05d.jpg'),'-frames:v',String(count),'-an','-c:v','libx264',
    '-pix_fmt','yuv420p','-preset','veryfast','-crf','16','-movflags','+faststart',out]);
  console.log(out,count);
}
