// Node-only edit list and event handler checks. No browser, network or media player.
// MP4 decoding is independently tested by qc.py.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {runInNewContext} from 'node:vm';

const file=resolve(process.argv[2]||'design/GPT-execution-eclipse-v013.html');
const read=p=>readFileSync(p,'utf8');
const html=read(file),[markup,tail]=html.split('<script>');
const program=tail.split('</script>')[0];
const links=new Set();
function verify(path){
  assert(path && !/^[a-z]+:/i.test(path),path);
  if(links.has(path))return;
  const info=statSync(resolve(dirname(file),path));
  assert(info.isFile()&&info.size>0,path);
  links.add(path);
}
function references(s){
  for(const [,p] of s.matchAll(/(?:href|src|poster)="([^"]+)"/g))verify(p);
}
references(markup);
function element(){
  return {
    children:[],dataset:{},style:{},classList:{toggle(){}},attributes:{},paused:true,readyState:0,
    append(child){this.children.push(child)},replaceChildren(){this.children=[]},
    setAttribute(k,v){this.attributes[k]=v},scrollIntoView(){},closest(){return null},
    pause(){if(!this.paused){this.paused=true;this.onpause?.()}},
    play(){this.paused=false;this.ended=false;this.onplay();return Promise.resolve()},
    load(){this.currentTime=0;this.readyState=0;this.ended=false}
  };
}
const nodes=Object.fromEntries(Array.from(markup.matchAll(/\bid="([^"]+)"/g),m=>[m[1],element()]));
const {movie,play,cut,rate,clock,stills,tabs,line,scrub}=nodes;
rate.value='1';
cut.options=Array.from(markup.matchAll(/<option value="(v\d+)"/g),m=>({value:m[1]}));
const options=cut.options.map(x=>x.value);
for(const [,mode] of markup.matchAll(/data-mode="([a-z]+)"/g)){
  const el=element();el.dataset.mode=mode;tabs.append(el);
}
const other=element(),handlers={};
const document={getElementById:k=>nodes[k],createElement:element,querySelector:()=>other,
  addEventListener(event,fn){handlers[event]=fn}};
const api=runInNewContext(program+'\n;({load,compare,timing,locate,show,step,sectionOf,scope,cuts,base,media:typeof folder==="function"?folder:v=>base+v})',
  {document,requestAnimationFrame:()=>1,cancelAnimationFrame(){}},{timeout:1500});
const press=k=>handlers.keydown({key:k,code:k===' '?'Space':k,target:movie,preventDefault(){}});
const absolute=()=>Number(clock.textContent.slice(1,4));
const ready=n=>{movie.duration=n/24;movie.readyState=1;movie.onloadedmetadata()};
const pad=f=>String(f).padStart(3,'0');
assert.equal(cut.value,options[0]);assert.equal(absolute(),0);
assert.equal(tabs.children.length,4);
let nFrames=0,nMaps=0;
for(const version of options){
  const folder=resolve(dirname(file),api.media(version));
  const {cuts}=JSON.parse(read(folder+'/cut.json'));
  const rows=read(folder+'/timing.csv').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
  const map=api.timing(version);
  const keys=['entry','climb','gaze','sun','eye','curtain','sleeve','impact','coda','loop','end'];
  assert.deepEqual([...map.at],keys.map(k=>cuts[k]));
  assert.equal(rows.length,cuts.end);
  for(let i=0;i<rows.length;i++){
    const row=rows[i],p=api.sectionOf(map,i),raw=map.phases[p][i-map.at[p]];
    assert.equal(raw,+row[3]);
    if(p===3)assert.equal(api.cuts[version].coverage[i-map.at[p]],+row[4]);
    for(const alt of options){
      const other=api.timing(alt),j=api.locate(other,p,raw);
      assert.equal(api.sectionOf(other,j),p);
      assert.equal(Math.abs(other.phases[p][j-other.at[p]]-raw),
        Math.min(...other.phases[p].map(x=>Math.abs(x-raw))));
      nMaps++;
    }
    nFrames++;
  }
  api.load(version,'astra');
  for(const tab of tabs.children){
    tab.onclick();
    const mode=tab.dataset.mode,[a,b]=api.scope[mode],start=map.at[a],n=map.at[b]-start;
    assert.equal(movie.loop,mode==='loop');
    assert.equal(scrub.max,n-1);
    assert.equal(nodes.link.href,movie.src);
    verify(movie.src);verify(movie.poster);
    assert.equal(stills.children.length,8);
    for(const button of stills.children)references(button.innerHTML);
    // Step before metadata arrives. The seek must be applied after it loads.
    press('ArrowRight');ready(n);assert.equal(absolute(),start+1);
    assert.equal(movie.currentTime,1.25/24);
    press('ArrowLeft');press('ArrowLeft');assert.equal(absolute(),start);assert(nodes.prev.disabled);
    for(let p=a;p<b;p++){
      line.children[p-a].onclick();assert.equal(clock.textContent.slice(0,4),'F'+pad(map.at[p]));
    }
    scrub.oninput({target:{value:String(n-1)}});
    assert.equal(absolute(),start+n-1);assert(nodes.next.disabled);
    press(' ');assert.equal(absolute(),start);assert.equal(play.textContent,'暂停');
    press(' ');assert(movie.paused);
    movie.ended=true;movie.onended();assert.equal(play.textContent,'重播');
    press('ArrowLeft');assert.equal(play.textContent,'播放');
    nodes.loop.onclick();assert.equal(movie.loop,mode!=='loop');
    rate.onchange({target:{value:'0.5'}});assert.equal(movie.playbackRate,.5);
    const next=options[(options.indexOf(version)+1)%options.length];
    press('C');assert.equal(cut.value,next);assert.equal(movie.loop,mode!=='loop');
    ready(scrub.max+1);
    api.compare(version);ready(n);
    for(const button of [...stills.children]){
      button.onclick();if(movie.readyState===0)ready(cuts.end);
      assert.equal(clock.textContent.slice(0,4),button.title.slice(-4));
    }
  }
}
nodes.entrance.onclick();ready(284);
assert.equal(absolute(),13);assert.equal(cut.value,'v015');
press('C');ready(284);
assert.equal(absolute(),13);assert.equal(cut.value,'v014');
console.log({versions:options,frames:nFrames,mappings:nMaps,files:links.size});
