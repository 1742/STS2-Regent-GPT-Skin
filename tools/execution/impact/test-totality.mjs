// Test the local viewer's event handlers against the independently decoded
// timeline and the on-disk proofs. The player's native paths are media URIs.
import {readFileSync,statSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {loadImage} from './graphics.mjs';
const file=resolve('design/GPT-execution-impact-v014.html');
const [html,body]=readFileSync(file,'utf8').split('<script>');
const script=body.split('</script>')[0];
const root='assets/character/execution/impact/v014/review/';
const audit=JSON.parse(readFileSync(root+'audit.json','utf8'));
const links=new Set();
function check(path){
 assert.match(path,/^\.\.\/assets\/character\/execution\/impact\/v01[234]\//);
 const stat=statSync(resolve(dirname(file),path));assert(stat.isFile()&&stat.size>0,path);
 links.add(path)
}
for(const [,u] of html.matchAll(/(?:href="|url\(')([^'"]+)/g))check(u);
assert(!/<video[^>]+\b(?:autoplay|loop)\b/.test(html));
const ui={},events={};
function node(tagName){
 return {
   tagName,paused:true,loop:false,currentTime:0,children:[],attrs:{},readyState:0,
   setAttribute(k,v){this.attrs[k]=v},focus(){},replaceChildren(){this.children=[]},
   style:{setProperty(k,v){this[k]=v}},classList:{toggle(k,v){this[k]=v}},
   append(item){this.children.push(item);if(item.id)ui[item.id]=item},
   getContext(){return {fillRect(){},drawImage(){}}},
   load(){this.readyState=0;this.currentTime=0;this.ended=false},
   play(){this.ended=false;this.paused=false;this.onplay();return Promise.resolve()},
   pause(){if(!this.paused){this.paused=true;this.onpause()}},
   requestVideoFrameCallback(fn){this.cb=fn;return 1},cancelVideoFrameCallback(){}
 }
}
for(const [,tag,id] of html.matchAll(/<(\w+) [^>]*?\bid="(\w+)"/g)){
 assert(!ui[id],id);ui[id]=node(tag.toUpperCase())
}
const document={getElementById:id=>ui[id],createElement:node,addEventListener:(n,fn)=>events[n]=fn};
ui.rate.value='1';ui.match.value='pose';ui.curtain.hidden=true;
const api=runInNewContext(script+'\n;({layout,convert,at,choose,load,order,jump})',
 {document,requestAnimationFrame:f=>f()},{timeout:1500});
const v=ui.movie,range=ui.timeline;
const key=k=>events.keydown({key:k,target:v,preventDefault(){}});
const pos=()=>Number(ui.timecode.textContent.slice(1));
const refresh=()=>{
 for(const k of ['direct','reel','board','exposure','fboard','compare'])check(ui[k].href);
 assert.equal(ui.direct.href,v.src);check(v.src);
 const path=v.src.slice(3),proof=audit.proofs.find(p=>p.file===path);
 const film=Object.values(audit.takes).find(t=>path===t.path||path===t.path.replace('astra.mp4','strike.mp4'));
 assert(proof||film,path);
 const count=proof?proof.length:path.endsWith('/astra.mp4')?film.frames:film.white+19-146;
 assert.equal(range.max-range.min+1,count);
 v.duration=count/24;v.readyState=2;v.videoWidth=1920;v.videoHeight=proof?612:1080;
 v.onloadedmetadata();v.onseeked();v.oncanplay();
 assert(!ui.toggle.disabled&&!ui.replay.disabled&&ui.err.hidden&&ui.curtain.hidden);
 assert.equal(pos(),api.at(v.currentTime))
};
const sprite=await loadImage(root+'strip.jpg');
assert.deepEqual([sprite.width,sprite.height],[18*160,21*90]);
assert.equal(ui.pickF.attrs['aria-pressed'],'true');assert.equal(pos(),146);assert(v.paused&&!v.loop);
key('ArrowRight');refresh();assert.equal(pos(),147);
key(' ');assert(!v.paused);v.cb(0,{mediaTime:53/24});assert.equal(pos(),199);
const late=v.cb;
key('1');assert(!ui.curtain.hidden);refresh();assert.equal(pos(),198);
key(' ');late(0,{mediaTime:0});assert.equal(pos(),198);
key('4');refresh();assert.equal(pos(),200);
ui.match.value='start';api.jump(202);key('3');refresh();assert.equal(pos(),201);
ui.match.value='clock';key('2');refresh();assert.equal(pos(),201);
ui.match.value='pose';key('r');assert.equal(pos(),187);assert(!v.paused);key(' ');
ui.rate.value='0.5';ui.rate.onchange();assert.equal(v.playbackRate,.5);
ui.repeat.onclick();assert(v.loop);ui.repeat.onclick();assert(!v.loop);
for(const a of api.order)for(const b of api.order){
 const A=api.layout(a),B=api.layout(b);
 for(let i=0;i<A.anchors.length-1;i++){
   assert.equal(api.convert(A.anchors[i],a,b),B.anchors[i]);
   assert.equal(api.convert(A.anchors[i+1]-1,a,b),B.anchors[i+1]-1)
 }
 for(let f=1;f<A.white+89;f++)assert(api.convert(f,a,b)>=api.convert(f-1,a,b))
}
let ticks=0,cues=0;
for(const suffix of ['','-soft']){
 if(suffix){key('g');refresh()}
 for(const code of api.order){
   ui[code>='A'?'pick'+code:'test'+code].onclick();refresh();
   const d=api.layout(code),rec=audit.takes[code+suffix];
   assert.deepEqual(Array.from(d.trio),rec.trio);
   assert.deepEqual([d.neg,d.pos,d.white],[rec.first_negative_or_gold,rec.first_return,rec.white]);
   for(const m of ['strike','astra',...(code==='F'?(suffix?['pair']:['pair','ratio','six','repair']):[])]){
     api.load(m,code,193);refresh();
     if(m==='astra')assert.equal(v.src.slice(3),rec.path);
     else if(m==='strike')assert.equal(v.src.slice(3),rec.path.replace('astra.mp4','strike.mp4'));
     for(let i=range.min;i<=range.max;i++){
       range.value=String(i);range.oninput();
       assert.equal(pos(),i);assert.equal(api.at(v.currentTime),i);assert.equal(api.at((i-range.min)/24),i);
       assert.equal(ui.raw.hidden,Boolean(suffix)||i<193||i>=d.white);
       if(!ui.raw.hidden)check(ui.raw.href);
       ticks++
     }
     key('Home');key('ArrowLeft');assert.equal(pos(),range.min);
     key('End');key('ArrowRight');assert.equal(pos(),range.max);
     assert.equal(ui.cues.children.length,d.white-193);
     for(const [i,b] of ui.cues.children.entries()){
       b.onclick();assert.equal(pos(),i+193);assert.equal(b.attrs['aria-pressed'],'true');
       const [x,y]=b.innerHTML.match(/position:([\d.]+)% ([\d.]+)%/).slice(1).map(Number);
       assert.equal(Math.round(x*17/100),i);
       assert.equal(Math.round(y*20/100),api.order.indexOf(code)+(suffix?11:0));cues++
     }
     for(const [i,b] of ui.beats.children.entries()){
       b.onclick();assert.equal(pos(),[183,193,d.neg,d.pos,d.white,d.white+3][i]);assert.equal(b.attrs['aria-pressed'],'true')
     }
   }
 }
}
key('g');refresh();ui.ratio.onclick();refresh();assert.equal(range.min,163);assert.equal(range.max,234);
key('g');refresh();assert.match(v.src,/sync-soft\.mp4$/);assert(ui.ratio.disabled&&ui.repair.disabled);
ui.astra.onclick();refresh();assert.equal(pos(),0);
ui.strike.onclick();refresh();assert.equal(pos(),146);
console.log('Viewer verified',ticks,'positions,',links.size,'links,',cues,'thumbnails, 100 action maps and five sync files.');
