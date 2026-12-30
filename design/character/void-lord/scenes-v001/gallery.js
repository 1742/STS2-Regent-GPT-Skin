const gallery=document.querySelector('section'),choices=document.querySelector('#choices')
let selected=-1,mode='idle'
const items=names.map((name,i)=>({name,id:String.fromCharCode(65+i)}))
for(const [i,text] of ['并排',...items.map(t=>t.id)].entries()){
 const b=document.createElement('button');b.textContent=text;b.onclick=()=>show(i-1);choices.append(b)
}
const buttons=document.querySelectorAll('#modes button')
for(const b of buttons)b.onclick=()=>{mode=b.value;show(selected)}
function show(index){
 selected=index
 for(const [i,b] of [...choices.children].entries())b.setAttribute('aria-pressed',i===index+1)
 for(const b of buttons)b.setAttribute('aria-pressed',b.value===mode)
 gallery.replaceChildren();gallery.classList.toggle('single',index!==-1)
 for(const [i,{name,id}] of items.entries()){
  if(index!==-1&&i!==index)continue
  const url=mode==='art'?'../../../../assets/character/lord/void/'+folder+'/source/'+id+'.png':id+'-'+mode+'.png'
  const f=document.createElement('figure')
  f.innerHTML='<button><img src="'+url+'" alt="'+name+'"></button><figcaption><span><b>'+id+'</b>　'+name+'</span><a href="'+url+'">原图 ↗</a></figcaption>'
  f.querySelector('button').onclick=()=>show(index===-1?i:-1)
  gallery.append(f)
 }
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')show(-1)
 if(e.key==='ArrowRight')show((selected+1)%items.length)
 if(e.key==='ArrowLeft')show(selected<0?items.length-1:(selected+items.length-1)%items.length)
})
show(-1)
