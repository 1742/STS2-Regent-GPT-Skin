// Local mockups only. Never package game artwork from the comparison sheets.
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
const {createCanvas,loadImage,GlobalFonts}=require(root+'/.godot/rig-analysis/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
const dir=__dirname+'/',p='portrait/v002/',b='background/v001/',game=root+'/references/game-assets/images/';
const read=n=>loadImage(dir+n+'.png'),icon=n=>loadImage(game+'packed/character_select/char_select_'+n+'.png');
function ctx(w,h){let g=createCanvas(w,h).getContext('2d');g.imageSmoothingQuality='high';return g}
function save(g,n){fs.writeFileSync(dir+n+'.png',g.canvas.toBuffer('image/png'))}
async function main(){
 const row=await Promise.all('ironclad silent regent necrobinder defect fool random'.split(' ').map(icon));
 if(process.argv.includes('--cel')){
   row[2]=await read(p+'copper');
   return cel(row);
 }
 if(process.argv.includes('--layered')){
   row[2]=await read(p+'copper');
   return layered(row);
 }
 if(process.argv.includes('--folded')||process.argv.includes('--raised')){
   row[2]=await read(p+'copper');
   return folded(row,process.argv.includes('--raised'));
 }
 if(process.argv.includes('--shawl')){
   row[2]=await read(p+'copper');
   return shawl(row);
 }
 if(process.argv.includes('--sanctuary')){
   row[2]=await read(p+'copper');
   return sanctuary(row);
 }
 if(process.argv.includes('--wings')){
   row[2]=await read(p+'copper');
   return wings(row);
 }
 const a=await read('portrait/v001/A-source'),paint=await read(p+'palette'),g=ctx(a.width,a.height);
 // Use only the new background colour. Keep the approved face and costume pixel for pixel.
 g.drawImage(paint,0,0);const rgb=g.getImageData(20,20,1,1).data;
 g.drawImage(a,0,0);const im=g.getImageData(0,0,a.width,a.height),d=im.data;
 for(let i=0;i<d.length;i+=4){
   const k=Math.max(0,Math.min(1,(Math.min(d[i+1],d[i+2])-d[i]-4)/74));
   if(k)for(let j=0;j<3;j++)d[i+j]=d[i+j]*(1-k)+rgb[j]*k;
 }
 g.putImageData(im,0,0);save(g,p+'copper-source');
 const h=ctx(132,196);h.drawImage(g.canvas,0,0,132,196);h.strokeStyle='#ffffff40';h.lineWidth=2;h.strokeRect(1,1,130,194);save(h,p+'copper');
 const sheet=ctx(1120,448);sheet.fillStyle='#161922';sheet.fillRect(0,0,1120,448);
 for(let i=0;i<7;i++)sheet.drawImage(row[i],32+i*154,16,132,196);
 row[2]=h.canvas;
 row.forEach((a,i)=>sheet.drawImage(a,32+i*154,236,132,196));save(sheet,p+'compare');
 if(fs.existsSync(dir+b+'source.png'))await render(row,b);
 const v='background/v002/',titles=['A   加冕台','B   俯瞰王城','C   阵前展臂','D   日蚀圣所'];
 const board=ctx(1944,1192),art=ctx(1944,1192);
 for(const c of [board,art]){c.fillStyle='#14141c';c.fillRect(0,0,1944,1192);c.font='26px Ya';c.fillStyle='#f5e7cb'}
 for(let i=0;i<4;i++){
   const prefix=v+'ABCD'[i]+'-';
   if(!fs.existsSync(dir+prefix+'source.png'))return;
   const {bg,s}=await render(row,prefix),x=8+972*(i%2),y=596*Math.floor(i/2);
   for(const c of [board,art])c.fillText(titles[i],x+8,y+36);
   board.drawImage(s.canvas,x,y+48,956,538);
   const k=Math.max(956/bg.width,538/bg.height);
   art.drawImage(bg,(bg.width-956/k)/2,(bg.height-538/k)/2,956/k,538/k,x,y+48,956,538);
 }
 save(board,v+'compare');save(art,v+'art');
 if(fs.existsSync(dir+'background/v003/C-source.png'))await wings(row);
 if(fs.existsSync(dir+'background/v004/source.png'))await sanctuary(row);
 if(fs.existsSync(dir+'background/v005/source.png'))await shawl(row);
 if(fs.existsSync(dir+'background/v006/source.png'))await folded(row);
 if(fs.existsSync(dir+'background/v007/source.png'))await folded(row,true);
 if(fs.existsSync(dir+'background/v008/source.png'))await layered(row);
 if(fs.existsSync(dir+'background/v009/B-source.png'))await cel(row);
}
async function cel(row){
 const v='background/v009/',sheet=ctx(1280,2340);
 sheet.fillStyle='#14141c';sheet.fillRect(0,0,1280,2340);
 sheet.font='26px Ya';sheet.fillStyle='#f5e7cb';sheet.imageSmoothingQuality='high';
 for(const [i,title] of ['v005   已选原稿','A   人物平涂','B   全景平涂'].entries()){
   const prefix=i?v+' AB'[i]+'-':'background/v005/';
   if(i)await render(row,prefix);
   sheet.fillText(title,20,i*780+39);
   sheet.drawImage(await read(prefix+'preview'),0,i*780+60);
 }
 save(sheet,v+'compare');
}
async function layered(row){
 const v='background/v008/',sheet=ctx(1920,1200);
 const {s}=await render(row,v);
 const other=await render(row,v+'B-');
 sheet.fillStyle='#14141c';sheet.fillRect(0,0,1920,1200);
 sheet.font='26px Ya';sheet.fillStyle='#f5e7cb';sheet.imageSmoothingQuality='high';
 sheet.fillText('v007   原稿',18,39);sheet.fillText('v008   日蚀圣所空景',978,39);
 sheet.fillText('A   舒展',18,639);sheet.fillText('B   收翼',978,639);
 sheet.drawImage(await read('background/v007/mock'),0,60,960,540);
 sheet.drawImage(await read(v+'background'),960,60,960,540);
 sheet.drawImage(s.canvas,0,660,960,540);
 sheet.drawImage(other.s.canvas,960,660,960,540);
 save(sheet,v+'compare');
}
async function folded(row,raised=false){
 const v=raised?'background/v007/':'background/v006/',sheet=ctx(1920,600);
 const {s}=await render(row,v);
 sheet.fillStyle='#14141c';sheet.fillRect(0,0,1920,600);
 sheet.font='26px Ya';sheet.fillStyle='#f5e7cb';sheet.imageSmoothingQuality='high';
 sheet.fillText(raised?'v006   收翼':'v005   短披肩',18,39);
 sheet.fillText(raised?'v007   龙翼上提':'v006   收翼',978,39);
 sheet.drawImage(await read(raised?'background/v006/mock':'background/v005/mock'),0,60,960,540);
 sheet.drawImage(s.canvas,960,60,960,540);
 save(sheet,v+'compare');
}
async function shawl(row){
 const v='background/v005/',sheet=ctx(1120,604);
 sheet.fillStyle='#14141c';sheet.fillRect(0,0,1120,604);
 sheet.font='24px Ya';sheet.fillStyle='#f5e7cb';sheet.imageSmoothingQuality='high';
 for(const [i,label] of ['v004   原稿','v005   外搭披肩'].entries()){
   sheet.fillText(label,20+560*i,37);
   sheet.drawImage(await read('background/v00'+(4+i)+'/source'),1100,118,236,236,10+560*i,54,540,540);
 }
 save(sheet,v+'compare');await render(row,v);
}
async function sanctuary(row){
 const v='background/v004/',old='background/v002/D-';
 const {s}=await render(row,v),sheet=ctx(1920,600);
 sheet.fillStyle='#14141c';sheet.fillRect(0,0,1920,600);
 sheet.font='26px Ya';sheet.fillStyle='#f5e7cb';
 sheet.fillText('原稿   v002 D',18,39);sheet.fillText('短披肩   v004',978,39);
 sheet.drawImage(await read(old+'mock'),0,60,960,540);
 sheet.drawImage(s.canvas,960,60,960,540);
 save(sheet,v+'compare');
}
async function wings(row){
 const v='background/v003/',board=ctx(1944,1192),art=ctx(1944,1192);
 for(const c of [board,art]){c.fillStyle='#14141c';c.fillRect(0,0,1944,1192);c.font='26px Ya';c.fillStyle='#f5e7cb'}
 const titles=['原稿   日蚀圣所 D','A   龙王沉眠','B   群星君临','C   日蚀化龙'];
 for(let i=0;i<4;i++){
   const prefix=i?v+'ABC'[i-1]+'-':'background/v002/D-';
   const bg=await read(prefix+'source'),mock=i?(await render(row,prefix)).s.canvas:await read(prefix+'mock');
   const x=8+972*(i%2),y=596*Math.floor(i/2);
   for(const c of [board,art])c.fillText(titles[i],x+8,y+36);
   board.drawImage(mock,x,y+48,956,538);
   const k=Math.max(956/bg.width,538/bg.height);
   art.drawImage(bg,(bg.width-956/k)/2,(bg.height-538/k)/2,956/k,538/k,x,y+48,956,538);
 }
 save(board,v+'compare');save(art,v+'art');
}
async function render(row,b){
 const bg=await read(b+'source'),s=ctx(1920,1080),scale=Math.max(1920/bg.width,1080/bg.height);
 s.drawImage(bg,(1920-bg.width*scale)/2,(1080-bg.height*scale)/2,bg.width*scale,bg.height*scale);
 const fade=s.createLinearGradient(0,0,940,0);fade.addColorStop(0,'#0a0815bb');fade.addColorStop(.75,'#0a081599');fade.addColorStop(1,'#0a081500');
 if(!b.includes('/v001/')){
   // Keep the skyline visible above the text and the blade visible below it.
   const panel=ctx(940,1080);panel.fillStyle=fade;panel.fillRect(0,0,940,1080);
   const band=panel.createLinearGradient(0,150,0,875);
   for(const [t,c] of [[0,'transparent'],[.28,'black'],[.81,'black'],[1,'transparent']])band.addColorStop(t,c);
   panel.globalCompositeOperation='destination-in';panel.fillStyle=band;panel.fillRect(0,0,940,1080);s.drawImage(panel.canvas,0,0);
 }else{s.fillStyle=fade;s.fillRect(0,0,940,1080)}
 function label(t,x,y,z,c='#fff2d7'){s.font='bold '+z+'px Ya';s.fillStyle=c;s.shadowColor='#080710';s.shadowBlur=6;s.fillText(t,x,y);s.shadowBlur=0}
 label('储君',298,397,66);label('生命  75 / 75',300,456,28,'#f98582');label('金币  99',520,456,28,'#ffd879');
 label('群星王座的继承人。',300,519,26);label('拥有宇宙的力量，但总是让他的仆从们',300,559,26);label('去做各种事情。',300,599,26);
 s.drawImage(await loadImage(game+'relics/divine_right.png'),286,645,92,92);
 label('天赋君权',392,679,29,'#ffda86');label('在每场战斗开始时，获得',392,724,24);label('3 星辉',686,724,26,'#ffdb77');
 const shade=s.createLinearGradient(0,760,0,1080);shade.addColorStop(0,'#09081700');shade.addColorStop(1,'#090817ef');s.fillStyle=shade;s.fillRect(0,760,1920,320);
 row.forEach((a,i)=>{let x=568+i*116;if(i===2){s.fillStyle='#efb532';s.fillRect(x-5,878,98,140)}
 s.filter=i===2?'brightness(110%)':'saturate(20%) brightness(45%)';s.drawImage(a,x,883,88,130);s.filter='none'});
 label('‹  返回',65,993,32);label('开始游戏  ›',1640,978,38,'#ffdf92');
 save(s,b+'mock');const small=ctx(1280,720);small.drawImage(s.canvas,0,0,1280,720);save(small,b+'preview');
 return {bg,s};
}
main().catch(e=>{console.error(e);process.exitCode=1});
