// Unit tests for the editing timeline with a deterministic 24fps clock.
// No actual HTML renderer, browser, network or external software is used.
const {readFileSync}=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const html=readFileSync('design/GPT-execution-unsheathe.html','utf8')
const src=html.split('<script>')[1].split('</script>')[0]
const nodes={},handlers={},rates=[],links=new Set()
class Block{
 constructor(tag='div'){
 this.tag=tag;this.attrs={};this.classList={toggle:(k,x)=>this.attrs[k]=x};this.style={setProperty(){}}
 this.paused=true;this.currentTime=0;this.playbackRate=1;this.readyState=4;this.children=[];this.dataset={};this.value=''
 }
 setAttribute(k,x){this.attrs[k]=String(x)}
 getAttribute(k){return this.attrs[k]}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,func){this['on'+k] ||=func}
 pause(){if(!this.paused){this.paused=true;this.onpause?.()}}
 play(){this.paused=false;this.onplay?.();return Promise.resolve()}
 load(){this.currentTime=0;this.paused=true;this.ended=false;this.onloadedmetadata?.()}
 append(...a){this.children.push(...a)}
 replaceChildren(...a){this.children=a;this.value=a[0]?.value||''}
 get options(){return this.children}
 add(o){this.children.push(o)}
 blur(){}
}
class Option{constructor(t,v){this.value=v;this.label=t}}
let ids=[...html.matchAll(/id="([^"]+)"/g)].map(a=>a[1])
assert.equal(ids.length,new Set(ids).size)
for(let k of ids)nodes['#'+k]=new Block()
nodes['.message']=new Block();nodes.nav=new Block();nodes['#sync'].replaceChildren(...['beat','open','turn','start'].map(s=>new Option(s,s)))
for(let r of [.25,.5,1]){let el=new Block();el.dataset.rate=r;rates.push(el)}
let document={
 createElement:k=>new Block(k),
 querySelector:k=>{assert(k in nodes,'Missing '+k);return nodes[k]},
 querySelectorAll:k=>k==='.slot'?nodes.nav.children:k==='[data-rate]'?rates:[],
 addEventListener:(k,func)=>handlers[k]=func
}
const test=`
assert.equal(candidates.length,3);assert.equal($('nav').children.length,3)
for(let i=0;i<3;i++){
 setTake(i,false);assert.equal(frame,0);assert.equal(a.src,cut+'edit/'+current().key+'.mp4')
 assert.equal($('#beats').children.length,current().beats.length)
 for(const [n,btn] of $('#beats').children.entries()){
   btn.onclick();assert.equal(frame,current().beats[n][0]);assert(a.paused)
 }
 jump(-1);assert.equal(frame,0);$('#next').onclick();assert.equal(frame,1);$('#back').onclick();assert.equal(frame,0)
 jump(99999);assert.equal(frame,current().n-1)
 for(let id of ['open','slow','board','sheet','stage','pair','blend','quad'])links.add($('#'+id).href)
 for(let option of ref.options){
  ref.value=option.value;ref.onchange()
  if(!option.value){assert($('#second').hidden);continue}
  assert(!$('#second').hidden);assert(other);links.add(b.src)
  for(let mode of (other.turn!==undefined?['start','beat','open','turn']:['start','beat'])){
   sync.value=mode;sync.onchange();const t=current()
   for(let f=0;f<t.n;f++){
     jump(f)
     assert.equal(frame,f)
     assert.equal(Math.floor(a.currentTime*24),f)
     const m=mode==='beat'?'anchor':mode
     let q=(f+.08-(mode==='start'?0:t[m]))*other.fps/24+(mode==='start'?0:other[m])
     assert.equal(Math.floor(b.currentTime*other.fps),Math.min(other.n-1,Math.max(0,Math.floor(q))))
   }
   const point=mode==='beat'?'anchor':mode
   jump(mode==='start'?0:current()[point])
   assert.equal(Math.floor(b.currentTime*other.fps),mode==='start'?0:other[point])
   for(const btn of rates){
    btn.onclick();assert.equal(rate,btn.dataset.rate);assert.equal(rate,a.playbackRate);assert.equal(rate,b.playbackRate)
   }
   $('#again').onclick();assert(!a.paused);assert.equal(frame,0);pause()
  }
 }
 $('#related').onclick()
 assert.equal(other.key,current().relation[0]);assert.equal(sync.value,current().relation[1])
 assert(!a.paused);links.add($('#side').href);pause()
 for(const k of ['End','Home','ArrowRight','ArrowLeft','Space']){
   handlers.keydown({key:k,code:k,preventDefault(){},target:{matches(){return false},closest(){return null}}})
   if(k==='Home')assert.equal(frame,0)
   if(k==='End')assert.equal(frame,current().n-1)
   if(k==='ArrowRight')assert.equal(frame,1)
   if(k==='ArrowLeft')assert.equal(frame,0)
   if(k==='Space')assert(!a.paused)
 }
 pause();a.ended=true;a.onended();assert.equal(frame,current().n-1)
 $('#repeat').onclick({currentTarget:$('#repeat')});a.onended();assert(!a.paused)
 $('#repeat').onclick({currentTarget:$('#repeat')});pause()
}
$('#reel').onclick();assert(chain);assert(!other);assert.equal(which,0)
for(let k=1;k<=3;k++){
 a.ended=true;a.onended();assert.equal(which,Math.min(2,k))
 assert.equal(a.paused,k===3);assert.equal(chain,k!==3)
}
$('#reel').onclick();$('#reel').onclick();assert(!chain);pause()
for(const e of experiments){links.add(source(e));for(const [label,path] of e.links||[])links.add(root+path)}
for(const t of candidates)links.add(cut+'cover/'+t.key+'.jpg')
for(const layer of firstFrames)links.add(layer.src)
links.add(cut+'compare/contact.jpg')
`
vm.runInNewContext(src+'\n'+test,{document,location:{hash:""},Option,assert,handlers,links,rates,requestAnimationFrame(){}})
console.log('PASSED: candidate, cue, timing, hold, speed, step, keyboard, replay, loop. Unique paths:',links.size)
let missing=Array.from(links).filter(p=>!require('node:fs').existsSync(require('node:path').resolve('design',p)))
console.log('Unbuilt paths:',JSON.stringify(missing))
assert.equal(missing.length,0)
