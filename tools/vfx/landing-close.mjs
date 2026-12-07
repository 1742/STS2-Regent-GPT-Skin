import {createRequire} from 'node:module';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import './landing-study.js';
const req=createRequire(import.meta.url),{createCanvas,loadImage,GlobalFonts}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Microsoft YaHei');
const ancient=process.argv.includes('--v003');
const dir='assets/vfx/crash-landing/'+(ancient?'v003':'v002')+'/';
const a={bg:await loadImage('assets/vfx/strike/v007/arena.png'),card:await loadImage('references/game-assets/images/packed/card_portraits/regent/crash_landing.png')};
const c=createCanvas(1280,720),g=c.getContext('2d');
for(const i of [3,4]){
 a[i]=await loadImage(dir+'source/0'+i+'.png');
 for(const ui of [false,true]){
  globalThis.landingStudy(g,a,i,ancient?'ancient':'close',ui);
  fs.writeFileSync(dir+'close-0'+i+(ui?'-ui':'')+'.png',c.toBuffer('image/png'));
 }
}
execFileSync('magick',['montage',dir+'close-03.png',dir+'close-04.png','-tile','1x2','-geometry','960x540+0+2','-background','#17151f',dir+'compare.jpg']);
