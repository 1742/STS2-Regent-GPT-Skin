'use strict'
// Bind the painting to the existing Lord skeleton, registering both soles.
window.flatLord=(()=>{
 function bind(image){
  const body=surface(1024,1536),hand=surface(190,260)
  body.drawImage(image,0,0)
  // Finger edges overlap the white tail plate. Recover the hand coverage
  // from the local ink contrast and carry the plate underneath the fingers.
  const cut=new Path2D('M364 684 L431 710 L370 779 L366 827 L339 849 L325 934 L268 934 L273 840 L283 776 Z')
  hand.save();hand.translate(-247,-678);hand.clip(cut);hand.drawImage(image,0,0);hand.restore()
  const digits=hand.getImageData(268-247,852-678,72,84)
  for(let i=0;i<digits.data.length;i+=4){
   const a=clamp((167-digits.data[i])/132)
   digits.data[i+3]*=a
   if(a>0&&a<1)digits.data.set([37,35,40],i)
  }
  hand.putImageData(digits,268-247,852-678)
  body.save();body.clip(cut);body.clearRect(250,707,190,244)
  body.fillStyle='#eeeae9'
  body.fill(new Path2D('M258 883 Q310 885 348 895 L345 915 L310 941 L265 941 Z'))
  body.fillStyle='#dad7db'
  body.fill(new Path2D('M305 939 L344 911 L344 935 L318 942 Z'))
  body.restore()
  const tex=surface(512,768)
  tex.drawImage(body.canvas,-3.5,0,512,768)
  return {tex:tex.getImageData(0,0,512,768).data,hand:hand.canvas,out:surface(240,260,2.5)}
 }

 const print=surface(600,650),out=print.createImageData(600,650)
 function flash(g,current,late,t,len,key,id){
  // Keep the broad grey planes. Draw displaced inks only where adjacent
  // samples differ in coverage or value, including the black face against hair.
  const src=late.getContext('2d').getImageData(0,0,600,650).data,dst=out.data
  const strength=ease(Math.min((t+1)/4,(len-t)/5)),noise=random(key+Math.floor(t/3)*37)
  let a,b,c,hue=0,next=0,offset=0,shift=0,bar=0
  dst.fill(0)
  for(let y=0;y<650;y++){
   if(y===next){
    next=y+7+Math.floor(noise()*38)
    offset=Math.round((2.5+noise()*3.5)*strength*clamp((590-y)/65))
    shift=Math.round((noise()-.5)*(noise()<.20?41:3)*strength*clamp((590-y)/65))
    bar=noise()<.28?y+1:0
   }
   const sweep=t/(len-1)-.56*(Math.floor(y/36)*36-302)/530
   const kind=id===7?(sweep<.29?0:sweep<.49?1:sweep<.65?5:6):id
   hue=(Math.floor(y*.8)+t*14)%360
   if(kind===5){a=rainbow[hue];b=rainbow[(hue+145)%360];c=rainbow[(hue+280)%360]}
   else [a,b,c]=chips[kind]
   for(let x=40;x<560;x++){
    const p=4*(y*600+x),l=p-4*offset,r=p+4*offset,q=p+4*shift
    const al=src[l+3],ar=src[r+3],mid=src[p+3],opacity=Math.max(al,ar,mid)
    if(!opacity)continue
    const left=Math.max(Math.abs(al-mid),Math.abs(src[l]-src[p])*Math.min(al,mid)/255)
    const right=Math.max(Math.abs(ar-mid),Math.abs(src[r]-src[p])*Math.min(ar,mid)/255)
    const amount=clamp(Math.max(left,right)/opacity*1.18)*(1-.62*mid/opacity)
    const tone=left>right?a:b
    const value=src[p],fold=clamp(1-Math.abs(value-113)/76)*.66
    dst[q+3]=opacity
    for(let k=0;k<3;k++){
     const base=kind===6?(value>135?255:0):value+(c[k]-value)*fold
     dst[q+k]=y<bar?tone[k]:base+(tone[k]-base)*amount
    }
   }
  }
  print.putImageData(out,0,0)
  const bars=id===7?[0,1,5,6][Math.floor(4*t/len)]:id
  const pair=bars===5?['hsl('+t*14+' 100% 55%)','hsl('+(t*14+155)+' 100% 55%)']:inks[bars].slice(1,3)
  delay(g,current,print.canvas,t,len,key,...pair)
 }
 return {bind,flash}
})()
