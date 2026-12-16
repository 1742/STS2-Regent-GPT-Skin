// Decode just the four approved v291 premultiplied FFV1 exposures. Run from repo root.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process'),crypto=require('node:crypto')
const base='assets/character/execution/dawn/',old=base+'v291/',out=process.env.FOLIO_OUT||base+'v292/'
const ff=process.env.FFMPEG||'F:/Comfy-Desktop/ComfyUI-Installs/Default/ComfyUI/.venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
const rows=JSON.parse(fs.readFileSync(old+'master/timing.json')).rows
for(const k of ['pose','study','raw','plates']) fs.mkdirSync(out+k,{recursive:true})
function save(path,args,input){
 if(fs.existsSync(path))throw Error(path)
 run('magick',[...args,'-strip',path],{input})
}
const frames=[21,48,70,112],bytes=1920*1080*4
const rgba=run(ff,['-v','error','-i',old+'master/actor.mkv','-vf','select='+frames.map(t=>'eq(n\\,'+t+')').join('+'),'-fps_mode','passthrough','-pix_fmt','rgba','-f','rawvideo','-'],{maxBuffer:bytes*5})
if(rgba.length!==4*bytes)throw Error('frame count')
frames.forEach((t,i)=>{
 const name='F'+String(t).padStart(3,'0'), a=rgba.subarray(i*bytes,(i+1)*bytes)
 if(crypto.createHash('sha256').update(a).digest('hex')!==rows[t].sha256_rgba)throw Error(name)
 for(let j=0;j<a.length;j+=4)if(a[j+3]!==255)for(let k=0;k<3;k++)a[j+k]=a[j+3]?Math.min(255,Math.round(a[j+k]*255/a[j+3])):0
 const f=out+'pose/'+name+'.png'
 save(f,['-size','1920x1080','-depth','8','rgba:-'],a)
 save(out+'study/'+name+'.png',[f,'-background','#838398','-alpha','remove','-alpha','off'])
 console.log(name,rows[t].drawing,rows[t].contour)
})
for(const [i,n] of ['021','048','070','112'].entries()){
 const f=out+'study/F'+n+'.png'
 save(out+'study/layout'+(i===1?'':n)+'.png',[f,'-resize',i===1?'640x360':'768x432','-colorspace','Gray'])
 if(i!==1)save(out+'study/'+['reach',null,'lift','back'][i]+'.png',[f,'-resize','1280x720'])
}
save(out+'study/views.png',['design/character/v002.png','-crop','1190x820+0+0','+repage'])
save(out+'study/face.png',['design/character/v002.png','-crop','636x540+1280+0','+repage'])
