// 君临 reign/v001 关键帧分镜板：五张 ImageGen 关键帧裁成 16:9，与引擎镜头说明一起排成 board.jpg
// node tools/vfx/execution-reign-board.mjs
import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas:C,loadImage,GlobalFonts}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','YaHei')
const dir='assets/vfx/execution/reign/v001',cw=768,ch=432,pad=40
const cells=[
 ['1 远','0.6 秒','引擎：战场碎开露出日蚀圣所（沿用已认可的起手）',null],
 ['2 脚','0.5 秒','鞋跟落水，星光涟漪','k2-feet'],
 ['3 掌心','0.8 秒','不看敌人，垂眼合拢星象仪','k3-palm'],
 ['4 眼','0.4 秒','抬眼，瞳孔星芒，唯一一次正视敌人','k4-eye'],
 ['5 龙','0.9 秒','随手下挥，身后白龙睁眼，日蚀拉成坠星','k5-dragon'],
 ['6 命中','约 1.3 秒','引擎：敌人平涂黑影，陨星直落，白帧、反色、震动',null],
 ['7 定格','循环','已转身，掌心星重新亮起，天上留一道痕','k7-hold'],
]
const cols=2,rows=Math.ceil(cells.length/cols),c=C(cols*cw,rows*(ch+pad)),g=c.getContext('2d')
g.fillStyle='#0c0d1f';g.fillRect(0,0,c.width,c.height)
for(let k=0;k<cells.length;k++){const [n,t,d,f]=cells[k],x=(k%cols)*cw,y=Math.floor(k/cols)*(ch+pad)
 if(f){const im=await loadImage(dir+'/keys/'+f+'.png');g.drawImage(im,0,80,1536,864,x,y,cw,ch)}
 else{g.fillStyle='#1b1d3a';g.fillRect(x+6,y+6,cw-12,ch-12);g.fillStyle='#8a86b8';g.font='26px YaHei';g.textAlign='center';g.fillText('引擎绘制',x+cw/2,y+ch/2);g.textAlign='left'}
 g.fillStyle='#e9d9b0';g.font='bold 20px YaHei';g.fillText(n+'  '+t,x+12,y+ch+27)
 g.fillStyle='#c9c4e6';g.font='17px YaHei';g.fillText(d,x+190,y+ch+27)}
fs.writeFileSync(dir+'/board.jpg',c.toBuffer('image/jpeg',90))
