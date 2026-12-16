// Decode just the three v293 layout v291 premultiplied FFV1 exposures. Run from repo root.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process'),crypto=require('node:crypto')
const base='assets/character/execution/dawn/',old=base+'v291/',out=process.env.SEVEN_OUT||base+'v293/'
const ff=process.env.FFMPEG||'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
const rows=JSON.parse(fs.readFileSync(old+'master/timing.json')).rows
for(const k of ['pose','study','raw','plates']) fs.mkdirSync(out+k,{recursive:true})
function save(path,args,input){
 if(fs.existsSync(path))throw Error(path)
 run('magick',[...args,'-strip',path],{input})
}
const frames=[0,79,128],bytes=1920*1080*4
const rgba=run(ff,['-v','error','-i',old+'master/actor.mkv','-vf','select='+frames.map(t=>'eq(n\\,'+t+')').join('+'),'-fps_mode','passthrough','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:bytes*5})
if(rgba.length!==3*bytes)throw Error('frame count')
frames.forEach((t,i)=>{
 const name='F'+String(t).padStart(3,'0'), a=rgba.subarray(i*bytes,(i+1)*bytes)
 if(crypto.createHash('sha256').update(a).digest('hex')!==rows[t].sha256_rgba)throw Error(name)
 for(let j=0;j<a.length;j+=4)if(a[j+3]!==255)for(let k=0;k<3;k++)a[j+k]=a[j+3]?Math.min(255,Math.round(a[j+k]*255/a[j+3])):0
 const f=out+'pose/'+name+'.png'
 save(f,['-size','1920x1080','-depth','8','rgba:-'],a)
 save(out+'study/'+name+'.png',[f,'-background','#838398','-alpha','remove','-alpha','off'])
 console.log(name,rows[t].drawing,rows[t].contour)
})

// Read existing footage only. All 25 consecutive frames in scan order.
for(const file of ['acting','film']){
 const jpg=out+'study/'+file+'.jpg'
 if(!fs.existsSync(jpg))run(ff,['-v','error','-i',old+'edit/'+file+'.mp4','-vf','trim=start_frame=68:end_frame=93,scale=384:216,tile=5x5:padding=2:color=0x484156','-frames:v','1','-q:v','2',jpg])
}
for (const f of ['000','079','128'])save(out+'study/'+f+'.png',[out+'study/F'+f+'.png','-resize','1152x648'])
for(const [f,crop] of [['000','960x960+416+76'],['128','1600x900+140+136']])
 save(out+'study/'+f+'large.png',[out+'study/F'+f+'.png','-crop',crop,'+repage'])
