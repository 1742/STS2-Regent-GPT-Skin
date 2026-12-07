import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const require=createRequire(import.meta.url),{orbitStudy,orbitGeometry}=require('./orbit-v008.js');
const {createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const hybrid=process.argv.includes("--v021"),stone=hybrid||process.argv.includes("--v020"),crush=stone||process.argv.includes("--v019"),wide=crush||process.argv.includes("--v018"),staged=wide||process.argv.includes("--v017"),crystal=staged||process.argv.includes("--v016"),spill=crystal||process.argv.includes("--v015")?require("./light-v015.js"):null,tracked=!!spill||process.argv.includes("--v014"),lit=tracked||process.argv.includes('--v013'),fx=lit?require('./impact-v013.js')(createCanvas,{},tracked,spill):null;
const illustrated=process.argv.includes('--v012'),painted=lit||illustrated||process.argv.includes('--v011'),heavy=painted||process.argv.includes('--v010'),left=heavy||process.argv.includes('--left');
const out='assets/vfx/strike/'+(hybrid?'v021':stone?'v020':crush?'v019':wide?'v018':staged?'v017':crystal?'v016':spill?'v015':tracked?'v014':lit?'v013':illustrated?'v012':painted?'v011':heavy?'v010':left?'v009':'v008')+'/',base='assets/vfx/strike/v007/';
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const c=createCanvas(1280,720),args=[c.getContext('2d'),await loadImage(base+'arena.png'),await loadImage(base+'poses.png')];
const art=hybrid?(ctx=>require('./crystal-v016.js')(ctx,true,require('./crush-v019.js'))):stone?require('./stone-v020.js'):crush?require('./crush-v019.js'):crystal?(ctx=>require('./crystal-v016.js')(ctx,wide)):illustrated?require('./illustrated-v012.js')(await loadImage(out+'atlas.png'),require('./paint-v011.js')):painted?require('./paint-v011.js'):null;
const draw=heavy?require('./meteor-v010.js')(...args,orbitGeometry,art,fx,staged):orbitStudy(...args,left);
for(const far of [false,true]){
 const name=far?'far':'near',o=orbitGeometry(far,left),[x,y]=o.point(o.end);
 if(left && !(o.point(0)[1]>o.cy && o.point(o.end-.1)[0]<x && o.point(o.end-.1)[1]<y))throw Error('expected upper-left approach');
 if(Math.hypot(x-o.x,y-o.y)>1e-6)throw Error('orbit misses target');
 for(const t of heavy?[...(staged?[45,70,135]:[]),100,160,220,270,310,380,500,680,900,'orbit']:[160,220,270,380,500,'orbit']){
  draw(t==='orbit'?220:t,far,false,t==='orbit');
  fs.writeFileSync(out+name+'-'+t+'.png',c.toBuffer('image/png'))
 }
 if(process.argv.includes('--still'))continue;
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','100','-i','-','-an','-vcodec','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(let t=-300;t<1500;t+=10){draw(t,far,false);if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')}
 enc.stdin.end();if((await done)[0])throw Error(name);
 const gif=spawnSync(ff,['-loglevel','error','-y','-i',out+name+'.mp4','-filter_complex','setpts=2*PTS,fps=50,scale=800:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+name+'.gif'],{stdio:'inherit'});
 if(gif.status)throw Error('gif')
}
const previous='assets/vfx/strike/'+(hybrid?'v018':stone?'v019':crush?'v018':wide?'v017':staged?'v016':crystal?'v015':spill?'v014':tracked?'v013':lit||illustrated?'v011':'v010')+'/near.mp4';
if(painted&&!process.argv.includes('--still')&&fs.existsSync(previous)){
 const encode=args=>{
  const result=spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'});
  if(result.status)throw Error('comparison')
 };
 encode(['-i',out+'near.mp4','-i',previous,'-filter_complex',
  '[0:v]crop=1000:490:120:54[a];[1:v]crop=1000:490:120:54[b];[a][b]vstack=inputs=2,fps=50',
  '-vcodec','libx264','-crf','16','-pix_fmt','yuv420p',out+'compare.mp4']);
 encode(['-i',out+'compare.mp4','-filter_complex','setpts=2*PTS,fps=30,scale=660:-2,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'compare.gif']);
 const crop=wide?'crop=900:470:368:65,scale=680:-2':'crop=520:330:554:160';
 const third=hybrid?'assets/vfx/strike/v020/near.mp4':previous;
 if(stone&&fs.existsSync('assets/vfx/strike/v018/near.mp4')&&fs.existsSync(third)){
  const labels=createCanvas(900,1230),g=labels.getContext('2d');
  (hybrid?['v021','v018','v020']:['v020','v018','v019']).forEach((v,i)=>{
   g.fillStyle='#101320ed';g.fillRect(12,12+i*410,90,38);
   g.fillStyle='#ffe2ac';g.font='bold 23px Arial';g.fillText(v,28,39+i*410)
  });
  fs.writeFileSync(out+'labels.png',labels.toBuffer('image/png'));
  encode(['-i',out+'near.mp4','-i','assets/vfx/strike/v018/near.mp4','-i',third,'-i',out+'labels.png','-filter_complex',
   [0,1,2].map(i=>'['+i+':v]crop=900:410:368:104[v'+i+']').join(';')+';[v0][v1][v2]vstack=inputs=3[stack];[stack][3:v]overlay,fps=50',
   '-vcodec','libx264','-crf','16','-pix_fmt','yuv420p',out+'three.mp4']);
  encode(['-i',out+'three.mp4','-filter_complex','trim=start=0.4:end=1.52,setpts=2*(PTS-STARTPTS),fps=30,scale=552:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'three.gif'])
 }
 if(crystal)encode(['-i',out+'near.mp4','-i',previous,'-filter_complex',
  '[0:v]'+crop+'[a];[1:v]'+crop+'[b];[a][b]vstack,trim=start=0.4:end=1.45,setpts=2.5*(PTS-STARTPTS),fps=40,split[c][d];[c]palettegen[p];[d][p]paletteuse=dither=bayer',
  '-loop','0',out+'contact.gif'])
}
