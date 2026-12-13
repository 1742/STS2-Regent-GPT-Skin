// Rebuild the 24 fps study from the two local FL2VA shots. Run from the repo root.
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';

const dir=process.argv[2]??'assets/character/execution/fl2va/v003';
const out=process.argv[3]??join(dir,'joined.mp4');
const ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe';
const source=join(dir,'multi.mp4'),reach='assets/character/execution/fl2va/v002/reach.mp4';
const W=1024,H=576,bytes=W*H*3;
function run(options,input){
  const r=spawnSync(ff,['-v','error','-n',...options],{input,maxBuffer:110*1024*1024});
  if(r.error)throw r.error;
  if(r.status)throw Error(r.stderr.toString());
  return r.stdout;
}
function decode(filter){
  return run(['-i',source,'-vf',filter,'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-']);
}
const film=decode('null');
if(film.length!==56*bytes)throw Error('Expected 56 frames at 1024 × 576');

// Track the downward travel of the railing. Keep the distant dome at x=742.
// Only replace the open region to the right of the moving sleeve.
// Per frame from F17: vertical offset, sleeve right edge, bottom of the palm.
const track=[
  [4,536,288],[14,540,291],[22,545,296],[31,548,300],
  [40,552,308],[60,561,318],[71,567,321],[84,575,325],
  [96,583,330],[118,603,340],[131,616,345],[144,632,351],
  [157,648,358],[177,688,380],[185,708,393],[192,728,406],
  [198,752,439],[202,776,468],[205,786,477],[207,798,484]
];
// The ridge drops more slowly than the railing in this dolly.
const ridge=[3,12,19,26,33,48,58,67,76,92,100,108,116,130,136,141,146,149,153,156];
// Follow the cuff folds as the lanterns pass behind them.
const tips=[363,373,378,383,389,402,414,427,438,463,481,499,517,542];
const folds=[[0,0],[5,5],[12,16],[26,13],[49,29],[64,25],[86,45],[105,61]];
function inset(d){
  if(d<=0)return 0;
  for(let j=1;j<folds.length;j++){
    const [end,v]=folds[j],[start,u]=folds[j-1];
    if(d<=end)return u+(v-u)*(d-start)/(end-start);
  }
  return 61;
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const levels=[0,1.5,3,5,8,12];
const plates=levels.map(s=>decode("select='eq(n,16)'"+(s?',gblur=sigma='+s+':steps=3':'')));
for(const [i,[dy,edge,palm]] of track.entries()){
  const softness=Math.min(11,.25+dy*.051);
  const b=levels.findIndex(s=>s>=softness),a=b-1;
  const frac=(softness-levels[a])/(levels[b]-levels[a]);
  const opacity=1-smooth((i-9)/11);
  const horizon=335+ridge[i],rail=412+dy;
  for(let y=horizon-28;y<H;y++){
    const fade=opacity*smooth((y-horizon+28)/24)*smooth((y-palm)/10);
    const row=y<horizon?y-ridge[i]:y>rail?y-dy:335+77*(y-horizon)/(rail-horizon);
    const base=Math.floor(row),t=row-base;
    const fold=i<tips.length?inset((y-tips[i])/(1+i*.027)):0;
    const start=Math.max(535-12*smooth((row-358)/16)-10*smooth((row-380)/15)-25*smooth((row-420)/47)+27*smooth((row-484)/47),edge-fold-3);
    for(let x=Math.ceil(start);x<W;x++){
      const weight=fade*smooth((x-start)/10);
      const dst=(17+i)*bytes+(y*W+x)*3;
      const src=(base*W+(row>422?Math.max(x,515):x))*3;
      for(let c=0;c<3;c++){
        const lo=plates[a][src+c]*(1-frac)+plates[b][src+c]*frac;
        const hi=plates[a][src+c+3*W]*(1-frac)+plates[b][src+c+3*W]*frac;
        const bg=lo+(hi-lo)*t;
        film[dst+c]=Math.round(film[dst+c]*(1-weight)+bg*weight);
      }
    }
  }
}

// Keep the full eye beat. Reuse the v002 hand move without the common first frame.
const graph="[0:v]format=yuv420p,setpts=N/(24*TB)[a];[1:v]select='between(n,1,20)+gte(n,22)*not(mod(n,2))',setpts=N/(24*TB)[b];[a][b]concat=n=2:v=1:a=0[v]";
run(['-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-r','24','-i','-','-i',reach,
     '-filter_complex',graph,'-map','[v]','-r','24','-an','-c:v','libx264','-crf','13','-movflags','+faststart',out],film);
