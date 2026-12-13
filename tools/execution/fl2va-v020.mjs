// From the project root: node tools/execution/fl2va-v020.mjs [fresh-directory]
import {renderEnding} from './fl2va-ending.mjs';
import {g,W,H,PI,cos,sin,tau,ink,paper,violet,gold,sun,
 ease,rand,xy,poly,line,oval,star,clear,dots} from './fl2va-impact.mjs';

const white='#fffaf0',yellow='#ffc048',blue='#5234d7',plum='#231549';
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function type(s,x,y,font,c){
 g.font=font;g.fillStyle=c;g.textAlign='left';g.textBaseline='alphabetic';g.fillText(s,x,y);
}
function rose(x,y,r,base,accent,phase){
 g.save();g.translate(x,y);g.rotate(phase);
 oval(0,0,r*.7,r*.7,base,1.5);
 for(let j=0;j<4;j++){
   g.rotate(PI/2);
   poly([[0,-r],[r*.17,-r*.17],[0,0],[-r*.17,-r*.17]],base);
   poly([[0,-r],[r*.17,-r*.17],[0,0]],accent);
   line([[r*.39,r*.39],[r*.64,r*.64]],base,1.5)
 }
 oval(0,0,r*.16,r*.16,accent);g.restore()
}
function check(x,y,n,s,c){
 for(let i=0;i<n;i++)box(x+s*i,y+(i%2)*s,s,s,c)
}

// The masthead sits under the tips of the horns. Its central gap is intentional.
function masthead(k,phase){
 const t=ease(k,11,26);
 g.save();g.translate(0,-92*(1-t));g.scale(1,1.16);
 box(0,0,W,65,white);box(0,65,W,4,yellow);box(0,69,W,3,ink);
 box(0,0,10,65,blue);box(13,0,4,65,yellow);
 rose(56,32,28,plum,blue,.09*sin(phase));
 type('ASTRA',98,34,'bold 30px Georgia',ink);
 type('T H E   R E G E N T',99,53,'bold 11px Arial',blue);
 line([[238,18],[223,48]],blue,2);
 check(258,23,7,9,blue);
 line([[343,28],[697,28]],'#cdbce7',1.3);
 for(const x of [343,697])star(x,28,8,11,blue);
 // Waxing and waning crescents either side of totality.
 for(let i=-3;i<=3;i++){
   g.save();g.translate(856+37*i,33);
   if(i===0){
     oval(0,0,16,16,yellow);oval(0,0,13,13,ink);star(0,0,6,8,white)
   }else{
     oval(0,0,11,11,plum);
     g.clip();oval(i*5+.7*sin(phase),0,11,11,white)
   }
   g.restore()
 }
 line([[1021,15],[1004,50]],blue,2);
 type('ECLIPSE',1044,34,'bold 27px Georgia',ink);
 type('F I N I S H I N G   B L O W',1046,52,'bold 10px Arial',blue);
 for(let i=0;i<6;i++)poly([[1207+i*15,65],[1237+i*15,0],[1246+i*15,0],[1216+i*15,65]],i===0?yellow:blue);
 g.restore()
}
function title(k,phase){
 const t=ease(k,21,34);
 if(!t)return;
 g.save();g.translate(0,642);g.rotate(-.315);
 g.translate(-445*(1-t)+8*sin(t*PI),0);
 // Offset ink plates and a folded gold tab.
 poly([[-80,-49],[377,-49],[320,46],[-80,46]],blue);
 poly([[-80,-42],[401,-42],[345,42],[-80,42]],white);
 poly([[-80,-40],[393,-40],[340,40],[-80,40]],'#100b22');
 poly([[89,-40],[110,-72],[207,-72],[186,-40]],yellow);
 type('斩  杀',119,-48,'bold 20px "Microsoft YaHei"',ink);
 check(212,-62,9,8,white);
 rose(48,0,36,white,yellow,phase/4);
 type('星 归 掌 心',100,17,'bold 49px "Microsoft YaHei"',paper);
 line([[80,51],[305,51]],ink,3);line([[80,51],[305,51]],yellow,1.6);
 star(307,51,9,10,white);
 g.restore()
}

