// Offline VFX pass over v017. All coordinates refer to the 1280x720 camera.
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const [dir,ff,...sample]=process.argv.slice(2);
const folder='assets/character/execution/dragon', old=folder+'/v017', art=folder+'/v018';
const W=1280,H=720,make=()=>createCanvas(W,H).getContext('2d');
const painted=sample[0]==='--painted';
const close=painted&&sample[1]==='v020';
const g=make(),back=make(),fx=make(),sky=painted?null:await loadImage(art+'/storm.png');
const frame=f=>String(f).padStart(3,'0')+'.png';
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
const rng=i=>{const n=Math.sin(i*83.772+1.75)*43825.119;return n-Math.floor(n)};
function run(...args){
 const p=spawnSync(ff,['-hide_banner','-v','error','-n',...args],{stdio:'inherit'});
 if(p.status!==0)throw p.error??Error('Encoding failed')
}
function film(name,...args){
 run(...args,'-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',join(dir,name+'.mp4'))
}
// Left point, right point, black core centre and radius, plasma half-width.
// The tips are extended beyond the frame when they leave the shot.
const motion=[
 [82,486,435,818,48,654,246,11,10],[86,486,431,814,44,652,242,11,10],
 [90,484,428,818,18,652,228,11,10],[94,486,411,812,-2,654,212,11,11],
 [96,504,391,796,-24,646,208,11,11],[98,530,382,778,-36,640,204,11,11],
 [100,537,382,756,-43,634,204,11,11],[102,546,380,725,-49,628,204,12,12],
 [104,550,380,703,-57,620,206,12,12],[106,545,384,674,-54,594,224,12,13],
 [108,500,410,652,-40,555,260,13,13],[110,456,439,654,-43,531,281,13,14],
 [112,426,441,650,-32,510,296,13,14],[114,378,432,629,44,484,296,13,14],
 [116,325,414,610,97,456,294,13,14],[118,266,398,590,157,425,291,15,15],
 [120,232,395,592,176,406,286,16,16],[121,201,400,572,180,394,284,17,17],
 [122,150,420,566,172,370,282,20,19],[123,108,437,566,161,342,282,24,21],
 [124,57,454,561,143,320,280,29,23],[125,11,472,560,130,296,280,34,26],
 [126,59,262,1018,404,408,326,41,32],[127,342,110,1550,354,756,244,40,51]
];
function track(f){
 const j=motion.findIndex(a=>a[0]>=f),b=motion[j],a=motion[Math.max(j-1,0)];
 return b.slice(1).map((v,i)=>j?v+(a[i+1]-v)*(b[0]-f)/(b[0]-a[0]):v)
}
function glow(ctx,x,y,rx,ry,c,a){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const r=ctx.createRadialGradient(0,0,0,0,0,1);
 r.addColorStop(0,c);r.addColorStop(.34,c+'92');r.addColorStop(1,c+'00');
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;ctx.fillStyle=r;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function line(ctx,points,c,w,a=1){
 ctx.save();ctx.strokeStyle=c;ctx.globalAlpha=a;ctx.lineWidth=w;ctx.beginPath();
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore()
}
function atmosphere(f){
 // The eye of the storm rises with the eclipse as the camera tilts down.
 const pan=smooth((f-98)/30),tilt=smooth((f-83)/28),t=f-82;
 back.drawImage(sky,-113+113*pan,-3-116*tilt-32*pan,1430,877);
 glow(back,254+110*pan,115-83*tilt,372,213,'#5f6cff',.18+.10*Math.sin(t*.12));
 const lightning=Math.pow(Math.max(0,Math.cos((t-18)*.163)),13);
 glow(back,510+75*pan,701-126*tilt,365,156,'#ffb768',.43*lightning);
 glow(back,980+145*pan,257-177*tilt-76*pan,338,316,'#f6883a',.18+.05*Math.cos(.22*t));
 // A few slow streaks follow the astronomical arc behind the dive.
 for(let i=0;i<10;i++){
  const q=(i*.618+t*.012)%1,alpha=Math.sin(q*Math.PI)**2;
  const x=74+1084*rng(223+i)+180*pan-217*q;
  const y=160+510*rng(303+i)+117*q-tilt*142;
  const len=(33+rng(i)*111)*alpha;
  const dy=(692-x)*.00093;
  back.save();back.globalAlpha=.65*alpha;
  back.beginPath();back.moveTo(x,y);
  back.quadraticCurveTo(x+len*.45,y-len*dy*.44-3,x+len,y-len*dy);
  back.quadraticCurveTo(x+len*.42,y-len*dy*.45,x,y+1);
  back.fillStyle=i%2?'#b2aeff':'#ffcb91';back.fill();
  back.restore();glow(back,x,y,9,5,'#ffd697',.56*alpha)
 }
 // Sparse glints drift across the cloud edges at different depths.
 for(let i=1;i<140;i++){
  const d=rng(i+1),x=(rng(i)*1480+pan*(65+110*d)+t*d*1.4)%1480-95;
  const y=rng(i+31)*940-tilt*(93+117*d)-t*.32;
  const b=(.5+.5*Math.cos(t*.17+29*i))**4;
  if(b<.055)continue;
  const l=(1.3+3.8*d)*b;
  line(back,[[x-l,y],[x+l,y]],'#ffeab2',.85,b*.94);
  line(back,[[x,y-l*1.5],[x,y+l*1.5]],'#fff5df',1.1,b*.84)
 }
}
// Draw the solar prominence behind the figure. Different phases let the
// filaments travel along the length instead of vibrating at fixed positions.
function prominence(f,p){
 const [x,y,u,v,cx,cy,r,w]=p,T=f-82,L=Math.hypot(u-x,v-y);
 fx.clearRect(0,0,W,H);fx.save();fx.translate(x,y);fx.rotate(Math.atan2(v-y,u-x));
 const core=((cx-x)*(u-x)+(cy-y)*(v-y))/L;
 glow(fx,L*.51,0,L*.59,w*4.6,'#ff791a',.56);
 glow(fx,core,0,w*6,w*3.4,'#ffad37',.64);
 for(let i=0;i<14;i++){
  const s=i%2?-1:1,start=sat(rng(21+i)*.76+.14*Math.sin(T*.115+i)),length=.11+rng(8+i)*.34;
  const points=[];
  for(let j=0;j<=36;j++){
   const t=j/36,k=start+t*length;
   if(k>1)break;
   const h=s*w*Math.sin(Math.PI*k)*(.83+Math.sin(t*Math.PI)*(.38+rng(i+72)*1.45)+.13*Math.sin(t*15+i+T*.31));
   points.push([k*L,h]);
  }
  line(fx,points,i%3?'#ffb12d':'#fffacb',.8+w*.031*rng(i),.87)
 }
 // All layers share the same sharply tapered silhouette.
 for(const [size,color] of [[1.27,'#ff8422'],[.98,'#ffcd46'],[.64,'#fff3a8'],[.45,'#fffff7']]){
  fx.beginPath();fx.fillStyle=color;
  for(const side of [1,-1])for(let j=0;j<=380;j++){
   const t=side===1?j/380:1-j/380;
   const q=side*7+T*.42;
   const noise=.13*Math.sin(t*38-q)+.12*Math.sin(t*119+q)+.24*Math.max(0,Math.sin(68*t-q))**8;
   const h=Math.sin(t*Math.PI)**.87*w*size*(1+noise*size);
   fx.lineTo(t*L,side*h)
  }
  fx.fill()
 }
 for(let i=0;i<54;i++){
  const a=(rng(i+710)+.012*T)%1;
  const b=(i%2?1:-1)*(1.1+rng(i+99)*3.4)*w*Math.sin(a*Math.PI);
  const l=(.15+rng(i+49)*.65)*w;
  line(fx,[[L*a,b],[L*a+l,b*.89]],'#ffdc75',.7+rng(i)*1.35,.95)
 }
 fx.restore()
}
// Reconstruct the old flat sky per scanline. Leave the black star and
// cool cel shadows opaque, including where the flare passes behind them.
function composite(f,p){
 const src=g.getImageData(0,0,W,H),a=src.data,b=back.getImageData(0,0,W,H).data,
 flame=fx.getImageData(0,0,W,H).data;
 const [,,,,cx,cy,r]=p;
 const hist=[new Uint16Array(256),new Uint16Array(256),new Uint16Array(256)];
 for(let y=0;y<H;y++){
  const row=y*W*4;
  const rgb=hist.map((bins,c)=>{
   bins.fill(0);
   for(let i=row+c;i<row+4*168;i+=4)bins[a[i]]++;
   let n=0;for(let k=0;k<256;k++)if((n+=bins[k])>=40)return k;
   return 0
  });
  for(let x=0,j=row;x<W;x++,j+=4){
   const R=a[j],G=a[j+1],B=a[j+2],dr=R-rgb[0],dg=G-rgb[1],db=B-rgb[2];
   const diff=Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db));
   const matte=smooth((diff-9)/35);
   const dist=(cx-x)**2+(cy-y)**2;
   const sun=smooth((dist/r**2-.68)/.47);
   const weight=(1-matte)*sun*smooth((dist/r**2-1.1)/2);
   const warm=smooth((R-B+6)/25);
   const edge=smooth((flame[j+3]-176)/79);
   const gap=smooth((dist/r**2-2.25)/6);
   const fill=(1-smooth((R-56)/60))*gap*edge;
   const near=smooth((dist/r**2-10)/8);
   const talon=f>=118&&x<cx?Math.max(near,smooth((R-B+1)/18)):1;
   const cover=(f===125?smooth((485-x)/18):1)*talon;
   const energy=flame[j+3]/255*sun*cover*Math.max(1-matte,warm,fill);
   const core=edge*gap*smooth((R-180)/27)*smooth((G-B+16)/17)*cover;
   const shade=1-.42*smooth(1-((x-cx)**2+(y-cy)**2)/117000);
   for(let k=0;k<3;k++){
    const skyValue=b[j+k]*shade*.88+a[j+k]*.13;
    const col=a[j+k]+(skyValue-a[j+k])*weight;
    a[j+k]=col+Math.max(energy,core)*Math.max(0,flame[j+k]-col)
   }
  }
 }
 g.putImageData(src,0,0)
}
function draw(f){
 const p=track(f);
 atmosphere(f);prominence(f,p);composite(f,p);
 const [,,,,cx,cy,r,w]=p;
 glow(g,cx-r,cy+r,w*3.5,w*2,'#ffac41',.23);
 if(f>=126)sweep(f);
}
mkdirSync(join(dir,'flight'),{recursive:true});
async function render(f){
 const n=Math.min(127,f);
 g.drawImage(await loadImage(join(dir,'source',frame(n))),0,0);
 draw(n);
 if(f>127)curtain(f);
 writeFileSync(join(dir,'flight',frame(f)),g.canvas.toBuffer('image/png'))
}

