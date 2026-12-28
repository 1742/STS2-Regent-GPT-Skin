'use strict'
// Compose a pair of background plates from our real Regent screenshot and local scene art.
// All shapes below are extraction mattes for the existing screen or separate floor shadows.
const {here,art,ctx,Path2D,load,loadImage,pixels,save,crop,tmp,sha,json}=require('./base.cjs')
const cap=n=>art('stage',n+'.png')
const files={}
async function source(f){files[f]=sha(here(f));return await loadImage(here(f))}
function overlay(img){
 const c=ctx(),p=ctx()
 p.drawImage(img,0,0)
 const data=p.getImageData(0,0,1280,720),v=data.data
 for(let y=0;y<720;y++)for(let x=0;x<1280;x++){
  const i=(y*1280+x)*4,r=v[i],g=v[i+1],b=v[i+2]
  const inside=y<59||x<58&&y<100||x<171&&y>=529||x>1050&&y>=536||x>300&&x<981&&y>=562||
    x>=742&&x<894&&y>=308&&y<505||x>948&&x<1105&&y>326&&y<501||x>239&&x<400&&y>=494&&y<516
  const enemy=x>755&&x<1090&&y>349&&y<470
  const visible=y<=48||y<55&&g>=36&&b>36||y>=50&&(r>64||b>57||g>83||b>g*.90&&b>22||y>=530&&b>=g&&b>=r*.76||enemy&&(r>g*1.34&&r>38||r>57&&g>66&&r>g*.60))
  let keep=inside&&visible
  // Follow just the dark stroke of each numeral, including the interior of the 5.
  if(x>=793&&x<814&&y>=336&&y<354||x>=986&&x<999&&y>=354&&y<373){
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const j=i+4*(dy*1280+dx)
    if(v[j]>115&&v[j+1]>105&&v[j+2]>78)keep=true
   }
  }
  v[i+3]=keep?255:0
 }
 c.putImageData(data,0,0)
 // Retain dark interior pixels of the photographed cards, bugs and buttons.
 const restore=path=>{
  c.save();c.clip(new Path2D(path));c.drawImage(img,0,0);c.restore()
 }
 ;[
  'M313 633L432 610L443 593L556 582L575 574H696L712 580L831 592L843 607L954 627L945 720H331Z',
  'M775 416L784 418L786 426L780 437L771 433L766 425Z',
  'M984 432L994 432L1000 437L998 448L988 454L978 445Z',
  'M1074 593L1088 569H1195L1210 593L1196 619H1087Z',
  'M246 503L250 498H296L300 494H341L344 498H389L394 503L389 509H343L340 513H299L296 509H251Z',
  'M745 467L750 463H793L799 459H834L839 463H884L888 468L884 473H838L834 477H798L794 473H750Z',
  'M955 485L960 481H1003L1008 476H1045L1050 481H1093L1097 485L1093 490H1048L1045 494H1007L1004 490H959Z',
  'M79 578L98 554L128 560L139 591L111 609L99 613L79 631L61 614Z'
 ].forEach(restore)
 return c.canvas
}
function softShadow(g,x,y,rx,ry){
 g.save();g.translate(x,y);g.scale(rx,ry)
 const color=g.createRadialGradient(0,0,0,0,0,1)
 color.addColorStop(0,'rgba(14,8,26,.46)');color.addColorStop(.64,'rgba(14,8,26,.32)');color.addColorStop(1,'rgba(14,8,26,0)')
 g.fillStyle=color;g.fillRect(-1,-1,2,2);g.restore()
}
async function main(){
 const actual=await load(cap('lord')),open=await load(art('stage/empty.jpg'))
 // Empty player position in a matching encounter. Feather JPEG differences at the boundary.
 const patch=actual.getImageData(207,252,205,242),other=open.getImageData(207,252,205,242)
 for(let y=0;y<242;y++)for(let x=0;x<205;x++){
   const amount=Math.min(1,x/30,(204-x)/30,y/30,(241-y)/5)
   const i=(y*205+x)*4
   for(let j=i;j<i+3;j++)patch.data[j]+=(other.data[j]-patch.data[j])*amount
 }
 actual.putImageData(patch,207,252)
 save(cap('dark'),actual.canvas)
 const mask=overlay(actual.canvas); save(cap('interface'),mask)
 const light=ctx()
 const room='references/game-assets/images/rooms/hive/'
 light.save();light.imageSmoothingEnabled=true;light.imageSmoothingQuality='high'
 light.translate((960+23)*2/3,360);light.scale(.6,.6)
 const mainLayer=async(s,w=2881.54,h=1350.72)=>{
  const pic=await source(room+'hive_'+s+'.png')
  light.drawImage(pic,-w/2,-h/2,w,h)
 }
 for(const id of ['00','01_a','02_a'])await mainLayer(id)
 const sand=async(n,x,y,scale=1)=>{
  const pic=await source(room+'the_insatiable/'+n+'.png')
  const w=pic.width*scale,h=pic.height*scale
  light.drawImage(pic,x-w/2,y-h/2,w,h)
 }
 const floor='battlebg_hive_the_insatiable_floor'
 await sand(floor,-20,170.75)
 light.globalAlpha=.466667;await sand(floor,-19,172.75);light.globalAlpha=1
 for(const [i,x,y] of [[1,-1047,-111],[2,-789,-19],[3,-201,10],[4,101,-10]])await sand('stump'+i,x,y,.5)
 await mainLayer('04_a',4239.36,1350.72)
 light.restore()
 softShadow(light,820,442,68,11);softShadow(light,1026,453,63,11)
 light.drawImage(mask,0,0)
 save(cap('light'),light.canvas)
 const shadow=ctx();softShadow(shadow,320,489,50,5.5)
 save(cap('shadow'),crop(shadow.canvas,268,482,104,14))
 json(art('stage/scene-assets.json'),files)
 for(const [key,x,y] of [['center',551,172],['shift',316,126]]){
   const g=await load(cap('card-'+key))
   const c=ctx(177,242)
   c.beginPath();c.roundRect(1,1,175,240,21);c.clip()
   c.drawImage(g.canvas,-x,-y)
   save(cap('occluder-'+key),c.canvas)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
