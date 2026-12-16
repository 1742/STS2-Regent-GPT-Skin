// v299. Keep the original generations intact. Matte using the same local edge estimate as v293.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process')
const dir='assets/character/execution/dawn/v299/',raw=dir+'raw/',plate=dir+'plates/'
const mag=(args,input)=>run('magick',args,{input,maxBuffer:40e6})
const clip=x=>Math.min(1,Math.max(0,x))
function key(a,W,H,name){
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
   // Two small openings painted as a darker, less saturated green screen.
   // Match local backing strength instead of leaving grey islands in the gaps.
   const recess=(name==='F092c.png'&&x>635&&x<730&&y>565&&y<615)||
     (name==='F092d.png'&&x>1130&&x<1220&&y>580&&y<675)
   if(recess&&excess[i]>4){
     const strength=name==='F092c.png'?86:80
     const alpha=clip((strength-excess[i])/(strength+14))
     if(alpha>.055&&fg>=0){
       for(let k=0;k<3;k++)result[q+k]=a[3*fg+k]
       result[q+3]=Math.round(255*alpha)
     }
     continue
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

// GPT Image redraw, crop registered at guides.cjs coordinates.
// Join obliquely across the narrow wrist, preserving the entire original cuff.
function restore(a,W,H){
 if(W!==1672||H!==941)throw Error('New source size. Recheck wrist.')
 const patch=mag([raw+'F092palm.png','-resize','384x216!','-depth','8','rgb:-'])
 for(let y=0;y<216;y++)for(let x=0;x<384;x++){
   const weight=clip(Math.min(y,215-y,x,350-x, y-54-1.15*(x-260))/10)
   for(let c=0;c<3;c++){
     const i=((y+660)*W+x+90)*3+c
     a[i]=Math.round(a[i]*(1-weight)+patch[(y*384+x)*3+c]*weight)
   }
 }
}
const before='assets/character/execution/dawn/v293/reference/',ref=dir+'reference/'
const selected={F021:'a',F092:'c'}
const selectOnly=process.argv.includes('--select-only')
const options={F021:['a','e','f'],F092:['a','c','d','e']}
for(const d of ['plates','green','reference/green','reference/alpha'])fs.mkdirSync(dir+d,{recursive:true})
if(!selectOnly)for(const [frame,letters] of Object.entries(options))for(const l of letters){
 const name=frame+l+'.png',file=raw+name
 const [W,H]=mag(['identify','-format','%w %h',file]).toString().split(' ').map(Number)
 const data=mag([file,'-depth','8','rgb:-'])
 if(name==='F092a.png')restore(data,W,H)
 mag(['-size',W+'x'+H,'-depth','8','rgba:-','-resize','1664x936!','-strip','PNG32:'+plate+name],key(data,W,H,name))
 mag([plate+name,'-background','#14cc95','-alpha','remove','-alpha','off','-strip','PNG24:'+dir+'green/'+name])
 console.log(name)
}
const timing=JSON.parse(fs.readFileSync(dir+'../v297/timing.json'))
const rows=['F000','F021','F048','F070','F079','F092','F112','F128'].map(frame=>{
 const n=Number(frame.slice(1)), k=selected[frame], src=k?dir:before
 const files={}
 for(const mode of ['green','alpha']){
   const input=src+((k&&mode==='alpha')?'plates':mode)+'/'+frame+(k||'')+'.png'
   files[mode]=input
   fs.copyFileSync(input,ref+mode+'/'+frame+'.png')
 }
 return {frame,v291Seconds:n/24,v297FirstTick60:timing.frames.indexOf(n),sources:files}
})
fs.writeFileSync(ref+'index.json',JSON.stringify({status:'user-selected, static frames, timings for comparison only',resolution:[1664,936],background:'#14CC95',selected,options,rows},null,2)+'\n')
const old=n=>before+'alpha/F'+n+'.png', art=n=>plate+'F'+n+'.png'
function sheet(images,cols,width,name){
 mag(['montage',...images,'-tile',cols+'x','-geometry',width+'x'+width*9/16+'+3+3','-background','#232032','-alpha','remove','-alpha','off','-quality','95',dir+name+'.jpg'])
}
sheet(rows.map(r=>ref+'alpha/'+r.frame+'.png'),4,608,'night')
if(selectOnly)return
sheet([old('021'),...options.F021.map(l=>art('021'+l))],2,720,'reach')
sheet(options.F092.flatMap(l=>[old('079'),art('092'+l),old('112')]),3,544,'bridge')