// A family of tapered quadratic arcs defines the wake. The outer, thinner
// strands retain the old direction while the bright leading edge moves on.
function ribbon(x0,y0,x1,y1,bow,w,c,alpha=1){
 g.save();g.fillStyle=c;g.globalAlpha=alpha;g.beginPath();
 g.moveTo(x0,y0);
 const mid=(y0+y1)/2+bow;
 g.quadraticCurveTo(x0+(x1-x0)*.37,mid-w,x1,y1);
 g.quadraticCurveTo(x0+(x1-x0)*.37,mid+w,x0,y0);
 g.fill();g.restore()
}
function streamer(f,x,y,span,fall,w,count,amplitude){
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<count;i++){
  const u=rng(i+411),s=rng(i+333),v=rng(i+400)-.5;
  const start=x+u*span*.51,dx=span*(.26+s*.65);
  const path=[];
  for(let j=0;j<=64;j++){
   const t=j/64,xx=start+t*dx;
   const b=t*(1-t)*4,noise=Math.sin(t*12+u*8+f*.79)*.45+Math.sin(29*t+s*27-f*.9)*.23+(rng(i*129+j)-.5)*.31;
   path.push([xx,y+(xx-x)/span*fall+(v*2+noise)*b*amplitude*(.36+s)])
  }
  line(g,path,i%3?'#ffe290':'#fffdf1',w*(.46+u*1.1),.66+.31*s)
 }
 g.restore()
}
function sweep(f){
 const late=f===127;
 g.save();g.globalCompositeOperation='screen';
 const x=late?130:9,y=late?173:438,span=late?1410:1050;
 for(let i=0;i<18;i++){
  const q=rng(i+6),v=rng(i+36),s=rng(i+75);
  const sx=x+v*245,sy=y+s*(late?91:42);
  ribbon(sx,sy,span+(late?265:0)-q*271,(late?304:358)+s*118,
   (late?224:130)*v+42,(i%8===0?6:1)+q*2.8,
   ['#ffad34','#ffdc6b','#fff4c9'][i%3],.38+.55*v)
 }
 g.restore();
 const end=late?1220:965;
 glow(g,end,late?322:407,415,190,'#ff9d1f',.65);
 glow(g,end,late?318:405,284,83,'#ffe491',.66);
 streamer(f,late?850:496,late?237:333,late?410:514,78,1.8,6,late?106:66)
}
function curtain(f){
 const i=f-128;
 // Match the lower centre line of the foreground sweep in v020.
 const width=[110,216,455][i],y=(close?[201,152,143]:[105,97,143])[i],fall=[209,278,383][i];
 const X=[110,37,-35][i];
 // After the hand has crossed the lens the light sheets continue right.
 glow(g,694,244,1057,345+i*174,'#ffab43',.82);
 for(let j=0;j<39;j++){
  const a=rng(j+14),b=rng(j+80),c=rng(j+161);
  ribbon(X-370+a*562,y-218+371*c,1380+377*b,fall+y+(c-.45)*width*3.2,
    72+326*b,1+Math.pow(a,4)*width*.37,['#fff9be','#ffb436','#fffefa','#fe8f29'][j%4],.47+.53*b)
 }
 for(const [k,c] of [[1.61,'#ff8e1b'],[1.48,'#ffc640'],[1.29,'#ffe382'],[1.18,'#fffef3']]){
  ribbon(-388,y-108,1782,y+fall+143,52,width*k,c);
 }
 for(let j=0;j<11;j++){
  const u=rng(j+262);
  ribbon(-110+j*31,5+y+width*u,1528,y+fall+width*u,102+142*u,2+u*5,'#fffbd6',.98)
 }
 streamer(f,-262,y-19,1562,fall,2.6,9,width*1.12);
 glow(g,779,y+fall*.69,1148,width*3.6,'#ffda88',.82);
 if(i===2){g.fillStyle='#fff6cf72';g.fillRect(0,0,W,H)}
}

