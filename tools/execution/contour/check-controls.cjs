// Unit test of the actual edit controls. Decoding and screen checks are separate.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const dir=path.resolve(__dirname,'../../../design')
const page=fs.readFileSync(path.join(dir,'GPT-execution-contour.html'),'utf8')
const script=page.split('<script>')[1].split('</script>')[0]
const assets=new Set(Array.from(page.matchAll(/(?:href=|poster=|url\()["'](\.\.\/assets\/[^'"]+)['"]/g),m=>m[1]))
const els=new Map(), events={}
class Stub {
  constructor(){
    this.children=[]
    this.style={setProperty(){}}
    this.classList={contains(){return false}}
    this.dataset={}
    this.attrs={}
    this.pause()
  }
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  addEventListener(k,f){this['on'+k]=f}
  append(e){this.children.push(e)}
  replaceChildren(){this.children=[]}
  replaceWith(e){els.set(e.id,e)}
  getBoundingClientRect(){return {top:0,bottom:640}}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
  load(){this.pause();this.currentTime=0;this.onloadedmetadata?.()}
}
for(const [,id] of page.matchAll(/\bid="([^"]+)"/g)){
  assert(!els.has(id),id);els.set(id,new Stub())
}
const rates=Array.from(page.matchAll(/data-rate="([\d.]+)"/g),([,v])=>{
  const b=new Stub();b.dataset.rate=v;return b
})
const document={
  getElementById:k=>{assert(els.has(k),k);return els.get(k)},
  createElement:()=>new Stub(),
  querySelectorAll:s=>{assert.equal(s,'[data-rate]');return rates},
  addEventListener:(k,f)=>events[k]=f
}
const press=(key,shiftKey=false)=>events.keydown({key,shiftKey,preventDefault(){}})
const test=`
assert.equal(current.id,'ink');assert.equal(position,78)
assert.equal(clips.length,14);assert.equal(rates.length,3)
assert.equal(jumpButtons.length,8);assert.equal($('stills').children.length,10);assert.equal($('actors').children.length,12)
for(const id of ['stills','actors'])for(const link of $(id).children)assets.add(link.href)
for(const [i,c] of clips.entries()){
  $(i<7?'mainTab':'trialTab').onclick()
  press(String(1+i%7))
  assert.equal(current,c);assert.equal(film.src,$('direct').href)
  assert.equal($('menu').children[i%7].attrs['aria-pressed'],'true')
  assets.add(film.src)
  press('Home');press('ArrowLeft');assert.equal(position,c.first)
  press('ArrowRight',true);assert.equal(position,c.first+6)
  press('ArrowLeft');assert.equal(position,c.first+5)
  press('End');press('ArrowRight');assert.equal(position,c.last)
  press(' ');assert(!film.paused);assert.equal(position,c.first)
  film.currentTime=9.02/c.fps;press(' ');assert(film.paused);assert.equal(position,c.first+9)
  for(const b of rates){
    b.onclick();assert.equal(film.playbackRate*c.fps,24*Number(b.dataset.rate))
  }
  for(let n=c.first;n<=c.last;n++){
    $('seek').oninput({currentTarget:{value:String(n)}})
    assert.equal(position,n);assert.equal(Math.floor(film.currentTime*c.fps),n-c.first)
  }
  for(const [i,b] of jumpButtons.entries()){
    const n=poses[i][0];assert.equal(b.disabled,n<c.first||n>c.last)
    if(!b.disabled){b.onclick();assert.equal(position,n);assert(film.paused)}
  }
  press('l');assert(!film.loop);press('Home');press(' ');film.onended()
  assert.equal(position,c.last);assert(!moving);press('l');assert(film.loop)
}
$('mainTab').onclick();$('menu').children[0].onclick()
seek(78);press('2');assert.equal(position,78);press('4');assert.equal(position,7)
seek(21);press('3');assert.equal(position,21);press('7');assert.equal(position,21);press('3');assert.equal(position,21)
press('5');assert.equal(position,80);press('End');press('7');assert.equal(position,128)
`
vm.runInNewContext(script+'\n'+test,{document,location:{hash:'#ink@78'},innerHeight:720,
  assert,assets,rates,press,requestAnimationFrame(){}})
for(const p of assets)assert(fs.existsSync(path.resolve(dir,p)),p)
console.log('OK: 14 reels, frame mapping, rate, loop, seek, switch, cue, keyboard,',assets.size,'local files')
