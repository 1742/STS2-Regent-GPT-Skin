// Reproducible review plates. No painted detail, colour or contrast changes.
// The camera frames and GPT Image originals stay untouched.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process')
const dir=process.env.FOLIO_OUT||'assets/character/execution/dawn/v292/', raw=dir+'raw/',plate=dir+'plates/'
const mag=(args,input)=>run('magick',args,{input,maxBuffer:40e6})
const W=1672,H=941,read=(name,resize=[])=>mag([raw+name+'.png',...resize,'-depth','8','rgb:-'])
const clip=x=>Math.min(1,Math.max(0,x))
function join(a){
 // GPT Image insert in its original F112b crop. Join across the wrist
 // rather than alter any of the hair, skirt or cuff.
 const b=read('F112hand',['-resize','480x270!'])
 for(let y=95;y<255;y++)for(let x=96;x<246;x++){
   let d=clip((y-105-(x-165)*.52)/8)*clip((x-96)/7)*clip((245-x)/10)*clip((252-y)/9)
   for(let k=0;k<3;k++){
    const i=((y+565)*W+x+80)*3+k
    a[i]=Math.round(a[i]*(1-d)+b[(y*480+x)*3+k]*d)
   }
 }
}
function straps(a){
 const b=read('F070cross',['-resize','576x324!'])
 for(let y=53;y<228;y++)for(let x=129;x<427;x++){
   // Feather the insert inside a single fabric plane, above the waist.
   const d=clip(Math.min(x-129,427-x,y-53,228-y, y-104+(397-x)*.36)/16)
   for(let k=0;k<3;k++){
     const i=((y+382)*W+x+469)*3+k
     a[i]=Math.round(a[i]*(1-d)+b[(y*576+x)*3+k]*d)
   }
 }
}
function key(a){
 if(a.length!==3*W*H) throw Error('Unexpected raw size')
 const result=Buffer.alloc(W*H*4),excess=new Float32Array(W*H)
 for(let i=0;i<excess.length;i++)excess[i]=a[i*3+1]-a[i*3]
 for(let i=0;i<excess.length;i++){
   const p=i*3,q=i*4
   if(excess[i]>154) continue
   if(excess[i]<=-2){
     result[q]=a[p];result[q+1]=a[p+1];result[q+2]=a[p+2];result[q+3]=255; continue
   }
   // Estimate the green screen and the local opaque paint on opposite
   // sides of an anti-aliased edge, then invert the background mixture.
   let bg=-1,fg=-1,x=i%W,y=(i/W)|0
   for(let r=1;r<=5&&(bg<0||fg<0);r++){
     for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){
       if(Math.max(Math.abs(u),Math.abs(v))!==r||x+u<0||x+u>=W||y+v<0||y+v>=H)continue
       const j=i+v*W+u
       if(excess[j]<-3&&(fg<0||Math.abs(a[p+2]-a[j*3+2])<Math.abs(a[p+2]-a[fg*3+2])))fg=j
       if(excess[j]>165&&bg<0)bg=j
     }
   }
   if(fg<0&&excess[i]>90)continue
   let alpha=clip(((bg<0?189:excess[bg])-excess[i])/((bg<0?189:excess[bg])-(fg<0?-5:excess[fg])))
   if(bg<0&&excess[i]<6)alpha=1
   if(alpha<.06)continue
   for(let k=0;k<3;k++){
    let c=(a[p+k]-(1-alpha)*(bg<0?[16,205,153][k]:a[3*bg+k]))/alpha
    if(alpha<.4&&fg>=0)c=c*(alpha/.4)+a[3*fg+k]*(1-alpha/.4)
    result[q+k]=Math.round(clip(c/255)*255)
   }
   result[q+3]=Math.round(255*alpha)
 }
 return result
}
fs.mkdirSync(plate,{recursive:true})
const patch=dir+'study/palm.png'
if(!fs.existsSync(patch))mag([raw+'F112b.png','-crop','480x270+80+565','+repage','-resize','1440x810',patch])
if(!fs.existsSync(dir+'study/cross.png'))mag([raw+'F070c.png','-crop','576x324+469+382','+repage','-resize','1440x810',dir+'study/cross.png'])
if(!fs.existsSync(dir+'study/crossref.png'))mag(['design/character/v002.png','-crop','200x180+151+145','+repage','-resize','300%',dir+'study/crossref.png'])
for(const name of [...fs.readdirSync(raw).filter(n=>/^F\d{3}[a-z]\.png$/.test(n)).map(n=>n.slice(0,-4)),'F112c','F070d']){
 if(fs.existsSync(plate+name+'.png'))continue
 let a=read(name==='F112c'?'F112b':name==='F070d'?'F070c':name)
 if(name==='F070d')straps(a)
 if(name==='F112c')join(a)
 mag(['-size',W+'x'+H,'-depth','8','rgba:-','-resize','1664x936!','-strip','PNG32:'+plate+name+'.png'],key(a))
 console.log(name)
}
