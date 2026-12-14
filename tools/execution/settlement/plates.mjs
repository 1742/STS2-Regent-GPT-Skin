// node tools/execution/settlement/plates.mjs --hd
import fs from 'node:fs';
import {C,W,H,S,root,encode,usePlates,ffmpeg} from '../eclipse/cine.mjs';
import {coda} from '../eclipse/coda.mjs';
import {steady} from './steady.mjs';

if(S!==1.5)throw Error('Use --hd for the v015 plates');
const {settings}=JSON.parse(fs.readFileSync(root+'/v015/cut.json'));
usePlates(settings.plates);
const version=process.argv.includes('--original')?'v001':'v002';
const out='assets/character/execution/settlement/'+version;
if(version==='v002')settings.end.stabilize=steady;
fs.mkdirSync(out,{recursive:true});
const scene=coda(settings.end),canvas=C(W,H),g=canvas.getContext('2d');
if(scene.land!==32||scene.loop!==54)throw Error('v015 timing changed');
if(!process.argv.includes('--frames-only'))
 await encode(out+'/clean.mp4',canvas,scene.length,f=>scene.draw(g,f,{showCaption:false}));
fs.mkdirSync(out+'/frames',{recursive:true});
ffmpeg('-i',out+'/clean.mp4','-q:v','2','-pix_fmt','yuvj444p','-start_number','0',out+'/frames/%02d.jpg');
