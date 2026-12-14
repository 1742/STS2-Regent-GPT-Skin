// Test the standalone viewer against the actual frame lists and the independent
// full-film decode. A DOM stub exercises the page's own handlers. For decoded
// media, forward/backward seeks and picture identity see cadence-audit.py.
import {readFileSync,statSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const file=resolve('design/GPT-execution-impact-v012.html');
const page=readFileSync(file,'utf8');
const [html,js]=page.split('<script>');
const root=resolve('assets/character/execution/impact/v012/review');
const audit=JSON.parse(readFileSync(root+'/audit.json','utf8'));
const samples=readFileSync(root+'/exposure.csv','utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','));
const files=new Set();
function check(s){
 assert.match(s,/^\.\.\/assets\/character\/execution\/impact\/v01[012]\//);
 const fileInfo=statSync(resolve(dirname(file),s));
 assert(fileInfo.isFile()&&fileInfo.size>0,s);
 files.add(s)
}
for(const [,link] of html.matchAll(/(?:href="|url\(')([^'"]+)/g))check(link);
assert(!/<video[^>]+\b(?:loop|autoplay)\b/.test(html));
const ui={},events={};
function node(tagName){
 return {
  tagName,paused:true,currentTime:0,readyState:0,loop:false,children:[],attrs:{},
  focus(){},setAttribute(k,v){this.attrs[k]=v},
  append(x){this.children.push(x);if(x.id)ui[x.id]=x},
  replaceChildren(){this.children=[]},
  getBoundingClientRect(){return {left:3,width:1080}},
  getContext(){return {fillRect(){},drawImage(){}}},
  load(){this.readyState=0;this.currentTime=0;this.ended=false},
  pause(){if(!this.paused){this.paused=true;this.onpause()}},
  play(){this.paused=false;this.ended=false;this.onplay();return Promise.resolve()},
  requestVideoFrameCallback(fn){this.cb=fn;return 1}
 }
}
for(const [,tag,id] of html.matchAll(/<(\w+) [^>]*?\bid="(\w+)"/g)){
 assert(!ui[id],id);
 ui[id]=node(tag.toUpperCase())
}
ui.match.value='pose';ui.rate.value='1';ui.curtain.hidden=true;
const document={getElementById:id=>ui[id],createElement:node,addEventListener:(n,f)=>events[n]=f};
const script=js.split('</script>')[0];
const api=runInNewContext(script+'\n;({data,layout,load,frameAt,convert,jump,order})',
 {document,requestAnimationFrame:fn=>fn()},{timeout:1500});
const video=ui.movie,range=ui.timeline;
const key=k=>events.keydown({key:k,target:video,preventDefault(){}});
const at=()=>Number(ui.timecode.textContent.slice(1));
const ready=()=>{
 check(video.src);check(ui.board.href);check(ui.reel.href);check(ui.eyes.href);
 assert.equal(ui.direct.href,video.src);
 video.duration=(range.max-range.min+1)/24;
 video.readyState=2;video.videoWidth=1920;video.videoHeight=1080;
 video.onloadedmetadata();video.onseeked();video.oncanplay();
 assert(ui.err.hidden&&!ui.toggle.disabled&&ui.curtain.hidden);
 assert.equal(api.frameAt(video.currentTime),at())
};
assert(video.paused&&!video.loop);assert.equal(at(),146);
assert.equal(ui.flash.attrs['aria-pressed'],'true');assert.equal(ui.pickD.attrs['aria-pressed'],'true');
key('ArrowRight');ready();assert.equal(at(),147);
key(' ');assert(!video.paused);video.cb(0,{mediaTime:47/24});assert.equal(at(),193);
const stale=video.cb;
key('1');assert(ui.curtain.hidden===false);ready();assert.equal(at(),188);
key(' ');stale(0,{mediaTime:0});assert.equal(at(),188);
key('5');ready();assert.equal(at(),193);
key('c');ready();assert.match(video.src,/\/sync.mp4$/);
key('g');ready();assert.match(video.src,/\/sync-soft.mp4$/);
key('c');ready();assert.match(video.src,/return-soft\/strike.mp4$/);
assert.equal(at(),193);key('g');ready();
ui.astra.onclick();ready();assert.equal(at(),0);
ui.strike.onclick();ready();assert.equal(at(),146);
for(const k of api.order)for(const target of api.order){
 const a=api.layout(k),b=api.layout(target);
 for(let j=0;j<a.anchors.length-1;j++){
   assert.equal(api.convert(a.anchors[j],k,target),b.anchors[j]);
   assert.equal(api.convert(a.anchors[j+1]-1,k,target),b.anchors[j+1]-1)
 }
 for(let i=1;i<a.white+89;i++)assert(api.convert(i,k,target)>=api.convert(i-1,k,target))
}
ui.match.value='clock';api.jump(194);key('1');ready();assert.equal(at(),194);
ui.rate.value='0.5';ui.rate.onchange();assert.equal(video.playbackRate,.5);
let ticks=0;
for(const s of ['','-soft']){
 ui[s?'soft':'flash'].onclick();
 for(const k of api.order){
  const edit=audit.takes[k+s];
  const d=api.layout(k);
  assert.deepEqual([d.d,d.b,d.e],edit.trio);
  assert.deepEqual([d.lift,d.eye,d.turn,d.white],[edit.lift,edit.eye,edit.reverse,edit.white]);
  const curve=samples.filter(([name,f])=>k+s===name&&+f>=171).map(row=>+row[6]);
  assert.deepEqual(Array.from(api.data[k+s]),curve);
  for(const mode of ['strike','astra',...(k==='D'?['pair']:k==='B'?['grid']:[])]){
   api.load(mode,k,171);ready();assert.equal(at(),171);
   assert(ui.reel.href.endsWith('reel'+s+'.mp4'));assert(ui.eyes.href.endsWith('eye-cuts'+s+'.mp4'));
   const path=video.src.slice(3);
   if(mode==='astra')assert.equal(path,edit.film);
   const length=mode==='astra'?edit.frames:audit.proofs.find(p=>p.file===path).frames;
   assert.equal(range.min,mode==='astra'?0:146);assert.equal(range.max-range.min+1,length);
   for(let n=range.min;n<=range.max;n++){
    range.value=String(n);range.oninput();assert.equal(at(),n);
    assert.equal(api.frameAt(video.currentTime),n);
    assert.equal(api.frameAt((n-range.min)/24),n);
    assert.equal(ui.raw.hidden,Boolean(s)||n<159||n>=d.white);
    if(!ui.raw.hidden)check(ui.raw.href);
    ticks++
   }
   key('ArrowRight');assert.equal(at(),range.max);
   key('Home');key('ArrowLeft');assert.equal(at(),range.min);
   for(const [i,btn] of ui.cues.children.entries()){
    btn.onclick();assert.equal(at(),d.marks[i]);assert.equal(btn.attrs['aria-pressed'],'true')
   }
   ui.trace.onclick({clientX:18+(d.eye-171)*1050/34});assert.equal(at(),d.eye)
  }
 }
}
console.log(files.size,'viewer references,',ticks,'playhead positions, 25 pairs of action maps, 10 measured curves verified.');
