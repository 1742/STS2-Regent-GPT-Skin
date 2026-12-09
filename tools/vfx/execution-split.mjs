export function splitPainter({createCanvas,g,arena,bug,angle,s,rand}){
const tile=createCanvas(360,360),b=tile.getContext('2d')
function half(i,side,gap){
 b.clearRect(0,0,360,360);b.save();b.translate(180,180)
 b.beginPath();b.rect(-180,side<0?-180:0,360,180);b.clip()
 b.save();b.rotate(-angle);b.scale(-2.46,2.46);b.translate(-815,-409)
 b.strokeStyle=i<25?'#9994d5':'#ffcf78';b.lineWidth=.9;b.stroke(bug);b.clip(bug)
 b.fillStyle='#0d091e';b.fillRect(755,350,125,115)
 b.globalAlpha=.32*(1-s(22,28,i));b.drawImage(arena,0,0);b.restore()
 b.globalCompositeOperation='source-atop'
 const q=b.createLinearGradient(0,0,0,side*32)
 q.addColorStop(0,'#fffde0');q.addColorStop(.11,'#ffbe52');q.addColorStop(1,'#ff883300')
 b.globalAlpha=s(24,26,i);b.fillStyle=q;b.fillRect(-180,-180,360,360);b.restore()
 // The lit seam eats outward into each half, leaving drifting fragments.
 if(i>40){
  const im=b.getImageData(0,0,360,360),p=im.data
  for(let y=0;y<360;y++)for(let x=0;x<360;x++){
   let k=(y*360+x)*4;if(!p[k+3])continue
   let d=Math.abs(y-180)+.19*(x-180)+38*rand((x>>3)+91*(y>>3))+19*rand(x+371*y)-4.6*(i-40)
   if(d<0)p[k+3]=0
   else if(d<9){p[k]=255;p[k+1]=209;p[k+2]=113}
  }
  b.putImageData(im,0,0)
 }
 g.drawImage(tile,-180+side*gap*.18,-180+side*gap)
}
return half
}
