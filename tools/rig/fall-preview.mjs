import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {body,dir} from './render-fall.mjs';
const joined=process.argv.includes('--idle')||process.argv.includes('--drape');
const {createCanvas:C}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const out=dir+'/preview/',W=1080,H=840,tau=2*Math.PI;
const canvas=C(W,H),ctx=canvas.getContext('2d'),paper=C(W,H),g=paper.getContext('2d');
const sat=x=>Math.max(0,Math.min(1,x)),r=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u)};
const gold='#e5ebf3',ivory='#fff',ink='#f4f6fb';
function line(x,y,X,Y,w=1,c=ink){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w*1.48;g.stroke()}
function arc(x,y,a,b,rot=0,w=1,c=ink,start=0,end=tau){g.beginPath();g.ellipse(x,y,a,b,rot,start,end);g.strokeStyle=c;g.lineWidth=w*1.55;g.stroke()}
function star(x,y,s){
 const glow=g.createRadialGradient(x,y,0,x,y,s*2);glow.addColorStop(0,'#ffffff99');glow.addColorStop(1,'#ffffff00');
 g.fillStyle=glow;g.fillRect(x-s*2,y-s*2,s*4,s*4);
 g.beginPath();for(let i=0;i<8;i++){let a=i*tau/8,d=i%2?s*.17:s;g.lineTo(x+Math.cos(a)*d*.75,y+Math.sin(a)*d)}
 g.fillStyle=ivory;g.fill();
}
function note(x,y,s,size=17,angle=-.12){
 g.save();g.translate(x,y);g.rotate(angle);g.font='italic '+size+'px "Segoe Script", "Times New Roman"';g.fillStyle=ivory;g.fillText(s,0,0);g.restore();
}
// A compass construction, with two foci, measured arcs and marginal calculations.
function chart(t){
 g.save();g.translate(377,361);g.rotate(-.16);
 const a=r(t,1.38,2.54)*(1-r(t,3.2,3.89));g.globalAlpha=a;
 arc(0,0,176,133);arc(0,0,180,137,0,.6,ink,.5,4.9);
 g.setLineDash([5,5]);line(-246,0,248,0);line(0,-183,0,181);line(65,-124,65,0);arc(-115,0,217,217,0,.7,ink,-1.06,.61);g.setLineDash([]);
 for(let x of [-115,115]){line(x,0,65,-124,1.3);star(x,0,7);arc(x,0,33,33,0,1,gold,x<0?-.61:Math.PI, x<0?0:4.34)}
 for(let i=1;i<23;i++)line(65-i*2,-124+i*1.38,65-i*2,-124+i*2.49,.65);
 note(-134,22,'F₁');note(112,24,'F₂');note(72,-131,'P');note(-75,-11,'θ');
 note(-251,-140,'Fig. VII',20);line(-253,-134,-179,-139);note(-250,-109,'a − c = q');note(-254,-82,'c² = a² − b²');
 note(183,56,'23°  26′',16);line(180,51,249,45);note(195,78,'23°  27′',16);
 note(-162,155,'r = a (1 − e²)',18);line(-122,159,-22,149);note(-118,178,'1 + e cos θ',16);
 arc(202,-97,30,30);arc(202,-97,37,12,-.65);line(181,-137,223,-57);note(240,-89,'δ');
 const pts=[[-193,61],[-141,82],[-81,51],[-43,73],[26,37],[52,64],[133,38]];
 pts.forEach(([x,y],i)=>{if(i)line(...pts[i-1],x,y,.8,ivory);star(x,y,i%3?4:9)});
 g.restore();
}
// Rotate circular scales about two axes. Split by depth before compositing the figure.
function rings(t,front){
 const open=r(t,.84,1.62),flat=r(t,2.52,3.2),alpha=open*(1-r(t,2.85,3.38));
 if(!alpha)return;
 for(let j=0;j<3;j++){
 const rad=(202+j*10)*(.55+.45*open),angle=[-.47,.83,-1.21][j]+.27*(t-1.6);
 const tilt=[.33,.46,.74][j]+.11*Math.sin(t*2+j);
 function p(u,d=0){
 const x=(rad+d)*Math.cos(u),y=(rad+d)*Math.sin(u),z=y*Math.sqrt(1-tilt*tilt);
 const X=x*Math.cos(angle)-y*tilt*Math.sin(angle),Y=x*Math.sin(angle)+y*tilt*Math.cos(angle);
 const a=(176+d)*Math.cos(u),b=(133+d)*Math.sin(u);
 return [377+(1-flat)*X+flat*(a*Math.cos(.16)+b*Math.sin(.16)),
         361+95*(1-open)+(1-flat)*Y+flat*(b*Math.cos(.16)-a*Math.sin(.16)),z];
 }
 for(let i=0;i<360;i++){
 const u=i*tau/360+t*(j===1?-.43:.32),[x,y,z]=p(u);
 if((z>0)!==front)continue;
 const v=u+tau/360,[X,Y]=p(v),near=(1+z/rad)/2;
 g.globalAlpha=alpha*(.23+.73*near)*(1-.4*flat);
 line(x,y,X,Y,.7+1.6*near,near>.67?ivory:gold);
 if(j!==2){line(...p(u,-7).slice(0,2),...p(v,-7).slice(0,2),.7,gold);
 if(i%2===0)line(x,y,...p(u,i%10?-4:-13).slice(0,2),1,gold)}
 if(i%90===0)star(x,y,9);
 }
 }
}

