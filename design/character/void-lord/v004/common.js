'use strict'
const {items, review, base, chapters, references} = window.LORD
const picks = review.headings
const versions = review.additional
const $ = (selector, root=document)=>root.querySelector(selector)
const $$ = (selector, root=document)=>Array.from(root.querySelectorAll(selector))
const sceneName = s=>s==='light'?'明沙':'暗林'
const focusPath = (id,s)=>`focus/${id}-${s}.png`
const fieldPath = (id,s)=>`field/${id}-${s}.png`
const rawPath = id=>base+'source/'+id+'.png'
const masterPath = id=>base+'master/'+id+'.png'
const pathRef = name=>'../../../../'+references[name][1]
const openLink = (url,text,extra='')=>`<a href="${url}" target="_blank" rel="noopener" ${extra}>${text} ↗</a>`
const face = id=>items[id].title.split(' · ')[1]
const nameOf = id=>items[id].title.split(' · ')[0]
const groupOf = id=>picks.find(k=>k===id || versions[k].colors.alt===id)
const pairOf = id=>{
  const k=groupOf(id)
  return [k,versions[k].colors.alt].sort((a,b)=>Number(face(a)==='白面')-Number(face(b)==='白面'))
}
const px = n=>n/(window.devicePixelRatio||1)
function density() {
  document.documentElement.style.setProperty('--pixel',px(1)+'px')
  document.documentElement.style.setProperty('--view',px(1280)+'px')
}
density()
window.addEventListener('resize',density)
function active(root,key,arg) {
  $$(`[data-${key}]`,root).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[key]===arg)))
}
function tab(root,key,fn) {
  root.addEventListener('click',event=>{
    const el=event.target.closest(`[data-${key}]`)
    if (el && root.contains(el)) fn(el.dataset[key],el,event)
  })
}
function drag(surface) {
  let start=null
  surface.addEventListener('pointerdown',e=>{
    if (e.pointerType!=='mouse' || e.button || surface.scrollWidth<=surface.clientWidth && surface.scrollHeight<=surface.clientHeight) return
    start=[e.clientX,e.clientY,surface.scrollLeft,surface.scrollTop]
    surface.setPointerCapture(e.pointerId)
    surface.classList.add('holding')
    e.preventDefault()
  })
  surface.addEventListener('pointermove',e=>{
    if (!start) return
    surface.scrollTo(start[2]+start[0]-e.clientX,start[3]+start[1]-e.clientY)
  })
  surface.addEventListener('lostpointercapture',()=>{start=null;surface.classList.remove('holding')})
}
function src(el,file,description) {
  if (el.getAttribute('src')!==file) el.src=file
  el.alt=description
}
function cleanKeys(event) {
  return event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,textarea,select,[contenteditable]')
}
