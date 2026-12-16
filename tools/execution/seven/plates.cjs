// v293. Keep the original generations intact. Matte using the same local edge estimate as v292.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process')
const dir=process.env.SEVEN_OUT||'assets/character/execution/dawn/v293/',raw=dir+'raw/',plate=dir+'plates/'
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

// Return just the GPT Image drawing of the open hand to the same wrist.
// Keep the cuff, original hair tips and skirt around it.
function hand(a){
 const patch=mag([raw+'F128hand.png','-resize','224x126!','-depth','8','rgb:-'])
 for(let y=36;y<113;y++)for(let x=46;x<145;x++){
   let weight=clip(Math.min(x-46,144-x,y-36,112-y,128-x+(y-53)*.68)/6)
   for(let k=0;k<3;k++){
     const i=((y+366)*1672+x+350)*3+k
     a[i]=Math.round(a[i]*(1-weight)+patch[(y*224+x)*3+k]*weight)
   }
 }
}
for (const [src,rect,out] of [['F128b','224x126+350+366','hand'],['../ref','304x171+106+637','refhand'],['F000a','240x135+50+344','reach'],['F000a','192x108+731+565','other']]){
 const f=dir+'study/'+out+'.png'
 if(!fs.existsSync(f))mag([src==='../ref'?'assets/character/execution/dawn/v292/plates/F112c.png':raw+src+'.png','-crop',rect,'+repage','-resize','960x540','-strip',f])
}
// Place each drawing once at camera scale. Width, height and offsets in the 1664 x 936 camera aperture.
const layout={
 F000a:[822,822,365,73],F000b:[828,828,364,71],
 F079a:[1664,936,0,0],F079b:[1664,936,0,0],
 F128a:[1384,779,131,119],F128b:[1396,786,131,118],F128c:[1396,786,131,118]
}
fs.mkdirSync(plate,{recursive:true})
for(const [name,[w,h,x,y]] of Object.entries(layout)){
 const file=raw+(name==='F128c'?'F128b':name)+'.png'
 const [W,H]=mag(['identify','-format','%w %h',file]).toString().split(' ').map(Number)
 const data=mag([file,'-depth','8','rgb:-'])
 if(name==='F128c')hand(data)
 const args=['-size',W+'x'+H,'-depth','8','rgba:-','-resize',w+'x'+h+'!','-background','none','-gravity','NorthWest','-extent','1664x936-'+x+'-'+y,'-strip','PNG32:'+plate+name+'.png']
 mag(args,key(data,W,H))
 console.log(name)
}
