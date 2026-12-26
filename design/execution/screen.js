// Keep edit frames and real-time capture frames separate.
const astra = '../../assets/execution/astra/v015/';
const legacyLord = '../../assets/execution/lord/v333/';
const marquee = 'lord/v334/';
// Marquee F052 joins B-H7 F085. The impact excerpt starts at B-H7 F150.
const marqueeBeats = [
  [0,'战场'],[8,'条幅展开'],[13,'星光扫过标题'],[23,'剪影与眼部贴纸'],[27,'横剑入画'],
  [34,'拼贴归位'],[52,'剑光转彩色'],[58,'睁眼'],[80,'举剑越顶'],[100,'绕至背后'],
  [117,'左肩近景'],[128,'掠刃转版画'],[134,'切痕贯穿'],[144,'开天爆发'],
  [153,'裂口转入镜湖'],[158,'敌影与倒影'],[168,'第一次命中'],[172,'黑白反相'],
  [181,'金瞳亮起'],[190,'第二次命中'],[197,'白场'],[200,'剑锋擦镜'],[210,'长发掠过'],
  [230,'结算落版'],[243,'云开 · 第一轮'],[339,'云开 · 第二轮']
];
function excerpt(file, label, start, frames, note) {
  return { title:label, label, path:marquee+file, frames,
    note:note+'　对应全片 '+format(start)+'–'+format(start+frames-1)+'，此处从 F000 计数。',
    beats:marqueeBeats.filter(([n])=>n>=start && n<start+frames).map(([n,text])=>[n-start,text]) };
}
function format(n) { return 'F'+String(n).padStart(3,'0'); }
const game = '../../assets/game/';
const live = '按实机录像帧计，包含出牌前画面。请切换到剪辑版定位源片帧。';
const library = {
  lord: [
    { title:'碎星开天 · v334 / 0.2.81', label:'有声全片', path:marquee+'Marquee.mp4', frames:435,
      note:'条幅展开，闭眼特写与白刃相合。剑光带回原色，横斩劈开黄昏，裂口露出镜湖。F168 与 F190 两次爆发，中间穿插黑白反相与金瞳特写。片尾展示两轮「云开」海报。战场、敌影和结算数字均为离线示例。', beats:marqueeBeats },
    excerpt('Marquee-clip.mp4','入场 · 终幕',0,110,'看 GRAND FINALE 展开后留出的十格，以及网格、星标和眼部贴纸的先后。'),
    excerpt('impact-B-hit.mp4','命中 · 开天',117,83,'沿剑锋看向天幕，留意紫金裂口怎样露出镜湖，以及两次命中之间的反相。'),
    excerpt('H-7.mp4','收尾 · 云开',200,235,'留意回身时的发梢、握剑手和两道断口。结算海报循环两轮，卡牌与数字为示例。'),
    { ...excerpt('H-7.mp4','无面板收尾',200,235,'1080p 无声。与游戏同一版人物和背景，保留完整构图。'),
      path:'../../assets/execution/lord/v334/selected/clean.mp4' },
    { title:'碎星开天 · 七星+ / 0.2.81', label:'0.2.81 实机', path:game+'0.2.81/lord.mp4', fps:24, frames:640,
      note:'720p 无声实录。七星+ 打出 14 点伤害，溢出 4 点。可看卡牌悬停、回星和领取奖励。'+live }
  ],
  astra: [
    { title:'执月遮幕', label:'有声全片', path:'astra/direct.mp4', frames:294, offset:0,
      note:'直切版，从第一帧播放主声。留意遮日后指尖残光、两击之间的七格回暗和闪星切白。进入结算后，游戏另用稳头底片和实时卡图。',
      beats:[[0,'战场碎开'],[31,'沿裙上摇'],[42,'抬眸'],[68,'举手遮日'],[90,'眼内月牙'],[119,'指尖牵幕'],[141,'甩袖'],[159,'锁住敌影'],[171,'第一击'],[176,'回暗'],[183,'第二击'],[193,'撤线露眼'],[199,'黑日白星'],[205,'切白'],[208,'回身'],[240,'循环']] },
    { title:'执月遮幕', label:'带声实机', path:game+'0.2.65/astra.mp4', fps:60, frames:1040, note:live },
    { title:'第二击跳过', label:'跳过实机', path:game+'0.2.65/impact.mp4', fps:60, frames:702, note:'听第二击退出时的退场铃，检查它能否盖过瞬态。'+live },
    { title:'表演选段', label:'无光表演', path:astra+'preview/acting.mp4', frames:117, note:'从动作本身看肩、肘、腕、指尖的先后。此处显示选段局部帧。' },
    { title:'掌心落牌', label:'稳头与眨眼', path:astra+'preview/demo.mp4', frames:408, note:'独立预览。留意相邻轮次眨眼间隔、发丝和闪卡的高光。',beats:[[0,'入场'],[32,'进入循环'],[100,'眨眼'],[208,'眨眼'],[370,'眨眼']] },
    { title:'回星', label:'带声预演', path:astra+'preview/full.mp4', frames:388, note:'示意敌人、示例牌和奖励截图。用于试听落印与退场两拍。',beats:[[0,'开场'],[119,'牵幕'],[171,'第一击'],[183,'第二击'],[208,'回身'],[240,'第一次循环']] }
  ],
  v333: [
    { title:'碎星开天 · v333', label:'旧版全片', path:legacyLord+'final/film.mp4', frames:534, offset:8,
      note:'白柱落下时星轨保持原有走向，水波折射只作用于水面。章节点按剪辑版编号，游戏去掉头 8 格，F310 对应游戏 F302。F428 后只示范 106 格，游戏独立生成完整 168 格循环。',
      beats:[[0,'静态片头'],[8,'铺纸落墨'],[24,'金箔破画'],[46,'悬停推近'],[75,'抬手'],[95,'触光'],[114,'绕行取剑'],[212,'后退与斜光'],[226,'落剑'],[246,'远景展开'],[273,'白柱落下'],[291,'套印'],[310,'水下倒影'],[352,'回眸段'],[399,'结算'],[428,'循环']] },
    { title:'碎星开天 · 白柱落下', label:'白柱选段', path:legacyLord+'column.mp4', frames:120, note:'对应完整剪辑 F194–313。下方帧号从选段起点算起。', beats:[[0,'引剑'],[32,'落剑'],[52,'远景展开'],[79,'白柱落下'],[97,'套印']] },
    { title:'越顶与绕背', label:'无光表演', path:'lord/acting.mp4', frames:121, note:'查看主体表演的局部帧。跟踪目光、手与道具，观察发梢扫过时怎样进入左肩侧影。' }
  ]
};
const $ = selector => document.querySelector(selector);
const video = $('video');
let clip, fps, frame = 0, chapter = 0;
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
  $('#chapters').scrollTop=0;
  show(0);
  video.src = clip.path;
  video.defaultPlaybackRate = video.playbackRate = Number($('#speed').value);
}
function navigate() {
  const id = location.hash.slice(1).replace(/^v334$/, 'lord');
  if (id==='sound' && clip) return;
  const key = Object.hasOwn(library,id)?id:'astra';
  const list=library[key];
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+key) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#artwork').hidden=key!=='lord';
  $('#guide').href='../../docs/execution/'+(key==='lord'?'lord-redesign':key==='v333'?'lord':key)+'.md';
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
video.onloadeddata = () => { $('#failure').hidden=true };
video.onerror = () => {
  if (!video.error) return;
  const failure=$('#failure');
  failure.textContent='无法播放 '+clip.path+'。请检查文件是否存在、当前账户能否读取，或点击「打开原片」查看详情。';
  failure.hidden=false;
};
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