if(sample.length&&!painted){
 for(const f of sample)await render(Number(f))
}else{
 if(painted){
  // For painted shots every visible pixel up through the sweep belongs to H3.
  // Only the three frames covering the cut use the procedural light curtain.
  const last=await loadImage(join(dir,'flight',frame(127)));
  for(let f=128;f<=130;f++){
   g.drawImage(last,0,0);
   curtain(f);
   writeFileSync(join(dir,'flight',frame(f)),g.canvas.toBuffer('image/png'))
  }
 }else{
  mkdirSync(join(dir,'source'),{recursive:true});
  run('-i',old+'/dive.mp4','-start_number','82',join(dir,'source','%03d.png'));
  for(let f=82;f<=130;f++)await render(f);
 }
 const seq=['-framerate','24','-start_number','82','-i',join(dir,'flight','%03d.png')];
 film('dive',...seq,'-frames:v','46');
 film('flight',...seq,'-i',old+'/flight.mp4','-filter_complex',
  '[0:v]trim=end_frame=49,setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]trim=start_frame=47,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0','-r','24');
 const previous=close?folder+'/v019':painted?art:old;
 film('compare','-i',previous+'/dive.mp4',...seq,'-filter_complex',
  '[0:v]scale=960:540,pad=964:540:0:0:color=0xead4ac[a];[1:v]trim=end_frame=46,scale=960:540,format=yuv420p[b];[a][b]hstack=inputs=2:shortest=1')
}
