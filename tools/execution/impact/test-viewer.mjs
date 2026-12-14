// Exercise the local review page's actual event handlers and file references.
// Media, timestamps and frame content are separately checked by audit.py.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
const version=process.argv.includes('--v010')?'v010':'v009';
const path=resolve('design/GPT-execution-impact-'+version+'.html');
const [markup,src]=readFileSync(path,'utf8').split('<script>');
const body=src.split('</script>')[0];
const assets=new Set();
function check(file){
 assert.match(file,/^\.\.\/assets\/character\/execution\/(?:impact|eclipse)\//);
 const s=statSync(resolve(dirname(path),file));assert(s.isFile()&&s.size>0,file);
 assets.add(file)
}
for(const [,f] of markup.matchAll(/(?:href="|src="|poster="|url\(')([^'"]+)(?:'|")/g))check(f);
assert(!/<video[^>]+\b(?:loop|autoplay)\b/.test(markup));
function element(tagName='DIV'){
 return {tagName,paused:true,ended:false,readyState:0,currentTime:0,loop:false,
  style:{},attributes:{},classList:{toggle(){}},children:[],dataset:{},matches(){return false},
  removeAttribute(k){delete this.attributes[k]},setAttribute(k,v){this.attributes[k]=v},
  set innerHTML(v){if(v.startsWith('<span>'))this.children=[element('SPAN')]},
  append(b){this.children.push(b)},getBoundingClientRect(){return {left:10,width:1080}},
  pause(){if(!this.paused){this.paused=true;this.onpause()}},
  play(){this.paused=false;this.ended=false;this.onplay();return Promise.resolve()},
  requestVideoFrameCallback(fn){this.cb=fn},load(){this.readyState=0;this.currentTime=0;this.ended=false}
 }
}
const ui={};
for(const [,tag,id] of markup.matchAll(/<(\w+) [^>]*?\bid="(\w+)"/g)){
 assert(!ui[id],id);ui[id]=element(tag.toUpperCase())
}
ui.rate.value='1';
const video=ui.movie,events={};
const document={getElementById:id=>ui[id],createElement:tag=>element(tag.toUpperCase()),
 addEventListener:(name,fn)=>events[name]=fn};
const api=runInNewContext(body+'\n;({levels,load,jump,change,switchTone,media,frameTime})',{document},{timeout:1000});
const press=k=>events.keydown({key:k,code:k===' '?'Space':'',target:video,preventDefault(){}});
const at=()=>Number(ui.timecode.textContent.slice(1));
const ready=()=>{
 const first=+ui.range.min,n=+ui.range.max-first+1;
 assert.equal(video.src,ui.direct.href);check(video.src);
 video.duration=n/24;video.readyState=1;video.onloadedmetadata();
 assert(ui.err.hidden);assert.equal(video.currentTime,(at()-first+.25)/24);
 assert.equal(api.frameTime(video.currentTime),at());
};
assert(video.paused&&!video.loop);assert.equal(at(),146);
assert.equal(ui.gold.attributes['aria-pressed'],'true');assert.equal(ui.strip.children.length,8);
press('ArrowRight');ready();assert.equal(at(),147);
ui.start.onclick();assert.equal(at(),146);assert(ui.prev.disabled);
press(' ');assert(!video.paused);video.cb(0,{mediaTime:25/24});assert.equal(at(),171);
press(' ');assert(video.paused);
const oldClock=video.cb;press(' ');oldClock(0,{mediaTime:2});assert.equal(at(),171);
ui.glint.onclick();assert(video.paused);ready();assert.equal(at(),171);
press('c');ready();assert.match(video.src,/sync\.mp4$/);
ui.gold.onclick();ready();assert.match(video.src,/sync-soft\.mp4$/);
press('c');ready();assert.match(video.src,/gilt-soft\/strike\.mp4$/);assert.equal(at(),171);
ui.full.onclick();ready();assert.equal(at(),0);
ui.glint.onclick();ready();assert.equal(at(),0);assert.match(video.src,/glint\/astra\.mp4$/);
api.jump(192);ui.old.onclick();ready();assert.equal(at(),192);
assert(ui.glint.disabled&&ui.gold.disabled);
ui.pair.onclick();ready();assert.equal(at(),192);
for(const button of ui.strip.children){
 button.onclick();assert.equal(at(),+button.dataset.f);
 assert.equal(button.attributes['aria-current'],'true')
}
ui.chart.onclick({clientX:10+32*30});assert.equal(at(),191);
ui.labels.children.at(-1).onclick();assert.equal(at(),195);
const csv=readFileSync('assets/character/execution/impact/'+version+'/review/exposure.csv','utf8').trim().split(/\r?\n/);
for(const line of csv.slice(1)){
 const [take,n,gray]=line.split(',');api.jump(+n);
 assert.equal(api.levels[take][n-159],Math.round(+gray));
 assert.equal(+ui['l'+take].textContent,Math.round(+gray))
}
for(const tone of ['glint','gold'])for(const mode of ['old','full','pair','hit']){
 api.load(mode,171,'',tone);ready();assert.equal(at(),171);
 for(let n=+ui.range.min;n<=+ui.range.max;n++){
   ui.range.value=String(n);ui.range.oninput();assert.equal(at(),n);
   assert.equal(api.frameTime(video.currentTime),n);
   assert.equal(api.frameTime((n-ui.range.min)/24),n);
 }
 assert(ui.next.disabled);
 press('ArrowRight');assert.equal(at(),+ui.range.max);
 press(' ');assert.equal(at(),+ui.range.min);assert(!video.paused);
 video.pause();video.ended=true;video.onended();assert.equal(ui.play.textContent,'重播');
 ui.prev.onclick();assert.equal(at(),+ui.range.max-1)
}
for(const [,trial] of markup.matchAll(/option value="(v\d+\/[a-z]+)"/g)){
 api.jump(186);ui.alt.value=trial;ui.alt.onchange();ready();
 const expected=()=>trial==='v009/glint'&&ui.gold.attributes['aria-pressed']==='true'?'v009/gilt-soft':trial;
 assert.equal(at(),186);assert(video.src.includes(expected()));
 for(const option of [ui.glint,ui.gold]){
   option.onclick();ready();assert.equal(at(),186);
   assert(video.src.includes(expected()))
 }
 ui.return.onclick();ready();assert.equal(at(),186)
}
ui.rate.value='0.5';ui.rate.onchange();assert.equal(video.playbackRate,.5);
ui.repeat.onclick();assert(video.loop);ui.repeat.onclick();assert(!video.loop);
console.log('OK. '+assets.size+' local files, all frame positions, both exposures, all trial switches and chart values.');
