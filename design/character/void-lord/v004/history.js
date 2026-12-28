'use strict'
const dialog=$('#inspect')
const all=Object.keys(items)
let scene='dark', display='scale'
const chapterID=i=>'group-'+i
const idhash=()=>location.hash.slice(1).toUpperCase()
const position=id=>all.indexOf(id)
function init() {
  $('#lanes').innerHTML=chapters.map(([k],i)=>`<a href="#${chapterID(i)}"><b>0${i+1}</b> ${k}</a>`).join('')
  $('#groups').innerHTML=chapters.map(([,title,desc,ids],i)=>`
    <section class="group" id="${chapterID(i)}">
      <div class="eyebrow">0${i+1}　/　${String(ids.length).padStart(2,'0')} DRAWINGS</div>
      <h2>${title}</h2><p class="sub">${desc}</p>
      <div class="collection">${ids.map(thumbnail).join('')}</div>
    </section>`).join('')
  $('#source-links').innerHTML=['style','lord','idle','sword','astra','D2'].map(k=>openLink(pathRef(k),references[k][0])).join('')+
    openLink(base+'stage/fit.json','配准')+openLink(base+'stage/review.json','入围复核')
  const probes=['X07','Z07','A07']
  const reasons=['指节几乎搭在尾脊上。','空隙过大，尾根沉进了裙摆。','收回半程，保住腰后的连接。']
  $('#group-3').insertAdjacentHTML('beforeend',`<aside class="probe">
    <h3>右手下面，留几像素才够</h3>
    <p class="sub">暗林局部放大 4 倍，保留像素边缘。沿手心正下方的 x = 281 竖线，从指节下缘量到尾脊。三张图使用同一窗口。</p>
    <div>${probes.map((id,i)=>`<button data-study="${id}"><div class="zoomcut"><img width="456" height="352" src="${focusPath(id,'dark')}" alt="${id} 手下空隙"></div>
      <b>${id}　·　${review.gap.rows[id].center} px</b><span>${reasons[i]}</span></button>`).join('')}</div>
  </aside>`)
  const opt=chapters.map(([title,,,ids])=>`<optgroup label="${title}">${ids.map(id=>`<option value="${id}">${id} · ${items[id].title}</option>`).join('')}</optgroup>`).join('')
  for (const box of [$('#before'),$('#after')]) {
    box.innerHTML=opt
    box.onchange=()=>inspect($('#after').value,$('#before').value,false)
  }
  $('#swap').onclick=()=>inspect($('#before').value,$('#after').value,false)
  $('#prev').onclick=()=>step(-1)
  $('#next').onclick=()=>step(1)
  $('#close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  dialog.onclose=()=>{
    if(dialog.open)return
    history.replaceState(null,'',location.href.split('#')[0])
    $('#sides').replaceChildren()
  }
  tab(document,'study',id=>inspect(id))
  tab(document,'pair',arg=>{
    const [a,b]=arg.split(' ')
    display='scale'
    inspect(b,a)
  })
  tab(document,'compare',id=>inspect($('#after').value,id,false))
  tab(document,'world',changeScene)
  tab(document,'display',val=>{display=val;comparison()})
  $('#search').oninput=filter
  $('#lanes').onclick=()=>{$('#search').value='';filter()}
  document.addEventListener('keydown',e=>{
    if (cleanKeys(e)) return
    if (e.key.toLowerCase()==='b') changeScene(scene==='dark'?'light':'dark')
    if (!dialog.open) return
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  })
  changeScene('dark')
  filter()
  function deepLink(){
    if (!items[idhash()]) return
    $('#tile-'+idhash()).scrollIntoView({block:'center'})
    inspect(idhash())
  }
  window.addEventListener('hashchange',deepLink)
  deepLink()
}
function thumbnail(id) {
  const d=items[id]
  return `<article id="tile-${id}" data-item="${id}" class="plate ${versions[id]?'selected':''}">
    <button class="art" data-study="${id}" aria-label="查看 ${id} 修正对照"><img width="456" height="352" data-sample="${id}" alt="${id} ${d.title}"></button>
    <div class="legend"><button data-study="${id}"><b>${id}</b>　${d.title}</button><span>${d.state}</span></div>
    <p>${d.critique}</p>
    <div class="links">
      <button data-study="${id}">对照与提示词 →</button>
      ${openLink(rawPath(id),'高清原图')}
      ${versions[id]?`<a href="index.html#${id}">回到选稿 ↗</a>`:''}
    </div>
  </article>`
}
function filter(){
  const q=$('#search').value.trim().toUpperCase().split(/\s+/)
  let shown=0
  for(const card of $$('[data-item]')){
    const id=card.dataset.item, it=items[id]
    const match=[id,it.title,it.critique,it.state,chapters[it.n][0]].join(' ').toUpperCase()
    card.hidden=!q.every(w=>match.includes(w))
    if(!card.hidden)shown++
  }
  $$('.group').forEach(group=>group.hidden=!$('[data-item]:not([hidden])',group))
  $('#count').textContent=shown?shown+' / '+all.length+' 张　·　模拟合成':'没有匹配项，请更换关键词'
}
function changeScene(value){
  scene=value
  active(document,'world',scene)
  $$('[data-sample]').forEach(img=>{
    const id=img.dataset.sample
    src(img,focusPath(id,scene),id+' '+items[id].title+' '+sceneName(scene))
  })
  if(dialog.open)comparison()
}
function step(direction) {
  inspect(all[(position($('#after').value)+direction+all.length)%all.length])
}
function inspect(id,before,reset=true) {
  if(!items[id]) return
  const it=items[id]
  $('#before').value=before||it.refs.find(k=>items[k])||'S02'
  $('#after').value=id
  $('#title').textContent=id+'　'+it.title
  $('#source-head').textContent=id+' 的生成记录'
  $('#files').innerHTML=openLink(rawPath(id),'高清原图')+
    openLink(base+'prompts/'+id+'.json','原始请求')+
    (versions[id]?openLink(masterPath(id),'透明母稿')+`<a href="index.html#${id}">进入选稿 ↗</a>`:'')
  const inputs=it.refs.map(k=>items[k]?`<button data-compare="${k}" title="用作左侧对照">${k} · ${items[k].title}</button>`:openLink(pathRef(k),references[k][0]))
  $('#lineage').innerHTML=`<span>输入顺序</span> ${inputs.join(' ＋ ')}　→　<b>${id}</b><span>原图 ${it.source.join(' × ')} px</span>`
  $('#prompt').textContent=it.prompt
  if (reset) $('#words').open=false
  comparison()
  history.replaceState(null,'','#'+id)
  if(!dialog.open)dialog.showModal()
  if(reset)$('#tray').scrollTop=0
}
function comparison() {
  active(dialog,'display',display)
  const a=$('#before').value,b=$('#after').value
  $('#sides').dataset.view=display
  $('#sides').innerHTML=[a,b].map(id=>{
    const it=items[id], image=display==='source'?rawPath(id):display==='full'?fieldPath(id,scene):focusPath(id,scene)
    const small=display==='scale'
    const desc=display==='source'?'透明 · 点击原寸':sceneName(scene)+' · '+(small?'战场局部':'1280 × 720')
    return `<article class="plate">
      <a href="${small?fieldPath(id,scene):image}" target="_blank" rel="noopener" class="art"><img src="${image}" alt="${id} ${desc}"></a>
      <div class="legend"><strong>${id}　${it.title}</strong><span>${desc} ↗</span></div>
      <p>${it.critique}</p><div class="spec">本体 ${it.height} px　/　离地 ${it.lift} px　/　含剑 ${it.screen.w} × ${it.screen.h} px</div>
    </article>`
  }).join('')
}
init()