// Fixed grain in screen space avoids flickering white noise. A second faint
// impression leaves powder beside the main stroke, including on the lettering.
let seed=431;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dust=C(W,H),dg=dust.getContext('2d'),grain=dg.createImageData(W,H);
for(let i=3;i<grain.data.length;i+=4)grain.data[i]=rand()<.17?8:130+125*rand();
dg.putImageData(grain,0,0);
function chalk(t,front){
 if(t<.84||t>3.9)return;
 g.clearRect(0,0,W,H);g.save();g.translate(541,420);g.scale(1.54,1.54);g.translate(-377,-361);
 if(!front)chart(t);rings(t,front);g.restore();
 g.globalCompositeOperation='destination-in';g.drawImage(dust,0,0);g.globalCompositeOperation='source-over';
 ctx.save();ctx.globalAlpha=.21;ctx.drawImage(paper,-1,1);ctx.globalAlpha=.16;ctx.drawImage(paper,2,-1);ctx.globalAlpha=.07;ctx.drawImage(paper,-2,-2);
 ctx.globalAlpha=1;ctx.drawImage(paper,0,0);ctx.restore();
}
const cut=C(720,624),m=cut.getContext('2d'),edge=new Float32Array(720*624);
for(let i=0;i<edge.length;i++){
 const x=i%720,y=Math.floor(i/720);
 edge[i]=.66*x+.73*y+12*Math.sin(x*.09+y*.04)+5*Math.cos(y*.19)+28*rand();
}
const final=body(1.7).getContext('2d').getImageData(0,0,720,624),frame=m.createImageData(720,624);
const flecks=[];
for(let i=0;i<edge.length;i++)if(final.data[4*i+3]>170&&rand()<.005)flecks.push([i,rand()*110-55,60+rand()*115,rand()]);
function figure(t){
 if(t<1.7){ctx.drawImage(body(t),180,48);return}
 if(t>3.6)return;
 const sweep=260+685*r(t,1.71,3.46),v=frame.data;v.set(final.data);
 for(let i=0;i<edge.length;i++){
  const k=4*i;if(!v[k+3])continue;
  const d=edge[i]-sweep,h=(i%720+Math.floor(i/720)*2)%10;
  const f=r(d,90,31),shade=h<2?.48:1;
  for(let j=0;j<3;j++)v[k+j]+=([255,225,169][j]*shade-v[k+j])*f;
  v[k+3]*=r(d,-10,24);
 }
 m.putImageData(frame,0,0);ctx.drawImage(cut,180,48);
 ctx.save();ctx.fillStyle='#fff1d2';
 for(const [i,dx,dy,s] of flecks){
  const u=(sweep-edge[i])/154;if(u<0||u>1)continue;
  ctx.globalAlpha=(1-u)*(1-r(t,3.18,3.55));
  const x=i%720+180+dx*u,y=Math.floor(i/720)+48-dy*u;
  ctx.fillRect(x,y,1+s*3,1.4);if(s>.88)ctx.fillRect(x+1,y-3,1.5,8);
 }
 ctx.restore();
}
function draw(t,plain=false){
 const bg=ctx.createRadialGradient(540,410,12,540,410,675);bg.addColorStop(0,'#384348');bg.addColorStop(1,'#141722');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.save();ctx.globalAlpha=.4*(1-r(t,1.9,3.2));ctx.fillStyle='black';ctx.beginPath();
 ctx.ellipse(558-56*r(t,.3,1),642,135+115*r(t,.3,1),13,0,0,tau);ctx.fill();ctx.restore();
 if(plain){ctx.drawImage(body(t),180,48);return}
 const clock=t-.48;
 chalk(clock,false);figure(t);chalk(clock,true);
 if(t<.96||t>4.56)return;
 g.clearRect(0,0,W,H);g.save();
 const pulse=r(t,.96,1.69);g.globalAlpha=r(t,.96,1.06)*(1-r(t,1.23,1.68));
 arc(723,642,1+166*pulse,1+26*pulse,0,1.2);
 g.globalAlpha=r(t,.96,1.03)*(1-r(t,4.26,4.55));
 star(723,642,10+17*Math.exp(-(((t-1.08)/.09)**2))+14*r(t,3.8,4.25));
 g.restore();ctx.drawImage(paper,0,0);
}
const board=C(W*3,H*2),b=board.getContext('2d');
for(const [i,t] of (joined?[-.45,.28,1.18,2.04,2.54,3.86]:[.12,.62,1.18,2.04,2.54,3.86]).entries()){draw(t);b.drawImage(canvas,i%3*W,Math.floor(i/3)*H)}
fs.writeFileSync(out+'poses.png',board.toBuffer('image/png'));
if(process.argv.includes('--poses'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(args){if(spawnSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'}).status!==0)throw Error('encode failed')}
for(const plain of [false,true]){
 const name=plain?'slow':'death',raw='.godot/rig-analysis/fall-'+(joined?'idle-':'')+name+'.rgba',fd=fs.openSync(raw,'w');
 const fps=plain?30:50;
 try{for(let i=0;i<(joined?(plain?175:348):(plain?135:267));i++){
  draw(i/fps/(plain?2:1)-(joined?(plain?1:2):.38),plain);
  fs.writeSync(fd,plain?ctx.getImageData(180,48,720,624).data:ctx.getImageData(0,0,W,H).data);
 }}finally{fs.closeSync(fd)}
 run(['-f','rawvideo','-pixel_format','rgba','-video_size',plain?'720x624':W+'x'+H,'-framerate',String(fps),'-i',raw,'-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-movflags','+faststart',out+name+'.mp4']);
 fs.unlinkSync(raw);
 run(['-i',out+name+'.mp4','-filter_complex','fps=25,scale='+(plain?'480:416':'648:504')+':flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+name+'.gif']);
}
