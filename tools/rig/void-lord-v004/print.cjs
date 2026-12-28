'use strict'
// Capture an offline HTML contact sheet. All character pixels come from the approved preview crops.
const {pub,art,tmp,read,dir}=require('./base.cjs')
const {pathToFileURL}=require('node:url')
const {chromium}=require('./base.cjs').dependency('character-check','playwright-core')
const review=read(art('stage/review.json'))
const fit=read(art('stage/fit.json')).report
const labels={
 A07:['悬裁','黑面','离地 23 px，双剑向前张开。'],
 Z06:['留锋','黑面','肩侧收剑，另一手反握抵地。'],
 V04:['双垂','白面','背身转头，双刃左右低垂。'],
 T02:['执矩','黑面','侧立收肩，一竖一横等长。']
}
const style=`
<style>
html,body{margin:0;padding:0;background:#16131b;color:#f5efe9;font-family:"Microsoft YaHei UI",sans-serif}
*{box-sizing:border-box}#board{display:table;width:max-content;padding:24px 28px 19px}
header,footer,.head,.sub{display:flex;align-items:baseline;justify-content:space-between;gap:24px}
header{border-bottom:1px solid #504757;padding-bottom:16px}
h1{margin:0;font:600 30px 'SimSun',serif;letter-spacing:.04em}
i{font:italic 32px Georgia}.spark{font:26px Georgia;color:#dac1ff}header span,footer{font-size:14px;color:#c5bbd4}
.grid{display:grid;gap:20px 15px;margin:18px 0 20px}
.head{font-size:19px;line-height:1.3;margin:0 0 9px;gap:9px}
b{font:bold 19px Consolas,monospace;color:#d5b8ff}
em{font:13px "Microsoft YaHei UI";color:#bfb7cc;padding-left:8px}
.head span:last-child,.sub span:last-child{font:13px Consolas,"Microsoft YaHei",sans-serif;color:#bcb0ce}
mark{background:#dbc1ff;color:#2d174a;font:bold 12px "Microsoft YaHei";padding:2px 6px;margin-left:9px}
.cut{position:relative;overflow:hidden;height:342px;width:420px}
.cut img{display:block;max-width:none;position:absolute;width:456px;height:352px;top:-10px;left:-18px}
.cut.narrow{width:368px}.narrow img{left:-44px}
.sub{font-size:14px;margin-top:9px}
footer{border-top:1px solid #504757;padding-top:15px;font-size:13px}
</style>`
function tile(id,modes) {
 const [name,face,note]=labels[id],f=fit[id].screen,p=review.additional[id].p
 return `<article><div class="head"><span><b>${id}</b>　${name}<em>${face}</em>${id==='A07'?'<mark>首选</mark>':''}</span>
 <span>紫 ${p.violetLength}　白 ${p.ivoryLength} px</span></div>`+
 modes.map(mode=>`<div class="cut"><img src="focus/${id}-${mode}.png"></div>`).join('')+
 `<div class="sub"><span>${note}</span><span>含剑 ${f.w} × ${f.h} px</span></div></article>`
}
async function main() {
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--font-render-hinting=none']})
 try {
  const p=await b.newPage({offline:true,viewport:{width:1440,height:1024},deviceScaleFactor:1})
  await p.goto(pathToFileURL(pub('index.html')).href)
  await p.evaluate(()=>document.getElementById('mapimage').decode())
  await p.addStyleTag({content:'#layers{margin:0;background:#15121a;border:none;padding:28px 34px;width:1280px} #layers a,#marks{display:none} #layers .sub{max-width:none}'})
  await p.locator('#layers').screenshot({path:pub('proof/layers.png')})
  await p.setViewportSize({width:1920,height:1300})
  const layout=async(file,title,aside,columns,body,caption,end)=>{
   const markup=style+`<div id="board"><header><h1><span class="spark">✦</span>　虚空 <i>Lord</i>　/　${title}</h1><span>${aside}</span></header>
   <div class="grid" style="grid-template-columns:repeat(${columns},auto)">${body}</div>
   <footer><span>${caption}</span><span>${end}</span></footer></div>`
   await p.setContent('<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><body>'+markup+'</body></html>')
   await p.evaluate(()=>Promise.all(Array.from(document.images,im=>im.decode())))
   await p.locator('#board').screenshot({path:dir(pub(file))})
   console.log(file,await p.locator('#board').boundingBox())
  }
  const ids=review.headings
  await layout('overview.png','双剑待机选稿','04　/　战场局部　·　本体高 205 px',2,
    ids.map((id,i)=>tile(id,[i<2?'dark':'light'])).join(''),
    '1280 × 720 原寸裁片　·　上排暗林，下排明沙　·　静态合成',
    '刃长从四芒护手中心量至剑尖')
  await layout('proof/both.png','四姿明暗对照','同一脚点基线　/　角尖到靴底 205 px　/　上排暗林，下排明沙',4,
    ids.map(id=>tile(id,['dark','light'])).join(''),
    '战场模拟　·　暗林取自实机空位，明沙由游戏房间图层与实机界面合成。两排取自 1280 × 720 画面的相同区域。',
    '刃长从四芒护手中心量至剑尖　/　v004')
  const strip=[['astra','Astra','礼装常态','实机 205 px'],['lord','Lord','黑白原装','实机 203 px'],['A07-dark','A07','悬裁 · 黑面','合成 205 px'],['duet','D2','旧双剑试拍','实机 211 px']]
  await layout('proof/line.png','同一位白龙','1280 × 720　/　原尺寸裁片',4,
   strip.map(([path,k,note,measure])=>`<article><div class="head"><span><b>${k}</b>　${note}</span><span>${measure}</span></div><div class="cut narrow"><img src="focus/${path}.png"></div></article>`).join(''),
   '三张为实机截帧。A07 为新候选，地影独立，靴尖离地 23 px，两把长剑计入总高度后为 262 px。','GPT 储君　/　v004')
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