// The rays continue the angle of the title across the page, behind the sleeve.
function ribbons(k,phase){
 g.save();g.translate(980,538+232*(1-ease(k,10,28)));g.rotate(-.315);
 for(const [y,h,c] of [[-105,3,yellow],[-98,9,violet],[-86,5,white],[-79,130,ink],
    [-76,49,blue],[-22,69,paper],[56,11,yellow],[73,2,white]]){
   box(-1200,y,1800,h,c)
 }
 check(-532+phase/tau*28,-65,80,14,white);
 for(let i=-8;i<=3;i++){
   const x=i*176+phase/tau*176;
   for(let j=-2;j<=2;j++){
     poly([[x+56+j*10,-21],[x+61+j*10,-21],[x+19+j*10,46],[x+14+j*10,46]],yellow);
   }
   line([[x+24,12],[x+152,12]],blue,2);
 }
 for(let i=-8;i<=3;i++){
   const x=i*176+phase/tau*176;
   oval(x,12,26,26,ink);oval(x,12,21,21,yellow,1.8);star(x,12,28,28,white);
 }
 g.restore()
}
function dial(k,phase){
 const land=ease(k,0,25);
 g.save();g.translate(495-108*(1-land),276-156*(1-land));
 const r=260+105*(1-land);
 const face=g.createLinearGradient(-95,-r,112,r);
 face.addColorStop(0,'#ffdf98');face.addColorStop(.52,'#ffb840');face.addColorStop(1,'#cd684c');
 oval(0,0,r,r,face);g.save();g.clip();
 for(let i=0;i<5;i++)oval(116,-53,r+i*15,r+i*15,'#fff2c285',i?1.6:6);
 for(let j=-21;j<22;j++){
   for(let i=-25;i<25;i++){
     const x=13*i+6*(j&1),y=12*j;
     const a=ease(-x+y*.4,82,275);
     if(a)oval(x,y,a*5,a*5,'#9c391c65')
   }
 }
 g.restore();
 oval(0,0,r+7,r+7,paper,3);oval(0,0,r+46,r+46,yellow,1.5);
 g.rotate(phase/24-.69*(1-land));
 for(let i=0;i<192;i++){
   const a=i*tau/192;
   line([xy(a,r+13),xy(a,r+(i%8?22:37))],paper,i%8?1.4:3);
   if(i%8===0){const [x,y]=xy(a,r+46);oval(x,y,3.2,3.2,white)}
 }
 g.restore()
}
function sky(k,phase){
 const t=ease(k,1,23);
 clear(plum);
 for(let x=0;x<W;x+=40)box(x,0,1,H,'#c492ff34');
 for(let y=0;y<H;y+=40)box(0,y,W,1,'#c492ff34');
 g.save();g.globalAlpha=.39;g.drawImage(dots,0,0);g.restore();
 for(let i=0;i<118;i++){
   const x=rand(i+44)*W,y=rand(i+11)*H+200*(1-t);
   const s=1.35+.6*sin(i+phase);
   if(i%11)oval(x,y,s,s,white);else star(x,y,5*s,7*s,paper)
 }
 // A cropped black sun with a displaced gold rim and a brass compass.
 g.save();g.translate(1194+230*(1-t),198);g.scale(.81,.81);
 oval(0,0,195,195,ink);oval(0,0,193,193,yellow,4);
 oval(0,0,207,207,white,1.6);
 g.save();g.clip();
 oval(-27,17,173,173,yellow);oval(-5,0,178,178,ink);
 for(let i=0;i<36;i++){
   const a=i*tau/36+phase/36;
   line([xy(a,67),xy(a,147)],'#c7a5ff6b',1.6);
 }
 oval(0,0,75,75,'#ebe0ff94',1.6);
 oval(0,0,58,58,white,2);
 oval(0,0,49,49,blue);
 rose(0,0,48,white,gold,phase/4);
 g.restore();
 for(let i=0;i<60;i++){
   const a=i*tau/60-phase/12;
   line([xy(a,213),xy(a,i%5?223:246)],i%5?white:sun,i%5?2:5);
 }
 g.restore();
 ribbons(k,phase);
 dial(k,phase);
 for(let i=0;i<4;i++){
   const a=[-.32,-.34,.29,-.67][i]+.018*sin(phase+i);
   const cx=546,cy=288+90*(1-t),rx=918-i*41,ry=[261,274,355,362][i];
   oval(cx,cy,rx,ry,i===0?paper:i===3?yellow:'#f2d2ff80',i?1.45:3,a);
   for(let j=0;j<6;j++){
     const u=(j*tau+phase)/6+i,d=rx*cos(u),h=ry*sin(u);
     if(i!==1)star(cx+d*cos(a)-h*sin(a),cy+d*sin(a)+h*cos(a),10,15,white)
   }
 }
 masthead(k,phase)
}

// Return eye protection is in output pixels. Palm keys use the 320x180 proof sheet.
const eyes=[[0,536,341,194,111],[7,535,347,166,109],[11,531,358,157,85],
 [13,553,332,119,68],[15,583,300,92,56],[19,606,241,68,46],[24,606,231,67,46]];
const hand=[[0,259,97,32],[5,258,92,31],[8,240,80,28],[11,217,61,26],
 [13,204,54,24],[15,202,53,22],[17,207,55,20],[19,216,60,19],
 [21,219,63,19],[24,219,65,19],[38,219,65,19]];
const rest=[[0,219,65,19],[38,219,65,19]];
await renderEnding({dir:'assets/character/execution/fl2va/v020',eyes,hand,rest,background:sky,overlay:title,
 waist:{start:17,top:499,left:404,right:755}},process.argv[2]);
