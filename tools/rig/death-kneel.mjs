import fs from 'node:fs';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const {createCanvas:C,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const base='assets/character/rig/v012/',out=base+'preview/';
fs.mkdirSync(out,{recursive:true});
const [idle,release,kneel]=await Promise.all(['assets/character/battle/v012/source/idle.png',base+'source/release.png',base+'source/kneel.png'].map(p=>loadImage(p)));
const W=720,H=600,canvas=C(W,H),g=canvas.getContext('2d'),tau=Math.PI*2;
const sat=x=>Math.max(0,Math.min(1,x)),r=(t,a,b)=>{let u=sat((t-a)/(b-a));return u*u*(3-2*u)};
const gold='#ffcf79',ivory='#fff4ce',ink='#dfb87e';
function line(x,y,X,Y,w=1,c=ink){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function arc(x,y,a,b,rot=0,w=1,c=ink,start=0,end=tau){g.beginPath();g.ellipse(x,y,a,b,rot,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function star(x,y,s){
 const glow=g.createRadialGradient(x,y,0,x,y,s*2);glow.addColorStop(0,'#ffcd76aa');glow.addColorStop(1,'#ffc95d00');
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
 const a=r(t,1.24,2.63)*(1-r(t,3.2,3.89));g.globalAlpha=a;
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
 const open=r(t,.86,1.62),flat=r(t,2.52,3.2),alpha=open*(1-r(t,2.85,3.38));
 if(!alpha)return;
 for(let j=0;j<3;j++){
 const rad=(202+j*10)*(.55+.45*open),angle=[-.47,.83,-1.21][j]+.27*(t-1.6);
 const tilt=[.33,.46,.74][j]+.11*Math.sin(t*2+j);
 function p(u,d=0){
 const x=(rad+d)*Math.cos(u),y=(rad+d)*Math.sin(u),z=y*Math.sqrt(1-tilt*tilt);
 const X=x*Math.cos(angle)-y*tilt*Math.sin(angle),Y=x*Math.sin(angle)+y*tilt*Math.cos(angle);
 const a=(176+d)*Math.cos(u),b=(133+d)*Math.sin(u);
 return [377+(1-flat)*X+flat*(a*Math.cos(.16)+b*Math.sin(.16)),
         361+159*(1-open)+(1-flat)*Y+flat*(b*Math.cos(.16)-a*Math.sin(.16)),z];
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
const layer=C(W,H),m=layer.getContext('2d');
m.drawImage(kneel,23,185,553,369);
const pose=m.getImageData(0,0,W,H),pixels=m.createImageData(W,H),edge=new Float32Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const n=Math.sin(x*47.8+y*74.1)*43758.5;
 edge[y*W+x]=.61*x+.72*y+10*Math.sin(x*.09+y*.04)+6*Math.cos(y*.19)+25*(n-Math.floor(n));
}
function dissolve(t){
 const cut=145+637*r(t,1.31,2.85),v=pixels.data;v.set(pose.data);
 for(let i=0;i<edge.length;i++){
 const k=4*i;if(!v[k+3])continue;
 const d=edge[i]-cut,h=(i%W+Math.floor(i/W)*2)%9;
 const f=r(d,102,38),shade=h<2?.44:1;
 for(let j=0;j<3;j++)v[k+j]+=([255,216,144][j]*shade-v[k+j])*f;
 v[k+3]*=r(d,-10,24);
 }
 m.putImageData(pixels,0,0);g.globalAlpha=1;g.drawImage(layer,0,0);
 for(let i=0;i<490;i++){
 const x=(i*193)%550,y=190+(i*107%353),k=y*W+x,u=(cut-edge[k])/157;
 if(!pose.data[4*k+3]||u<0||u>1)continue;
 g.globalAlpha=(1-u)*(1-r(t,2.7,2.9));const X=x+45*u*Math.sin(i),Y=y-117*u;
 if(i%6===0)star(X,Y,5);else line(X,Y,X+5,Y-3,.9,ivory);
 }
}
function draw(t){
 g.globalAlpha=1;const bg=g.createRadialGradient(377,353,13,377,353,450);bg.addColorStop(0,'#354043');bg.addColorStop(1,'#141720');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.globalAlpha=.39*(1-r(t,1.4,2.7));g.fillStyle='black';g.beginPath();g.ellipse(362,542,211,13,0,0,tau);g.fill();
 chart(t);rings(t,false);
 const pulse=r(t,.66,1.36);g.globalAlpha=r(t,.66,.78)*(1-r(t,.92,1.54));arc(529,539,1+140*pulse,1+25*pulse,0,1.6,gold);
 g.globalAlpha=1;
 // Held drawings for timing review. No interpolation of incompatible silhouettes.
 if(t<.14)g.drawImage(idle,207-9*r(t,0,.12),34,341,512);
 else if(t<.66)g.drawImage(release,145,88+3*r(t,.35,.66),418,457);
 else dissolve(t);
 rings(t,true);
 g.globalAlpha=r(t,.66,.73)*(1-r(t,3.81,4.06));star(529,539,8+14*Math.exp(-(((t-.76)/.09)**2))+11*r(t,3.36,3.8));
 g.globalAlpha=1;
}
const board=C(W*3,H*2),b=board.getContext('2d');
for(const [i,t] of [-.1,.34,.81,1.64,2.15,3.41].entries()){draw(t);b.drawImage(canvas,i%3*W,Math.floor(i/3)*H)}
fs.writeFileSync(out+'poses.png',board.toBuffer('image/png'));
if(process.argv.includes('--poses'))process.exit();
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
function run(args){if(spawnSync(ff,['-y','-loglevel','error',...args],{stdio:'inherit'}).status!==0)throw Error('encode failed')}
const raw='.godot/rig-analysis/death-v012.rgba',fd=fs.openSync(raw,'w');
try{for(let i=0;i<147;i++){draw(i/30-.5);fs.writeSync(fd,g.getImageData(0,0,W,H).data)}}finally{fs.closeSync(fd)}
run(['-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate','30','-i',raw,'-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-movflags','+faststart',out+'death.mp4']);
fs.unlinkSync(raw);
run(['-i',out+'death.mp4','-filter_complex','fps=20,scale=480:400:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0',out+'death.gif']);
