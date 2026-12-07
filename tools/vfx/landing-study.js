// 1280x720 offline blocking study. Coordinates are measured on the v007 arena.
(function(root){
const bugs=[
 [[42,134],[43,125],[53,120],[58,109],[58,93],[74,81],[88,86],[97,67],[117,66],[140,80],[146,94],[145,115],[137,131],[147,133],[148,149],[144,138],[133,140],[128,136],[104,137],[104,147],[93,146],[86,158],[86,142],[96,139],[96,133],[72,138],[68,145],[52,146],[50,138],[55,136],[52,128]],
 [[253,153],[253,144],[264,138],[269,122],[277,106],[293,97],[303,109],[319,92],[330,89],[342,94],[356,122],[353,140],[344,151],[357,150],[357,167],[353,155],[343,158],[337,154],[314,155],[314,166],[302,164],[296,176],[296,161],[306,158],[305,149],[284,157],[279,164],[263,165],[260,155],[265,155],[263,145]]
];
const intent=[[[78,17],[84,16],[102,33],[107,31],[109,34],[106,39],[109,43],[106,45],[100,42],[95,45],[94,41],[97,37]],[[274,35],[285,41],[291,49],[294,47],[297,50],[296,54],[300,58],[299,62],[294,60],[291,59],[285,58],[286,54]],[[309,40],[323,35],[336,40],[335,50],[323,62],[312,51]]];
function draw(g,a,pose,big,ui=false,foreground=true){
 const {bg,card}=a,close=big==='close',s=big ? .565 : .46;
 // Register both forefoot pairs to the same two ground contacts.
 let k=close ? .605 : pose===3 ? s : s*632/647;
 let x=close ? 934-1295*k : 910-k*(pose===3?932:924);
 let y=close ? 451-k*855 : 452-k*978;
 const ancient=big==='ancient';
 if(ancient){
  // Match the spread hands, allowing the elbows and belly to travel.
  k=.535;
  x=922-k*1240;
  y=455-k*(pose===3?850:861);
 }
 g.drawImage(bg,0,0);
 function shade(cx,cy,w,h,alpha){
  g.save();g.translate(cx,cy);g.scale(w,h);
  const f=g.createRadialGradient(0,0,0,.06,0,0,1);
  f.addColorStop(0,'rgba(12,6,25,'+alpha+')');f.addColorStop(1,'rgba(12,6,25,0)');
  g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()
 }
 if(ancient){
  shade(747,420,541,62,pose===3 ? .38 : .73);
  for(const u of [780,1064])shade(u,439,147,18,.94);
  if(pose===4)for(const u of [452,602])shade(u,412,85,15,.81);
 }else if(close){
  shade(705,423,595,55,pose===3 ? .45 : .78);
  for(const u of [1050,1540,...(pose===4?[238,559]:[])])shade(x+u*k,440,165,22,.91);
 }else{
  shade(898,424,730*s,55,pose===3 ? .42 : .68);
  for(const sign of [-1,1])shade(910+sign*316*s,442,204*s,21,.88);
  if(pose===4)shade(x+230*k,y+857*k,210*k,17,.56);
 }
 g.save();g.beginPath();g.rect(0,51,1280,669);g.clip();
 g.drawImage(a[pose],x,y,a[pose].width*k,a[pose].height*k);g.restore();
 // The actual game draws live enemies and UI. Restore those layers from the still.
 function mask(points){
  g.save();g.beginPath();for(const [u,v] of points)g.lineTo(720+u,295+v);
  g.closePath();g.clip();g.drawImage(bg,0,0);g.restore()
 }
 if(foreground)bugs.forEach(mask);
 intent.forEach(mask);
 for(const [n,u,v] of [['15',804,345],['7',992,362]]){
  g.font='15px Arial';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#171419';g.strokeText(n,u,v);g.fillStyle='#fff4d9';g.fillText(n,u,v)
 }
 for(const [u,v,w,h] of [[741,457,153,46],[952,476,152,25]])g.drawImage(bg,u,v,w,h,u,v,w,h);
 if(!ui)return;
 // Approximate played-card footprint measured in 0.2.2 capture. No gameplay simulated.
 g.save();g.shadowColor='#29efff';g.shadowBlur=9;g.fillStyle='#aa783a';
 g.beginPath();g.roundRect(560,178,160,228,13);g.fill();g.shadowBlur=0;
 g.fillStyle='#40333a';g.fillRect(567,185,146,212);g.drawImage(card,568,211,144,109);
 g.textAlign='center';g.fillStyle='#fff1cc';g.font='bold 17px "Microsoft YaHei"';g.fillText('迫降',640,204);
 g.font='14px "Microsoft YaHei"';g.fillText('对所有敌人造成',640,344);g.fillText('21 点伤害。',640,363);g.fillText('用碎屑填满手牌。',640,382);
 for(const u of [816,1026]){
  const v=pose===3?321:282;g.font='bold 49px Georgia';g.strokeStyle='#301612';g.lineWidth=6;g.strokeText('21',u,v);g.fillStyle='#ffc283';g.fillText('21',u,v)
 }
 g.restore()
}
root.landingMasks={bugs,intent};
root.landingStudy=draw;
})(globalThis);
