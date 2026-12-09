// Annotation only. No artwork is cut or modified.
const fs=require('fs'),{createCanvas,loadImage,GlobalFonts}=require('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('C:/Windows/Fonts/msyh.ttc','Ya');
async function main(){
 const g=createCanvas(1600,900).getContext('2d');
 g.imageSmoothingQuality='high';
 g.drawImage(await loadImage(__dirname+'/background/v009/A-source.png'),0,0,1600,900);
 const fade=g.createLinearGradient(0,0,875,0);fade.addColorStop(0,'#0a1021fa');fade.addColorStop(.68,'#0a1021e9');fade.addColorStop(1,'#0a102100');
 g.fillStyle=fade;g.fillRect(0,0,875,900);
 function label(t,x,y,size,color){g.font=size+'px Ya';g.fillStyle=color;g.fillText(t,x,y)}
 function pin(i,x,y){g.beginPath();g.arc(x,y,19,0,Math.PI*2);g.fillStyle='#10182b';g.fill();g.strokeStyle='#ffda8d';g.lineWidth=2;g.stroke();g.textAlign='center';label(String(i),x,y+7,21,'#ffda8d');g.textAlign='left'}
 label('日蚀圣所    /    v009 A',62,75,24,'#ffda8d');
 label('选人立绘拆件建议',60,147,48,'#fff7ec');
 label('七组按遮挡关系划分，每组可以绑定多根骨骼。',62,199,23,'#c1cbe3');
 const lines=[
 ['头、上身和合手','整片呼吸，锁住掌心接触点',724,172],
 ['左侧发束','藏住发根，发梢慢摆',607,190],
 ['右侧长发','用骨链带动大卷，末端稍迟',877,208],
 ['后裙与星图内衬','补齐双腿后方，星纹随布面走',647,382],
 ['前裙','腰部固定，浅色折边轻摆',766,301],
 ['双腿与靴子','保留膝盖交叠，双脚一起浮动',692,348],
 ['龙尾','尾根藏在裙后，尾尖延迟回摆',819,475]];
 lines.forEach(([title,desc,x,y],i)=>{const y0=268+i*72;pin(i+1,82,y0);label(title,122,y0+8,24,'#fff7ec');label(desc,356,y0+8,22,'#d1d8e7');pin(i+1,x*1.6,y*1.6)});
 label('空景单独铺底。日蚀边光、水面光环、倒影与星尘独立控制。',62,827,22,'#ffda8d');
 fs.writeFileSync(__dirname+'/layer-plan.png',g.canvas.toBuffer('image/png'));
}
main().catch(e=>{console.error(e);process.exitCode=1});
