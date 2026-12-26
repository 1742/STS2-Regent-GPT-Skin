// Lord H-7 green screen. Only filter where foreground meets the screen.
module.exports = function key(p,w,h) {
  const count=w*h, src=p.slice(), alpha=new Float32Array(count)
  const clamp=t=>Math.max(0,Math.min(1,t))
  for(let i=0;i<count;i++){
    const k=i*4,r=p[k],g=p[k+1],b=p[k+2],green=g-Math.max(r,b)
    const t=clamp((138-green)/146)
    alpha[i]=t*t*(3-2*t)
    // Retain the previous colour treatment away from the matte.
    if(green>-3){
      const gain=1+Math.max(0,green)*.0051
      p[k]=r*gain;p[k+2]=b*gain;p[k+1]=Math.min(g,(.6*r+.4*b)*gain)
    }
    p[k+3]=Math.round(255*alpha[i])
  }
  const weights=[1,4,6,4,1]
  for(let i=0;i<count;i++){
    const a=alpha[i]
    if((a===0||a===1)&&alpha[i-1]===a&&alpha[i+1]===a&&alpha[i-w]===a&&alpha[i+w]===a&&
        alpha[i-2]===a&&alpha[i+2]===a&&alpha[i-2*w]===a&&alpha[i+2*w]===a)continue
    const x=i%w,y=Math.floor(i/w)
    let sum=0,area=0,solid=0,r=0,g=0,b=0
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
      if(x+dx<0||x+dx>=w||y+dy<0||y+dy>=h)continue
      const j=i+dy*w+dx,m=alpha[j],weight=weights[dx+2]*weights[dy+2]
      area+=weight;sum+=m*weight
      if(m<.99)continue
      solid+=weight;r+=src[j*4]*weight;g+=src[j*4+1]*weight;b+=src[j*4+2]*weight
    }
    // Smooth the contour, then narrow the ramp without erasing isolated wisps.
    const mean=sum/area, coverage=clamp((mean-.5)*1.52+.5)
    const k=4*i
    p[k+3]=Math.round(255*(.84*coverage+.16*a))
    if(!solid||a===1||!p[k+3])continue
    const mix=Math.min(1,(1-a)*2.8)*Math.min(1,solid/10)
    p[k]+=mix*(r/solid-p[k])
    p[k+1]+=mix*(g/solid-p[k+1])
    p[k+2]+=mix*(b/solid-p[k+2])
  }
}
