'use strict'
// No character painting. Measure delivered cutouts and place one Lanczos resample on the two plates.
// layout.json rows = registration x, horn pixel, sole pixel (both included), lift px, optional visible height.
const {fs,path,art,pub,dir,save,json,read,sha,ctx,load,loadImage,crop,pixels,bounds,im}=require('./base.cjs')
const sets=read(path.join(__dirname,'layout.json'))
const config=read(art('stage/measure.json'))
const stage=n=>art('stage',n+'.png')
const out=(key,id)=>pub(key,id+'.png')
const masks={},report={}
// Place the exact registration points on game pixel boundaries using transparent margins.
// Adjust only the clear margins before resampling. Keep scale nearly isotropic even for tall blades.
function axis(len,start,last,scale,H){
 let best={cost:Infinity}
 for(let p=8;p<=30;p++)for(let q=8;q<=30;q++){
   const d=len+p+q,n=Math.round(d*scale),s=n/d,a=(start+p)*s,b=(last+p)*s
   if(H&&Math.round(b)-Math.round(a)!==H)continue
   const cost=Math.abs(s-scale)*len*2+Math.abs(a-Math.round(a))+(H?Math.abs(b-Math.round(b)):0)
   if(cost<best.cost)best={cost,p,q,n,s}
 }
 if(!isFinite(best.cost))throw Error('Registration failed')
 return best
}
function overlap(a,b){
 let both=0,any=0,first=0,second=0
 for(let i=0;i<a.length;i++){
  if(a[i]&&b[i])both++
  if(a[i]||b[i])any++
  first+=a[i];second+=b[i]
 }
 return {pixels:[first,second],iou:+(both/any).toFixed(4),dice:+(2*both/(first+second)).toFixed(4)}
}
async function main(){
 const plates={dark:await loadImage(stage('dark')),light:await loadImage(stage('light'))},shadow=await loadImage(stage('shadow'))
 const [ox,oy]=config.anchor
 for(const [id,[cx,top,foot,lift,H=config.target]] of Object.entries(sets)){
  const orig=art('source',id+'.png'),note=art('prompts',id+'.json')
  if(process.argv.includes('--new')&&fs.existsSync(art('stage/fit.json'))){
   const old=read(art('stage/fit.json')).report[id]
   if(old&&old.input===sha(orig)&&old.prompt===sha(note)&&[old.cx,old.top,old.foot,old.lift,old.height].join() === [cx,top,foot,lift,H].join()){
    const m=ctx(),sprite=await loadImage(out('scale',id))
    m.drawImage(sprite,old.x,old.y)
    const a=pixels(crop(m.canvas,64,138,540,398).getContext('2d'))
    masks[id]=Uint8Array.from({length:a.length/4},(_,i)=>+(a[i*4+3]>=128))
    report[id]=old
    continue
   }
  }
  const s=await load(orig),{width:w,height:h}=s.canvas
  const bb=(threshold)=>bounds(pixels(s),w,[0,0,w,h],(r,g,b,a)=>a>=threshold)
  const alpha=bb(128),edge=bb(8)
  const scale=H/(foot-top+1),X=axis(w,cx,cx,scale,0),Y=axis(h,top,foot+1,scale,H)
  const {n:tw,s:sx}=X,{n:th,s:sy}=Y
  const x=ox-Math.round((cx+X.p)*sx),y=oy-lift-Math.round((foot+1+Y.p)*sy)
  const pad=[X.p,Y.p,X.q,Y.q]
  const file=out('scale',id)
  im(orig,'-background','none','-gravity','NorthWest','-extent',(w+X.p+X.q)+'x'+(h+Y.p+Y.q)+'-'+X.p+'-'+Y.p,'+repage',
     '-filter','Lanczos','-resize',tw+'x'+th+'!','+repage','-strip','PNG32:'+dir(file))
  const small=await load(file),sprite=small.canvas,buffer=pixels(small)
  const box=bounds(buffer,tw,[0,0,tw,th],(r,g,b,a)=>a>=128)
  const screen={L:x+box.L,T:y+box.T,R:x+box.R,B:y+box.B,w:box.width,h:box.height}
  const body=[y+Math.round(sy*(top+Y.p)),y+Math.round((foot+1+Y.p)*sy)-1]
  if(screen.L<0||screen.R>=1280||screen.T<56||screen.B>=494||body[1]-body[0]+1!==H)throw Error('Scale '+id)
  const m=ctx();m.drawImage(sprite,x,y)
  const am=crop(m.canvas,64,138,540,398).getContext('2d')
  const a=pixels(am);masks[id]=Uint8Array.from({length:a.length/4},(_,i)=>+(a[i*4+3]>=128))
  for(const [name,plate] of Object.entries(plates)){
   const pic=ctx()
   pic.drawImage(plate,0,0)
   pic.globalAlpha=lift ? .50 : 1
   pic.drawImage(shadow,268,482)
   pic.globalAlpha=1;pic.drawImage(sprite,x,y)
   save(out('field',id+'-'+name),pic.canvas)
   save(out('focus',id+'-'+name),crop(pic.canvas,92,182,456,352))
  }
  report[id]={id,input:sha(orig),prompt:sha(note),source:[w,h],alpha,edge,cx,top,foot,lift,height:H,x,y,pad,scale:[sx,sy],size:[tw,th],body,screen}
  console.log(id,'body '+body.join('..'),'box '+screen.w+'x'+screen.h,'@ '+screen.L+','+screen.T)
 }
 const similarities={}
 for(const [a,b] of Object.entries(sets)){
   const pair=read(art('prompts',a+'.json')).referenced_image_paths[0]
   if(!pair.includes('v004/source'))continue
   const ref=path.parse(pair).name
   similarities[a]={ref,...overlap(masks[ref],masks[a])}
 }
 json(art('stage/fit.json'),{report,similarities})
}
main().catch(e=>{console.error(e);process.exitCode=1})
