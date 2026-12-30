'use strict'
const inputs=window.lordInputs,art={},anchor=385.5
const PI=Math.PI,TAU=PI*2,clamp=v=>Math.min(1,Math.max(0,v))
function surface(w,h,s=1){
 const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s)
 const g=c.getContext('2d');g.scale(s,s);g.imageSmoothingQuality='high';return g
}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
