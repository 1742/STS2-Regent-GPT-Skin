// Read local shots only. Frame numbers are zero-based, in decode order.
const fs=require('node:fs'),run=require('node:child_process').execFileSync
const ff=process.env.FFMPEG||'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
const base='assets/character/execution/dawn/',dest=process.env.BRACE_OUT||base+'v299/'
for(const sub of ['study','raw','plates','green'])fs.mkdirSync(dest+sub,{recursive:true})
const input={291:'edit/acting',296:'D-083ms',297:'acting-D',298:'seedance-mini-images'}
function tile(v,id,frames,cols,w=320){
 const sel=frames.map(n=>'eq(n\\,'+n+')').join('+')
 const ext=frames.length>1?'jpg':'png',out=dest+'study/'+id+'.'+ext
 if(fs.existsSync(out))return
 const vf='select='+sel+',scale='+w+':'+w*9/16+(frames.length>1?',tile='+cols+'x'+Math.ceil(frames.length/cols)+':padding=2:color=0x403852':'')
 run(ff,['-v','error','-i',base+'v'+v+'/'+input[v]+'.mp4','-vf',vf,'-frames:v','1','-q:v','2',out])
}
const seq=(start,n)=>Array.from({length:n},(_,i)=>start+i)
tile(291,'turn',seq(85,16),4,384)
tile(291,'burst',seq(101,8),4)
for(const n of [88,92,97,99,103])tile(291,'F0'.slice(0,n<100?2:1)+n,[n],1,1152)
for(const v of [296,297])tile(v,'v'+v,[185,198,210,218,225,230,235,240,242,...seq(243,7)],4)
tile(298,'v298',seq(75,28),5,288)
for(const v of [291,296,297,298])tile(v,'flow'+v,[0,0.38,0.67,0.88,1.04,1.36,2.08,2.92,3.25,3.8,4.1,4.54].map(t=>Math.round(t*(v===296||v===297?60:24))),4,240)
