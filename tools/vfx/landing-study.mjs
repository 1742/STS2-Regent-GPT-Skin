import {createRequire} from 'node:module';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import './landing-study.js';
const req=createRequire(import.meta.url),{createCanvas,loadImage,GlobalFonts}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Microsoft YaHei');
const dir='assets/vfx/crash-landing/v001/';
const a={bg:await loadImage('assets/vfx/strike/v007/arena.png'),card:await loadImage('references/game-assets/images/packed/card_portraits/regent/crash_landing.png')};
for(const i of [3,4])a[i]=await loadImage(dir+'source/0'+i+'.png');
const c=createCanvas(1280,720),g=c.getContext('2d');
for(const big of [false,true])for(const ui of [false,true])for(const i of [3,4]){
 globalThis.landingStudy(g,a,i,big,ui);
 fs.writeFileSync(dir+(big?'large':'medium')+'-0'+i+(ui?'-ui':'')+'.png',c.toBuffer('image/png'))
}
execFileSync('magick',['montage',...['medium-03','medium-04','large-03','large-04'].map(n=>dir+n+'.png'),'-tile','2x2','-geometry','800x450+2+2','-background','#17151f',dir+'compare.jpg']);
