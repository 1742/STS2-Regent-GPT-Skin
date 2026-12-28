'use strict'
const text = {
  A07:['悬空，双剑前指','一高一低的剑尖对齐在敌人一侧。她收起后脚，头和肩却很稳，像已经看见了落点。','右手离尾脊只约 8 px。近剑横过白裙，起手时要先让开裙面。'],
  Z06:['落地，一提一收','后剑轻搁肩侧，前剑反握抵地。肩膀放松，压低的手腕随时能提起白刃。','横剑下缘靠近发束。转腕时，发梢和护手很容易粘在一起。'],
  V04:['背身，双锋低垂','两腕压低，白面回看。两把剑把重心压住，发束与尾弧反向打开，侧身就能还击。','占宽约 356 px。转身时，白剑会经过龙尾和靴尖。'],
  T02:['侧立，一竖一横','近手立紫剑，远手平举白剑。两条几乎等长的轴线让视线先停在脸上，再顺着横剑去找敌人。','立剑穿过发束前方，旋转空间最窄。垂直举剑也更接近仪仗。']
}
const commentary = {
  A07:'浅发衬起空黑的下颌，黑面保住威压。白面对着深色树影时，更容易辨出朝向。',
  Z06:'黑面与横剑在肩旁形成停顿，暖白面让持剑人的神态更亲近。注意看远臂如何接到披肩。',
  V04:'这一姿态更适合白面。黑面在沙地上醒目，在暗林里却丢了一部分回头的信号。',
  T02:'黑面与立剑之间有一绺浅发隔开，白面与横剑互相呼应。比较时看胸口那一小块空隙。'
}
const queryID = ()=>location.hash.slice(1).toUpperCase()
const state = {
  id:versions[queryID()]?queryID():'A07', scene:'dark', transparent:false, palette:'default', matte:'grid',
  fieldZoom:$('#viewport').clientWidth>=px(1280)-0.01?'pixel':'fit', masterZoom:'fit'
}
const viewport=$('#viewport'), main=$('#main-image')
const nativeView=$('#native-view')
const zoomKey=()=>state.transparent?'masterZoom':'fieldZoom'
const currentPath=()=>state.transparent?masterPath(state.id):fieldPath(state.id,state.scene)
const poseLabel = id=>`<b>${id}</b> ${nameOf(id)}`
function init() {
  $('#poses').innerHTML=picks.map(id=>`<button data-pose="${id}" title="${text[id][0]}"><img src="scale/${id}.png" alt="">${poseLabel(id)}</button>`).join('')
  $('#refs').innerHTML=['lord','idle','astra','sword','D2'].map(k=>`<a target="_blank" rel="noopener" href="${pathRef(k)}"><img loading="lazy" src="${pathRef(k)}" alt="${references[k][0]}"><span>${references[k][0]} ↗</span></a>`).join('')
  $('#parameters').innerHTML=Object.entries({
    'measure.json':'截图测量','fit.json':'42 稿配准','review.json':'母稿与遮挡读数',
    'dark.png':'空场 · 暗林','light.png':'空场 · 明沙','shadow.png':'独立地影'
  }).map(([f,n])=>openLink(base+'stage/'+f,n)).join('')
  $('#take-center').href=base+'stage/card-center.png'
  $('#take-shift').href=base+'stage/card-shift.png'
  $('#mapimage').src=masterPath('A07')
  tab(document,'pose',id=>choose(id))
  tab(document,'choice',id=>choose(id))
  tab(document,'jump',id=>choose(id,true))
  tab(document,'mode',mode=>modeChange(mode))
  tab(document,'scene',s=>modeChange(s))
  tab(document,'zoom',z=>{state[zoomKey()]=z; display()})
  tab(document,'bg',bg=>{state.matte=bg;display(false)})
  tab(document,'palette',key=>{state.palette=key;lineup()})
  $('#marks').onclick=event=>{
    const off=$('#map').classList.toggle('unmarked')
    event.currentTarget.setAttribute('aria-pressed',String(!off))
    event.currentTarget.textContent=off?'显示标注':'隐藏标注'
  }
  document.addEventListener('keydown',keyboard)
  window.addEventListener('hashchange',()=>{if(versions[queryID()]) choose(queryID(),true)})
  window.addEventListener('resize',()=>display(false))
  main.addEventListener('load',syncPixels)
  drag(viewport)
  draw()
}
function choose(id,top=false) {
  if (!versions[id]) return
  state.id=id
  if (top) state.transparent=false
  if (top || scrollY<180 || !location.hash || versions[queryID()]) history.replaceState(null,'','#'+id)
  draw()
  if (top) window.scrollTo(0,0)
}
function modeChange(key) {
  state.transparent=key==='master'
  if (!state.transparent) state.scene=key
  display()
  lineup()
  colors()
}
// At fractional OS scales Chrome snaps the two CSS edges independently. Use an
// unscaled blit and extend only the empty right/bottom margin to the next whole
// CSS unit. This avoids losing or interpolating a row of the original artwork.
function syncPixels(){
  const d=devicePixelRatio||1
  let unit=1
  while(unit<=32 && Math.abs(unit*d-Math.round(unit*d))>.00001)unit++
  const blit=state[zoomKey()]==='pixel' && d!==1 && unit<=32 && main.complete && main.naturalWidth
  main.hidden=!!blit
  nativeView.hidden=!blit
  viewport.style.paddingTop='0px'
  if(!blit)return
  const multiple=Math.round(unit*d)
  const w=Math.ceil(main.naturalWidth/multiple)*unit,h=Math.ceil(main.naturalHeight/multiple)*unit
  const left=viewport.getBoundingClientRect().left+scrollX,top=viewport.getBoundingClientRect().top+scrollY
  viewport.style.paddingTop=(Math.ceil(top/unit)*unit-top)+'px'
  nativeView.width=Math.round(w*d)
  nativeView.height=Math.round(h*d)
  nativeView.style.width=w+'px'
  nativeView.style.height=h+'px'
  nativeView.setAttribute('aria-label',main.alt)
  const ideal=left+(viewport.clientWidth-w)/2
  const x=Math.max(0,Math.round(ideal/unit)*unit-left)
  nativeView.style.marginLeft=Math.min(x,Math.max(0,viewport.clientWidth-w))+'px'
  nativeView.getContext('2d').drawImage(main,0,0)
}
function display(reset=true) {
  const {id,transparent,scene,matte}=state, r=items[id], v=versions[id], sz=v.master.size
  const one=state[zoomKey()]==='pixel'
  const [w,h]=transparent?sz:[1280,720]
  active($('#modes'),'mode',transparent?'master':scene)
  active($('#zoom'),'zoom',state[zoomKey()])
  active($('#matte'),'bg',matte)
  $('#matte').hidden=!transparent
  src(main,currentPath(),id+' '+r.title+(transparent?'，透明全身':'，'+sceneName(scene)+'战场模拟'))
  viewport.dataset.surface=transparent?matte:'game'
  viewport.classList.toggle('pixel',one)
  viewport.classList.toggle('single',transparent&&one)
  const usableH=Math.max(300,window.innerHeight-(transparent?286:224))
  const scale=one?px(1):Math.min(viewport.clientWidth/w,usableH/h)
  main.style.width=(scale*w)+'px'
  main.style.height=(scale*h)+'px'
  syncPixels()
  viewport.classList.toggle('drag',scale*w>viewport.clientWidth+1 || transparent&&scale*h>usableH)
  if (reset) {
    const target=transparent?0.45:0.25
    viewport.scrollLeft=Math.max(0,scale*w*target-viewport.clientWidth/2)
    viewport.scrollTop=transparent?Math.max(0,scale*h*.50-viewport.clientHeight/2):0
  }
  const info=one?'1:1 屏幕像素':`适窗 · ${Math.round(scale*devicePixelRatio*100)}%`
  const note=transparent?'透明全身 PNG　·　四边各补 32 px 透明区':(scene==='dark'?'暗林　·　实机底图合成':'明沙　·　游戏房间原图层合成')+'　·　模拟预览'
  $('#caption').textContent=note+'　/　'+w+' × '+h+'　/　'+info
  $('#full').href=currentPath()
  $('#master').href=masterPath(id)
  $('#master').textContent='透明母稿 '+id+' ↓'
  $('#entry').href='history.html#'+id
  $('#measurement').textContent=`角尖至鞋尖 y = ${r.body.join('–')}　·　含双剑 ${r.screen.w} × ${r.screen.h} px　·　距血条上缘 ${v.p.hpClearance} px　·　距前敌 ${v.p.firstEnemyClearance} px`
}
function draw() {
  const {id}=state, k=groupOf(id), r=items[id], p=versions[id].p, names=pairOf(id)
  active($('#poses'),'pose',k)
  $('#colors').innerHTML=names.map(v=>`<button data-choice="${v}"><i class="dot face${face(v)}"></i>${face(v)} <b>${v}</b></button>`).join('')
  $$('[data-picker]').forEach(pick=>{
    pick.innerHTML=picks.map(v=>`<button data-choice="${k===v?id:v}">${poseLabel(k===v?id:v)}</button>`).join('')+
      `<button class="flip" data-choice="${names.find(t=>t!==id)}" title="切换同姿配色">换${face(names.find(t=>t!==id))}</button>`
  })
  active(document,'choice',id)
  $('#rank').textContent=id==='A07'?'首选':id!==k?'同姿配色':'入围'
  $('#current').textContent=id+' '+nameOf(id)
  $('#why').textContent=id===k?text[k][1]:r.critique
  $('#risk').innerHTML='<b>主要风险</b>　'+text[k][2]
  $('#readout').innerHTML=`<strong>本体 ${r.height} px　/　${r.lift?'悬浮 '+r.lift+' px':'落地'}</strong><span>刃长　紫 ${p.violetLength}　白 ${p.ivoryLength} px</span>`
  document.title=`${id} ${r.title}　/　虚空 Lord 选稿`
  display()
  lineup()
  colors()
  identity()
  near()
}
function comparison(id,details='') {
  const r=items[id], s=state.scene
  return `<article class="plate">
    <button data-jump="${id}" class="art" title="在全战场查看 ${id}"><img width="456" height="352" src="${focusPath(id,s)}" alt="${id} ${r.title}，${sceneName(s)}"></button>
    <div class="legend"><button data-jump="${id}">${poseLabel(id)} <span>${face(id)} ↗</span></button><span>${r.screen.w} × ${r.screen.h} px</span></div>
    ${details?`<p>${details}</p>`:''}</article>`
}
function lineup(){
  active(document,'scene',state.scene)
  active(document,'palette',state.palette)
  $('#quartet').innerHTML=picks.map(k=>{
    const id=state.palette==='default'?k:pairOf(k)[Number(state.palette==='white')]
    return comparison(id,text[k][0]+'。'+text[k][2])
  }).join('')
}
function colors(){
  const k=groupOf(state.id)
  $('#color-title').textContent=nameOf(k)+'　/　同姿分色'
  $('#duo').innerHTML=pairOf(k).map(id=>comparison(id)).join('')
  $('#color-detail').textContent=commentary[k]+`　身体与双剑的实色轮廓交并比 ${(versions[k].colors.iou*100).toFixed(2)}%。换色稿有细小边缘漂移。`
}
function identity(){
  const id=state.id
  const seq=[
    ['astra','Astra · 常态','205 px','实机','astra.png'],
    ['lord','Lord · 黑白原装','203 px','实机','lord.png'],
    [id+'-dark',id+' · '+items[id].title,'205 px','模拟',null],
    ['duet','D2 · 旧双剑试拍','211 px','实机','duet.jpg']
  ]
  $('#sequence').innerHTML=seq.map(([k,title,h,kind,path])=>`
    <article class="plate"><a class="art" href="${path?base+'stage/'+path:fieldPath(id,'dark')}" target="_blank" rel="noopener">
      <img src="focus/${k}.png" width="456" height="352" alt="${title}原尺寸"></a>
      <div class="legend"><strong>${title} ↗</strong><span>${kind}　/　${h}</span></div></article>`).join('')
  $('#to-source').href=rawPath(id)
}
function near(){
  const id=state.id,t=versions[id].test
  $('#pair-cards').innerHTML=['center','shift'].map((mode,index)=>{
    const m=t[mode]
    const bits=[m.face?'脸部中心':'',m.violet.grip?'持紫剑的手':'',m.ivory.grip?'持白剑的手':''].filter(Boolean)
    const tips=(m.violet.tip?'紫':'')+(m.ivory.tip?'白':'')
    const note=bits.length?bits.join('、')+'被挡，'+(tips?tips+'剑尖被挡。':'两枚剑尖仍露出。'):'脸、两手、两枚剑尖都露出。'
    return `<article><a href="near/${id}-${mode}.png" target="_blank" rel="noopener"><div class="cut">
      <img width="1280" height="402" src="proof/${id}-cards.png" style="margin-left:${-100*index}%" alt="${id} ${index?'左移':'居中'}遮挡模拟"></div>
      <div class="legend"><strong>${id}　/　${index?'左移':'居中'} ↗</strong><b>遮挡 ${m.wholePercent}%</b></div></a>
      <p>${note}紫刃轴线遮挡 ${m.violet.coveredPercent}%，白刃 ${m.ivory.coveredPercent}%。</p></article>`
  }).join('')
  $('#nearlinks').innerHTML=['clear','center','shift'].map((s,i)=>openLink('near/'+id+'-'+s+'.png',['无牌全景','居中全景','左移全景'][i])).join('')+openLink('proof/'+id+'-cards.png','并排原寸')
}
function keyboard(e) {
  if (cleanKeys(e)) return
  const key=e.key.toLowerCase()
  if (key==='arrowright'||key==='arrowleft') {
    if (e.target===viewport && viewport.scrollWidth>viewport.clientWidth) return
    e.preventDefault()
    choose(picks[(picks.indexOf(groupOf(state.id))+(key==='arrowright'?1:3))%4])
  } else if (key==='c') choose(pairOf(state.id).find(id=>id!==state.id))
  else if (key==='b') modeChange(state.scene==='dark'?'light':'dark')
  else if (key==='t') modeChange(state.transparent?state.scene:'master')
  else if (key==='z'){state[zoomKey()]=state[zoomKey()]==='fit'?'pixel':'fit';display()}
}
init()
