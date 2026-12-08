const fs=require('fs'),{createCanvas,loadImage}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas'),render=require('./lance-spin.cjs');
const {spawnSync}=require('node:child_process'),ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const out='assets/vfx/lance/spin/v001/',N=48;
fs.mkdirSync(out+'frames',{recursive:true});
function encode(...args){
 const res=spawnSync(ff,['-loglevel','error','-y',...args],{stdio:'inherit'});
 if(res.status)throw Error('Video export failed')
}
(async()=>{
 const ref=await loadImage('assets/vfx/lance/design/v003/body.png');
 const sheet=createCanvas(900,980),s=sheet.getContext('2d'),pair=createCanvas(1520,300),g=pair.getContext('2d');
 s.fillStyle='#191824';s.fillRect(0,0,900,980);
 function row(i,img,label){
  s.fillStyle='#ffe2a5';s.font='22px sans-serif';s.fillText(label,20,101+i*196);
  s.drawImage(img,125,i*196+10,710,176)
 }
 row(0,ref,'v003');
 const atlas=createCanvas(740*4,184*12),a=atlas.getContext('2d');
 const frame=make=>render(createCanvas,make*Math.PI*2/N);
 for(let i=0;i<N;i++){
  const img=frame(i),id=String(i).padStart(2,'0');
  const d=img.data(),w=img.width,h=img.height;
  for(let x=0;x<w;x++)if(d[4*x+3]||d[4*((h-1)*w+x)+3])throw Error('Vertical clipping '+id);
  if(!i&&!d.equals(frame(N).data()))throw Error('Loop mismatch');
  fs.writeFileSync(out+'frames/'+id+'.png',img.toBuffer('image/png'));
  a.drawImage(img,i%4*740,Math.floor(i/4)*184,740,184);
  if(i%12===0)row(1+i/12,img,(i*7.5)+'°');
  g.fillStyle='#191824';g.fillRect(0,0,1520,300);
  g.fillStyle='#42384b';g.fillRect(759,26,2,247);
  g.fillStyle='#f4d59b';g.font='27px "Microsoft YaHei"';
  g.fillText('v003    原画',35,50);g.fillText('三维自转    '+(i*7.5)+'°',795,50);
  g.drawImage(ref,10,79,740,184);g.drawImage(img,770,79,740,184);
  fs.writeFileSync(out+'pair-'+id+'.png',pair.toBuffer('image/png'))
 }
 fs.writeFileSync(out+'angles.png',sheet.toBuffer('image/png'));
 fs.writeFileSync(out+'spin.png',atlas.toBuffer('image/png'));
 encode('-framerate','24','-i',out+'pair-%02d.png','-filter_complex','scale=1120:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',out+'compare.gif');
 encode('-stream_loop','3','-framerate','24','-i',out+'pair-%02d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',out+'compare.mp4')
})()
