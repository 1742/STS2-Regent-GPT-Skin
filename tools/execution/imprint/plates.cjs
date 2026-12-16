// v314. Local green-screen edge model from v299, with no v299 shot corrections.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process')
const dir='assets/character/execution/dawn/v314/'
const mag=(args,input)=>run('magick',args,{input,maxBuffer:40e6})
const clip=x=>Math.min(1,Math.max(0,x))
function key(a,W,H){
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


for(const d of ['alpha','green'])fs.mkdirSync(dir+d,{recursive:true})
for(const [id,ref] of Object.entries({K03A:'K03A',K03B:'K03B',K04:'K04b'})){
 const path=dir+'raw/'+ref+'.png'
 const [w,h]=mag(['identify','-format','%w %h',path]).toString().split(' ').map(Number)
 const pixels=key(mag([path,'-depth','8','rgb:-']),w,h)
 const out=dir+'alpha/'+id+'.png'
 mag(['-size',w+'x'+h,'-depth','8','rgba:-','-resize','1664x936!','-strip','PNG32:'+out],pixels)
 mag([out,'-background','#14cc95','-alpha','remove','-alpha','off','-strip','PNG24:'+dir+'green/'+id+'.png'])
 console.log(id,w,h)
}
