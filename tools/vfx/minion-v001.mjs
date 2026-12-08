// Offline motion study. Original vector silhouettes, no reference textures.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const {createCanvas,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out='assets/vfx/minion/v001/',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
fs.mkdirSync(out,{recursive:true});
const game=process.argv[2]==="--game";
const bg=game?null:await loadImage('assets/vfx/strike/v007/arena.png'),poses=game?[]:await Promise.all(Array.from({length:40},(_,i)=>loadImage('.godot/game-build/motion-frames/dispatch/'+(30+i)+'.png')));
const c=createCanvas(1280,720),g=c.getContext('2d'),pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,p)=>a+(b-a)*p,ink='#211c38';
function at(x,y,a,k,fn){if(k<=0)return;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=cl(k);fn();g.restore()}
function path(d,col,edge,w=2){const p=new Path2D(d);g.fillStyle=col;g.fill(p);if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}return p}
function oval(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,2*pi);g.fill()}
function dot(blue,fast,blink){
 const d=blue?'M-33 1C-47-16-25-32 3-32C30-36 43-18 33-3C49 12 33 33 10 31C-20 38-49 22-33 1Z':
 'M-12-27Q1-54 16-28Q19-21 25-20C46-18 50-4 35 10Q30 14 31 22C33 43 20 46 5 36Q0 32-7 36C-27 47-38 36-32 16Q-31 12-36 6C-53-12-39-25-21-22Q-15-21-12-27Z';
 const p=path(d,blue?'#368efa':'#f9f6ff',ink,3);
 g.save();g.clip(p);
 path('M-48-39Q-31 23 8 13Q33 12 49-18V54H-49Z',blue?'#3262cd':'#cdc6e3');
 path('M-48-13Q-25 30 4 23L-2 28Q23 24 40 7V55H-50Z',blue?'#39459e':'#958baa');
 path('M-29-18Q-13-18-8-27Q-13-12-29-18Z',blue?'#9edfff':'#ffffff');g.restore();
 if(blue){
  path('M-39-20C-44-34-24-43-12-43L-14-48Q-9-54-5-49L-5-44C14-46 31-38 24-29Q20-25 6-26Q-17-24-30-17Z','#302b42',ink,3);
  path('M-35-27Q-25-43 8-40Q-13-38-21-31Z','#655d77')
 }
 for(const x of [-5,15]){
  if(blink&&x<0){path('M-13-2Q-6-11 1-1Q1 2-2 1Q-6-4-11 1Q-14 1-13-2Z',ink);continue}
  at(x,-3,fast?(x<0?-.34:.34):.08,1,()=>{oval(0,0,4.1,7.1,'#161528');oval(1,3,1.7,2.2,'#8885b6');oval(-1,-3,1,1,'white')})
 }
}
function position(p,dive){
 p=cl(p);
 // Quick low pounce or a high arc with a brief apex and a steep finish.
 const k=dive ? .5+4*(p-.5)**3:p**1.42;
 const h=dive?237*(1-Math.abs(2*p-1)**4):53*4*p*(1-p);
 return [mix(420,814,k),mix(346,410,k)-h]
}
function draw(t,dive,blue){
 g.drawImage(bg,0,0);
 // Bring the pointing gesture forward for the short strike in this preview only.
 const poseTime=dive?t:t+Math.min(.16,Math.max(0,t));
 const pose=poses[Math.round(cl(poseTime/.78)*39)],s=.41/1.5;
 g.drawImage(pose,320-344*s,488-784*s,640*s,816*s);
 const duration=dive?1:.20,p=t/duration,u=t-duration;
 if(t<0||u>.44)return;
 const [x,y]=position(p,dive),[bx,by]=position(cl(p)-.014,dive),angle=Math.atan2(y-by,x-bx);
 const rush=dive?cl((p-.69)/.14):cl((p-.18)/.36);
 at(0,0,0,rush*(1-cl(u/.11)),()=>{
  for(const [w,col] of [[22,'#53416a'],[17,blue?'#8acafa':'#d7c7ed'],[8,'#fff2c8']]){
   g.strokeStyle=col;g.lineCap='round';
   for(let j=1;j<=16;j++){
    const a=p-(dive ? .14:.34)*(1-j/16),b=a+(dive ? .14:.34)/16;
    g.lineWidth=w*j/16;g.beginPath();g.moveTo(...position(a,dive));g.lineTo(...position(b,dive));g.stroke()
   }
  }
 });
 if(u<.045){
  const roll=dive?2*pi*cl((p-.24)/.44):0;
  at(x,y,roll+mix(-.13,angle*.66,rush),1-cl(u/.045),()=>{
   const size=(.68+.32*cl(t/.06))*(dive?1:.88);
   g.scale(size*(1+.15*rush),size*(1-.1*rush));dot(blue,rush>.4,p<.23);
   if(dive&&p>.23&&p<.73){
    path('M-58 5Q-58-31 4-49Q-44-28-58 5M57-8Q59 32-17 52Q45 24 57-8','#ffe2a0')
   }
  })
 }
 impact(u,dive)
}
function impact(u,dive){
 if(u<0)return;
 const q=1-(1-cl(u/.33))**3;
 at(814,410,0,1-cl((u-.035)/.24),()=>{
  g.scale(dive?1.18:.8,dive?1:.7);
  for(let i=0;i<12;i++)at(0,0,i*2*pi/12+.14,1,()=>{
   g.translate(20+q*(42+i%3*19),0);path('M-8 0L4-4L17 0L3 3Z',i%2?'#fff4cb':'#cbbae8',ink,1)
  });
  if(u<.14)path('M-88 20L-23-5L-41-34L-7-16L6-64L15-17L55-35L29-8L92-13L21 9L3 33L-11 10Z','#fff0c4',ink,3);
  if(dive)for(const side of [-1,1]){g.save();g.translate(0,29);g.scale(side*(.45+q),1);path('M0 0Q90 2 116-51Q112 11 0 0','#e3d7fa');g.restore()}
 })
}
if(game){
 const dir=process.argv[3],rows=[];
 // Four poses, followed by 18 impact frames. Rotation and travel follow the live target.
 for(let i=0;i<22;i++){
  g.clearRect(0,0,c.width,c.height);g.save();
  g.translate(320,320);g.scale(2,2);
  if(i<4){
   dot(false,i===3,i===0);
   if(i===2)path('M-58 5Q-58-31 4-49Q-44-28-58 5M57-8Q59 32-17 52Q45 24 57-8','#ffe2a0')
  }else{g.translate(-814,-410);impact((i-4)/60,true)}
  g.restore();
  const size=i<4?256:640,frame=createCanvas(size,size);
  frame.getContext('2d').drawImage(c,size/2-320,size/2-320);
  const file='dot-'+i+'.sheet';
  fs.writeFileSync(dir+'/'+file,frame.toBuffer('image/png'));
  rows.push([0,i,file,0,0,.5,0,size,size].join('\t'));
 }
 fs.writeFileSync(dir+'/dot.tsv',rows.join('\n')+'\n');
}else for(const blue of [false,true]){
 const name=blue?'beret':'star';
 const enc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','60','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',out+name+'.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 for(const dive of [false,true])for(let i=-18;i<(dive?102:66);i++){
  draw(i/60,dive,blue);
  if(!enc.stdin.write(c.data()))await once(enc.stdin,'drain')
 }
 enc.stdin.end();if((await done)[0])throw Error('video');
 if(spawnSync(ff,['-loglevel','error','-y','-i',out+name+'.mp4','-filter_complex','crop=960:506:100:40,setpts=2*PTS,fps=30,scale=704:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer','-loop','0',out+name+'.gif'],{stdio:'inherit'}).status)throw Error('gif')
}
