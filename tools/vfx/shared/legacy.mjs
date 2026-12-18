// Historical contact sheets for the arena and wings studies only.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {motionDir} from '../../rig/paths.mjs';

export function legacyFrames(name){
  if(!['attack','skill'].includes(name))throw Error('Unknown legacy motion '+name);
  const {renderer,start,count}=JSON.parse(fs.readFileSync(motionDir(false,name)+'config/clip.json','utf8'));
  const dir='build/vfx/legacy/lord/'+name+'/';
  const ids=Array.from({length:count},(_,i)=>String(i+start));
  const [script,...args]=renderer.split(' ');
  fs.mkdirSync(dir,{recursive:true});
  execFileSync(process.execPath,['tools/rig/'+script+'.mjs',...args,...ids],
    {stdio:'inherit',env:{...process.env,GPT_FRAME_DIR:dir,GPT_PREVIEW_C:'0'}});
  return dir;
}
