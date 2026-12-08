import fs from 'node:fs'
import {createRequire} from 'node:module'
const {createCanvas,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const dir='assets/character/hands/v001'
fs.mkdirSync(dir,{recursive:true})
const sheet=createCanvas(848,600),s=sheet.getContext('2d')
s.fillStyle='#858099';s.fillRect(0,0,848,600)
for(const [i,name] of ['point','rock','paper','scissors'].entries()){
 const c=createCanvas(848,2400),g=c.getContext('2d')
 g.scale(2,2);g.lineJoin=g.lineCap='round'
 const ink='#302337',skin='#ffe3d6',shade='#e8aaa8',cream='#fff0df'
 function p(d,f,l,w=3){let a=new Path2D(d);if(f){g.fillStyle=f;g.fill(a)}if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke(a)}return a}
 function star(x,y,r,f){g.save();g.translate(x,y);g.scale(r,r);p('M0 -1 Q.1 -.1 .74 0 Q.1 .1 0 1 Q-.1 .1 -.74 0 Q-.1 -.1 0 -1',f);g.restore()}
 const open=name==='paper',v=name==='scissors'
 const palm='M112 203 Q107 240 129 280 Q155 310 156 361 L249 361 Q240 311 264 268 Q283 229 263 202 Q197 173 112 203Z'
 const thumb=open?'M150 265 Q112 271 89 237 L34 180 Q19 156 41 154 Q57 151 78 174 L133 204Z':'M141 269 Q96 259 89 230 L83 196 Q82 181 113 177 L143 198Z'
 let shapes=[palm,thumb],details=[]
 const fingers=[[131,open?101:v?110:127,open?57:v?36:22,21],[174,open?185:v?224:174,22,21],[216,258,55,19],[253,324,112,16]]
 for(let j=0;j<4;j++){
 let [x,t,y,r]=fingers[j]
 if(open||v&&j<2||name==='point'&&!j){
 let a=Math.atan2(t-x,205-y),h=Math.hypot(t-x,205-y)
 let pt=(u,b)=>[x+u*Math.cos(a)+b*Math.sin(a),205+u*Math.sin(a)-b*Math.cos(a)].join(' ')
 let tip=h-18
 shapes.push('M'+pt(-r,0)+' L'+pt(-r*.78,tip)+' Q'+pt(0,h+17)+' '+pt(r*.78,tip)+' L'+pt(r,0)+'Z')
 details.push(()=>{
 p('M'+pt(r*.71,tip)+' L'+pt(r-1,1)+' '+pt(r*.35,-25)+' '+pt(r*.54,65)+'Z','#f1b9af')
 p('M'+pt(-9,h-34)+' Q'+pt(-10,h-14)+' '+pt(0,h-11)+' Q'+pt(10,h-12)+' '+pt(9,h-34)+' Q'+pt(0,h-39)+' '+pt(-9,h-34),'#aa8bb8','#815b79',1.4)
 star(...pt(0,h-24).split(' ').map(Number),6,cream)
 p('M'+pt(-7,62)+' q7 -3 13 0',null,'#cf888a',1.6)
 })
 }else{
 let b=[155,150,158,174][j]
 shapes.push('M'+(x-r)+' 212 L'+(x-r)+' '+(b+21)+' Q'+(x-r)+' '+b+' '+x+' '+b+' Q'+(x+r)+' '+b+' '+(x+r)+' '+(b+21)+' L'+(x+r)+' 217Z')
 details.push(()=>{
 p('M'+(x+r-2)+' '+(b+15)+' l0 47 -12 27 3 -48Z',shade)
 p('M'+(x-9)+' '+(b+17)+' q7 -10 16 -5 l-13 10Z',cream)
 if(j)p('M'+(x-r)+' '+(b+13)+' q-3 23 2 40',null,'#965c69',2.8)
 })
 }
 }
 for(let d of shapes)p(d,null,ink,8)
 for(let d of shapes)p(d,skin)
 p('M113 211 Q117 253 151 275 L175 309 223 318 246 303 248 346 158 346 Q155 303 132 280 Q111 251 113 211',shade)
 p(open?'M114 216 Q122 241 147 250':'M111 180 Q103 218 116 250',null,'#986171',3)
 for(let draw of details)draw()
 p('M180 259 Q199 247 219 219 L210 246Z','#fff3df')
 p('M156 372 L250 372 Q294 424 285 472 Q339 637 322 773 L364 1199 H58 L86 640 Q81 491 131 414Z','#42334e',ink,6)
 p('M132 418 L180 586 107 505 151 754 87 661 67 1090 159 875 235 1110 172 696 260 754Z','#30243d')
 p('M250 389 Q289 446 279 481 L312 650 254 554 278 709 203 489 259 519Z','#625072')
 p('M145 320 Q204 335 258 315 L279 428 Q198 453 121 428Z',cream,ink,6)
 p('M147 324 L169 329 162 420 275 408 276 426 Q199 450 125 426Z','#c9afc7')
 p('M130 407 Q200 428 273 406',null,'#786080',3)
 p('M200 334 L227 385 201 436 174 385Z','#47354f','#ecd5bc')
 star(201,385,32,cream)
 g.save();g.translate(203,556);g.rotate(-.48);g.beginPath();g.ellipse(0,0,68,20,0,0,7);g.strokeStyle='#dcc7df';g.lineWidth=3;g.stroke();g.restore()
 star(203,556,38,cream)
 for(let [x,y,r] of [[164,488,9],[253,638,14],[141,712,19],[236,850,26],[168,929,8],[280,789,6],[155,611,5],[226,667,5]])star(x,y,r,'#ebd7dc')
 let fade=g.createLinearGradient(0,800,0,1140);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent')
 g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,424,1200)
 let out=createCanvas(424,1200);out.getContext('2d').drawImage(c,0,0,424,1200)
 fs.writeFileSync(dir+'/'+name+'.png',out.toBuffer('image/png'));s.drawImage(out,i*212,0,212,600)
}
fs.writeFileSync(dir+'/preview.png',sheet.toBuffer('image/png'))
