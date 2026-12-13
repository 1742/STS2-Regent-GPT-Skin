// 1280x720, 24 fps. Composite the last four frames in camera space, then
// splice in the eclipse only. Never include the human pose or return shot.
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const [dir,ff]=process.argv.slice(2);
// The painted dive already has its own light through F127. Carry its last
// exposure under the two transition frames only.
const cels=process.argv.includes('--cels');
const first=cels?82:0, transition=cels?128:126;
const W=1280,H=720,canvas=createCanvas(W,H),g=canvas.getContext('2d');
const raw=join(dir,'flight'),out=join(dir,'wipe');
mkdirSync(out,{recursive:true});
const rand=i=>{const x=Math.sin(i*97.316+32)*4516;return x-Math.floor(x)};
const amber='#ff9e25',yellow='#ffdc69',white='#fffef7',ink='#291054';
function glow(x,y,w,h,opacity){
  g.save();g.translate(x,y);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  for(const [t,c] of [[0,'#fffef0'],[.19,'#fff2b9'],[.44,'#ffc259a6'],[1,'#ff941000']])grad.addColorStop(t,c);
  g.globalAlpha=opacity;g.globalCompositeOperation='screen';g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
function star(x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h);g.beginPath();g.moveTo(1,0);
  g.bezierCurveTo(.145,.029,.029,.145,0,1);
  g.bezierCurveTo(-.029,.145,-.145,.029,-1,0);
  g.bezierCurveTo(-.145,-.029,-.029,-.145,0,-1);
  g.bezierCurveTo(.029,-.145,.145,-.029,1,0);
  g.fillStyle=c;g.fill();g.restore()
}
// A tapered arc with a hard leading edge. The outer streaks run ahead of it.
function arc(x0,x1,y,bow,width,c){
  const d=x1-x0;
  g.beginPath();g.moveTo(x0,y);
  g.quadraticCurveTo(x0+d*.52,y+bow-width,x1,y);
  g.quadraticCurveTo(x0+d*.67,y+bow+width,x0,y);
  g.fillStyle=c;g.fill()
}
function wipe(f){
  // The leading edge tracks the projected line at F126 and F127. Its wake
  // rolls down across the lens, ending at the eclipse's four-point star.
  const [cx,cy,tilt,r,start,stop]=[
    [448,292,.154,16,-347,480],[700,188,.204,72,-520,1070],
    [787,254,.232,338,-1260,1530],[660,351,.195,990,-1780,2130]
  ][f-126];
  g.save();g.translate(cx,cy);g.rotate(tilt);
  glow(120,0,r*3+370,r*1.7+50,.84);
  for(let i=0;i<36;i++){
    const sign=i%3?1:-1;
    const y=sign*(.66+rand(i)*1.9)*r;
    const x=start+rand(i+40)*(stop-start)*.66;
    arc(x,x+(stop-start)*(.2+rand(i+80)*.65),y,-y*.46,
      (.012+rand(90+i)**4*.14)*r,[amber,ink,white,yellow,'#ad81fc',white][i%6]);
  }
  if(f>=127){
    for(const [k,c] of [[1.56,ink],[1.48,amber],[1.3,yellow],[1.24,white],[.94,'#fff2bc']])
      arc(start-65,stop+290,r*.86,r*.65,r*k,c);
    for(let i=0;i<8;i++)arc(start-225+i*53,stop+300*rand(i),r*(.6+rand(i+40)),r*(.4+.7*rand(i)),1+rand(i)*5,i%2?white:amber)
  }
  for(const [k,c] of [[1.22,amber],[1.1,yellow],[.96,white]])
    arc(start,stop,0,0,k*r,c);
  for(let j=0;j<3;j++){
    g.beginPath();
    for(let i=0;i<=30;i++){
      const u=i/30;
      g.lineTo(start+u*(stop-start),(j===1?-1:1)*r*(.37+rand(i+j*38+f)*.54)*Math.sin(Math.PI*u));
    }
    g.lineWidth=1.7+j;g.strokeStyle=j===2?yellow:white;g.stroke()
  }
  glow(70,0,r*2+195,r+40,.65);g.restore();
  if(f===129){
    g.fillStyle='#fff3cca8';g.fillRect(0,0,W,H);
    glow(660,352,712,547,.92);
    star(660,352,555,392,'#ffba3e');star(660,352,482,324,white)
  }else{
    const x=[887,1040,761][f-126],y=[360,262,317][f-126];
    glow(x,y,201,125,.84);star(x,y,198,103,white)
  }
}
for(let f=transition;f<=129;f++){
  g.drawImage(await loadImage(join(raw,(cels?127:f)+'.png')),0,0);
  wipe(f);writeFileSync(join(out,f+'.png'),canvas.toBuffer('image/png'))
}
function encode(file,...args){
  const p=spawnSync(ff,['-v','error','-n',...args,'-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',join(dir,file+'.mp4')],{stdio:'inherit'});
  if(p.status!==0)throw p.error??Error('Failed to encode '+file)
}
const impact='assets/character/execution/fl2va/v020/joined.mp4';
encode('flight','-framerate','24','-start_number',String(first),'-i',join(raw,'%03d.png'),'-framerate','24','-start_number',String(transition),'-i',join(out,'%03d.png'),
  '-i',impact,'-filter_complex',
  `[0:v]trim=end_frame=${transition-first},setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]trim=end_frame=${130-transition},setpts=PTS-STARTPTS,format=yuv420p[b];[2:v]trim=start_frame=130:end_frame=169,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0`,'-r','24',
);
if(!cels)encode('cut','-i',join(dir,'flight.mp4'),'-vf','trim=start_frame=103,setpts=PTS-STARTPTS');
