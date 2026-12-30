'use strict'
// The drawn D artwork contains three distinct inks. Separate cyan, fuchsia and
// violet from the neutral printing before tinting. Never tint the battlefield.
const inks=[
 ['青红原版','#28faff','#ff128e','#8730e9'],
 ['电紫荧绿','#9b36ff','#acff00','#8420f4'],
 ['明黄钴蓝','#ffeb00','#2350ff','#1945ef'],
 ['猩红冷白','#ffffff','#ff1229','#eb031d'],
 ['紫罗兰金','#ad53ff','#ffcc52','#7e34dc'],
 ['光谱色散','#00f4ff','#ff284b','#ffc800'],
 ['纯黑纯白','#ffffff','#000000','#000000'],
 ['多段变色','#ff235e','#a3ff00','#8543ff']
]
const chips=inks.map(a=>a.slice(1).map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16))))
const rainbow=Array.from({length:360},(_,h)=>[0,240,120].map(k=>Math.round(255*clamp(Math.abs((h+k)%360-180)/60-1))))
