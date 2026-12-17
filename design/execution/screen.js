// Keep edit frames, real-time capture frames and the v156 reference timeline separate.
const astra = '../../assets/execution/astra/v015/';
const lord = '../../assets/execution/lord/v333/';
const archive = '../../assets/character/execution/dawn/v156/';
const game = '../../assets/game/';
const live = '按实机录像帧计，包含出牌前画面。请切换到剪辑版定位源片帧。';
const library = {
  astra: [
    { title:'执月遮幕', label:'剪辑版', path:astra+'impact/direct/astra.mp4', frames:294, offset:0,
      note:'无声直切版。留意遮日后指尖残光、两击之间的七格回暗和闪星切白。进入结算后，游戏另用稳头底片和实时卡图。',
      beats:[[0,'战场碎开'],[31,'沿裙上摇'],[42,'抬眸'],[68,'举手遮日'],[90,'眼内月牙'],[119,'指尖牵幕'],[141,'甩袖'],[159,'锁住敌影'],[171,'第一击'],[176,'回暗'],[183,'第二击'],[193,'撤线露眼'],[199,'黑日白星'],[205,'切白'],[208,'回身'],[240,'循环']] },
    { title:'执月遮幕', label:'带声实机', path:game+'0.2.65/astra.mp4', fps:60, frames:1040, note:live },
    { title:'第二击跳过', label:'跳过实机', path:game+'0.2.65/impact.mp4', fps:60, frames:702, note:'听第二击退出时的退场铃，检查它能否盖过瞬态。'+live },
    { title:'表演选段', label:'无光表演', path:astra+'preview/acting.mp4', frames:117, note:'从动作本身看肩、肘、腕、指尖的先后。此处显示选段局部帧。' },
    { title:'掌心落牌', label:'稳头与眨眼', path:astra+'preview/demo.mp4', frames:408, note:'独立预览。留意相邻轮次眨眼间隔、发丝和闪卡的高光。',beats:[[0,'入场'],[32,'进入循环'],[100,'眨眼'],[208,'眨眼'],[370,'眨眼']] },
    { title:'回星', label:'带声预演', path:astra+'preview/full.mp4', frames:388, note:'示意敌人、示例牌和奖励截图。用于试听落印与退场两拍。',beats:[[0,'开场'],[119,'牵幕'],[171,'第一击'],[183,'第二击'],[208,'回身'],[240,'第一次循环']] }
  ],
  lord: [
    { title:'碎星开天', label:'剪辑版 v333', path:lord+'final/film.mp4', frames:534, offset:8,
      note:'白柱落下时星轨保持原有走向，水波折射只作用于水面。章节点按剪辑版编号，游戏去掉头 8 格，F310 对应游戏 F302。F428 后只示范 106 格，游戏独立生成完整 168 格循环。',
      beats:[[0,'静态片头'],[8,'铺纸落墨'],[24,'金箔破画'],[46,'悬停推近'],[75,'抬手'],[95,'触光'],[114,'绕行取剑'],[212,'后退与斜光'],[226,'落剑'],[246,'远景展开'],[273,'白柱落下'],[291,'套印'],[310,'水下倒影'],[352,'回眸段'],[399,'结算'],[428,'循环']] },
    { title:'碎星开天 · 白柱落下', label:'白柱选段', path:lord+'column.mp4', frames:120, note:'对应完整剪辑 F194–313。下方帧号从选段起点算起。', beats:[[0,'引剑'],[32,'落剑'],[52,'远景展开'],[79,'白柱落下'],[97,'套印']] },
    { title:'越顶与绕背', label:'无光表演', path:'lord/acting.mp4', frames:121, note:'查看主体表演的局部帧。跟踪目光、手与道具，观察发梢扫过时怎样进入左肩侧影。' }
  ],
  archive: [
    { title:'碎星开天 · v156', label:'永久对照', path:archive+'print/film.mp4', frames:505,
      note:'独立样片，使用示例战场与奖励。回身前后的眼睛和背影、声音分轨及无损母版为当前制作提供依据。',
      beats:[[0,'镜湖离水'],[64,'合剑'],[103,'星孔'],[139,'出手'],[176,'天裂'],[229,'破晓'],[280,'套印'],[341,'回眸'],[420,'悬停'],[476,'点击']] },
    { title:'燕归 · v156', label:'燕归', path:archive+'edit/short.mp4', frames:612,
      note:'独立短片。看同一段套印如何从敌影切换为星象仪，再看纸燕飞回王城。',
      beats:[[0,'星象仪'],[48,'镜湖'],[151,'睁眼'],[187,'挥剑'],[277,'黎明'],[328,'破印'],[425,'纸燕'],[576,'归塔']] }
  ]
};
const $ = selector => document.querySelector(selector);
const video = $('video');
let clip, fps, frame = 0, chapter = 0;
const format = n => 'F'+String(n).padStart(3,'0');
const looping = () => $('#loop').getAttribute('aria-pressed')==='true';
function highlight(index) {
  chapter = index;
  [...$('#chapters').children].forEach((button,i)=>{
    if (i===index) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
}
function show(n) {
  frame = Math.max(0,Math.min(clip.frames-1,n));
  let status = format(frame);
  if (clip.offset !== undefined) {
    status += frame < clip.offset ? ' · 片头' : ' · 游戏 '+format(frame-clip.offset);
  }
  $('#frame').textContent = status;
  if (!looping() && clip.beats) {
    const i = clip.beats.findLastIndex(([from])=>from<=frame);
    if (i!==chapter) highlight(i);
  }
}
function go(n) {
  video.pause();
  show(n);
  video.currentTime = (frame+.25)/fps;
}
function step(n) {
  $('#loop').setAttribute('aria-pressed','false');
  go(frame+n);
}
function pick(item) {
  video.pause();
  clip = item;
  fps = item.fps || 24;
  $('#title').textContent = clip.title;
  $('#details').textContent = clip.frames+' 格　/　'+fps+' fps　/　'+(clip.frames/fps).toFixed(2)+' 秒';
  $('#description').textContent = clip.note;
  $('#source').href = clip.path;
  $('#failure').hidden = true;
  $('#loop').setAttribute('aria-pressed','false');
  $('#loop').textContent = clip.beats ? '片段循环' : '整段循环';
  $('#chapters').replaceChildren();
  $('#help').textContent = (clip.beats?'按片源帧号定位。片段循环截止到下一行。':'')+'空格播放或暂停，左右键逐格。';
  for (const [i,[from,label]] of (clip.beats||[]).entries()) {
    const b=document.createElement('button');
    const s=document.createElement('span');
    s.textContent=format(from);
    b.append(s,label);
    b.onclick=()=>{highlight(i);go(from)};
    $('#chapters').append(b);
  }
  highlight(0);
  show(0);
  video.src = clip.path;
  video.defaultPlaybackRate = video.playbackRate = Number($('#speed').value);
}
function navigate() {
  const id = location.hash.slice(1);
  if (id==='sound' && clip) return;
  const key = Object.hasOwn(library,id)?id:'astra';
  const list=library[key];
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+key) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#guide').href='../../docs/execution/'+(key==='archive'?'v156':key)+'.md';
  $('#clips').replaceChildren();
  for(const item of list){
    const b=document.createElement('button');
    b.textContent=item.label;
    b.onclick=()=>{
      pick(item);
      for(const btn of $('#clips').children) btn.setAttribute('aria-pressed',String(btn===b));
    };
    $('#clips').append(b);
  }
  $('#clips').firstElementChild.click();
}
function tick() {
  if (!video.paused && !video.seeking) {
    const n=Math.floor(video.currentTime*fps);
    const end=clip.beats?.[chapter+1]?.[0] ?? clip.frames;
    if (looping() && n>=end) video.currentTime=(clip.beats?.[chapter]?.[0]??0)/fps;
    else show(n);
  }
  requestAnimationFrame(tick);
}
video.onseeked = () => show(Math.floor(video.currentTime*fps));
video.onpause = () => {if (!video.seeking) show(Math.floor(video.currentTime*fps))};
video.onended = () => {
  if (looping()) {
    video.currentTime = (clip.beats?.[chapter]?.[0]??0)/fps;
    video.play().catch(()=>{});
  }
};
video.onerror = () => { $('#failure').hidden=false };
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#loop').onclick = () => {
  const value = !looping();
  $('#loop').setAttribute('aria-pressed',String(value));
  if(value){
    video.currentTime=(clip.beats?.[chapter]?.[0]??0)/fps;
    video.play().catch(()=>{});
  } else show(frame);
};
$('#speed').onchange = e => video.defaultPlaybackRate=video.playbackRate=Number(e.target.value);
document.addEventListener('keydown', e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('video,audio,select,input'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    step(e.key==='ArrowRight'?1:-1);
  } else if(e.code==='Space' && !e.target.closest('button,a')){
    e.preventDefault();
    if(video.paused) video.play().catch(()=>{}); else video.pause();
  }
});
for(const medium of document.querySelectorAll('video,audio')){
  medium.onplay=()=>{for(const other of document.querySelectorAll('video,audio'))if(other!==medium)other.pause()};
}
window.addEventListener('hashchange',navigate);
navigate();
requestAnimationFrame(tick);
