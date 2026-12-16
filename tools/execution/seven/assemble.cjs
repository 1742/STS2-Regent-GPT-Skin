// Run at project root. Outputs only v293 derivatives or a fresh SEVEN_OUT.
const fs=require('node:fs'),{execFileSync:run}=require('node:child_process')
const base='assets/character/execution/dawn/',dir=process.env.SEVEN_OUT||base+'v293/',out=dir+'reference/'
const ref='design/character/v002.png',motion=base+'v291/edit/acting.mp4',ink='#14CC95'
const mag=(...args)=>run('magick',args)
const copy=(a,b)=>{if(fs.existsSync(b))require('node:assert/strict').ok(fs.readFileSync(a).equals(fs.readFileSync(b)),b);else fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL)}
for(const group of ['alpha','green'])fs.mkdirSync(out+group,{recursive:true})
copy(ref,out+'v002.png')
copy(motion,out+'acting.mp4')
const ids=['F000a','F021c','F048d','F070d','F079a','F112c','F128c']
const rows=ids.map(name=>{
 const f=name.slice(0,4),n=Number(f.slice(1)),recent=[0,79,128].includes(n)
 const v=recent?'v293':'v292',src=(recent?dir:base+'v292/')+'plates/'+name+'.png'
 const alpha='alpha/'+f+'.png',green='green/'+f+'.png'
 copy(src,out+alpha)
 if(recent)mag(src,'-background',ink,'-alpha','remove','-alpha','off','-strip','PNG24:'+out+green)
 else copy(base+'v292/keys/'+f+'.png',out+green)
 return {frame:f,seconds:+(n/24).toFixed(6),version:v,candidate:name.at(-1),alpha,green,plate:base+v+'/plates/'+name+'.png',raw:recent?(name==='F128c'?['F128b','F128hand']:[name]).map(s=>base+'v293/raw/'+s+'.png'):undefined}
})
fs.writeFileSync(out+'index.json',JSON.stringify({fps:24,zeroBased:true,frames:129,seconds:5.375,background:ink,dimensions:[1664,936],design:ref,motion,rows},null,2)+'\n')
for (const [tag,color] of [['night','#232032'],['day','#FFFFFF']]){
 const paths=rows.map(r=>out+r.alpha)
 mag('montage',ref,...paths,'-background',color,'-geometry','720x405+5+5','-tile','2x4','-alpha','remove','-quality','97',dir+tag+'.jpg')
}
const compare=rows.filter(r=>r.version==='v293').flatMap(r=>[dir+'pose/'+r.frame+'.png',out+r.alpha])
mag('montage',...compare,'-background','#838398','-geometry','800x450+4+4','-tile','2x3','-alpha','remove','-quality','97',dir+'compare.jpg')
