// Coordinates are in 720p screen pixels relative to Sol. The two labels never rotate.
function paint(c,style,t,energy=3,max=3,stars=12,travel=0,luna=style){
 const PI=Math.PI,T=2*PI,K='#251b38',milk='#fff5de',sun='#ffce69',blue='#a3e6ff',lilac='#bda5e9';
 const at=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()};
 function stroke(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function fill(color,edge,w){if(color){c.fillStyle=color;c.fill()}if(edge)stroke(edge,w)}
 function path(d,color,edge,w){let p=new Path2D(d);if(color){c.fillStyle=color;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}}
 function disk(r,color,edge,w){c.beginPath();c.arc(0,0,r,0,T);fill(color,edge,w)}
 function arc(r,a,b,color,w){c.beginPath();c.arc(0,0,r,a,b);stroke(color,w)}
 function sparkle(x,y,r,col){at(x,y,0,()=>{c.scale(r,r);path('M0 -1 Q.12 -.13 .72 0 Q.12 .12 0 1 Q-.12 .12 -.72 0 Q-.12 -.13 0 -1',col)})}
 function gradient(r,colors){let g=c.createRadialGradient(-r*.25,-r*.3,1,0,0,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(r,color){let g=c.createRadialGradient(0,0,r*.48,0,0,r);g.addColorStop(0,color+'66');g.addColorStop(1,color+'00');disk(r,g)}
 c.lineJoin='round';c.lineCap='round';
 // A. Flame tongues and a broad silver crescent.
 function flame(m){
 if(!m){
 disk(31,'#ee754d',K,2);
 for(let j=0;j<9;j++)at(0,0,T*j/9,()=>{c.scale(1,j%3===0?1:.91);
 path('M-15 -24 Q-6 -28 -2 -37 Q0 -41 7 -44 Q3 -36 12 -28 L14 -21 L-10 -20','#ff9a4d',K,1.6);
 path('M-13 -24 Q0 -32 4 -40 Q0 -32 8 -25 L5 -21 L-12 -20','#ffe38b')});
 disk(28,gradient(28,['#ffe896','#ffb548','#ef6946']),milk,1.3);
 arc(25,.25,2.03,'#ffda69',2);arc(25,3.48,4.8,milk,1.3);sparkle(19,-17,4,milk);
 }else{
 disk(34,gradient(34,['#6966b0','#4b4e94','#363460']),K,2);
 path('M15 -34 C-21 -32 -30 10 4 23 Q17 32 33 21 C19 43 -16 44 -32 21 C-52 -7 -29 -45 15 -34Z','#b4ace9',K,2);
 path('M15 -34 C-23 -31 -31 13 8 25 Q21 31 32 22 Q14 41 -9 28 Q-32 15 -22 -13 Q-15 -31 15 -34','#e0f6ff');
 path('M14 -34 Q-23 -24 -23 5 Q-26 -28 14 -34',milk);
 sparkle(17,-18,8,milk);sparkle(27,-3,3,blue);sparkle(-25,17,4,milk);
 }}
 // B. Dark eclipse disks with long directional diffraction rays.
 function eclipse(m){
 const light=m?blue:sun,shade=m?'#786cb8':'#e08052';
 glow(48,light);
 if(!m)for(let j=0;j<16;j++)at(0,0,j*T/16,()=>{let h=j%4===0?45:j%2===0?37:33;
 path('M-4 -28 L0 -'+h+' L4 -28',light,K,1);path('M0 -29 L0 -'+(h-1)+' L3 -29',shade)});
 disk(31,shade,K,2);disk(29,light);disk(27,gradient(27,m?['#36375d','#242442','#474583']:['#412738','#291f36','#754335']));
 arc(28,-2.9,-.4,milk,1.7);arc(25,.6,2.4,shade,.9);
 if(m){path('M12 -29 C-26 -20 -26 24 8 30 C-45 27 -44 -29 12 -29',blue);arc(34,.2,2.6,lilac,1.5);sparkle(-17,-22,10,milk);sparkle(23,18,5,blue)}
 else{sparkle(0,-30,12,milk);sparkle(0,30,7,milk)}
 }
 // C. A small white dragon curls around each luminous body, tail tapering to a point.
 function dragon(m){
 let light=m?blue:sun,shade=m?'#7282c5':'#eb8950';
 disk(31,gradient(31,m?['#8399de','#58549b','#383563']:['#ffc766','#dc7045','#9e4545']),K,2);
 arc(26,.05,4.5,light,1.6);
 path('M17 -23 C39 -14 44 14 23 32 C0 51 -34 34 -38 10 Q-39 1 -35 -10 Q-34 22 -11 26 C19 34 33 4 16 -14Z','#b1a0d0',K,2);
 path('M21 -17 C48 4 27 42 -4 35 Q-24 31 -31 13 Q-15 34 11 24 Q35 11 21 -17','#fff3ee');
 for(let j=0;j<5;j++)at(0,0,.22+j*.42,()=>path('M27 0 L36 5 L28 8 L31 5Z','#cdbce1'));
 c.save();c.translate(0,-4);path('M25 -6 L12 -13 L3 -17 L-1 -24 L9 -26 L14 -32 L26 -32 L35 -19 L40 -6 L31 -10 L32 0Z','#f5edf9',K,1.9);
 path('M16 -30 Q16 -39 30 -44 Q24 -37 26 -29Z',lilac,K,1.6);
 path('M24 -27 L41 -32 L32 -20 L42 -15 L31 -14 L34 -6 L20 -16Z','#c9b7e2',K,1.3);
 path('M8 -24 L19 -24 L14 -19Z',K);sparkle(15,-23,2,light);
 c.restore();path('M-35 -3 Q-40 -12 -30 -23 Q-25 -13 -35 -3',light,K,1.3);
 if(m)path('M-8 -25 Q-22 -12 -5 -8 Q-29 -7 -20 -22Z',blue);else sparkle(-12,-20,7,milk);
 }
 const tilt=-.54,rx=62,ry=style===1?29:24,phase=PI+travel*.42*Math.sin(T*t/24);
 function orbit(front){at(0,0,tilt,()=>{let start=front?0:PI;c.beginPath();c.ellipse(0,0,rx,ry,0,start,start+PI);stroke(K,2.7);stroke(front?'#f7d9ac':'#b9a7d1',1.05);
 if(!front){c.beginPath();c.ellipse(0,0,rx+3,ry+3,0,3.55,4.55);stroke('#ecd5bc',.75)}})}
 function body(m){c.save();if(!(m?stars:energy))c.globalAlpha=.53;at(0,0,(m?-T/8:T/12)*t,()=>[flame,eclipse,dragon][m?luna:style](m));c.restore()}
 function label(v,x,y,h,color){c.font='bold '+h+'px KreonUI, Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=K;c.lineWidth=3.4;c.strokeText(v,x,y);c.fillStyle=color;c.fillText(v,x,y)}
 orbit(false);body(false);orbit(true);
 label(energy,energy>9?-6:-5,-1,energy>9?21:29,energy?milk:'#cdbec6');label('/'+max,12,3,13,milk);
 let x=rx*Math.cos(phase),y=ry*Math.sin(phase);
 at(x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt),0,()=>{c.scale(.72,.72);body(true);label(stars,0,0,stars>99?20:stars>9?26:30,'#f1fbff')});
}
if(typeof module!=='undefined')module.exports=paint;
