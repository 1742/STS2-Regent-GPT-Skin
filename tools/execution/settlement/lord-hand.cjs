// Optional H-7 hand pass. Work after camera scaling, before compositing loose hair.
module.exports = function hand(g,blade=false) {
  const [X,Y,w,h]=blade?[1308,787,320,293]:[1040,730,326,298]
  const im=g.getImageData(X,Y,w,h),p=im.data,s=p.slice()
  const sat=x=>Math.max(0,Math.min(1,x))
  const near=[]
  for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
    const r=x*x+y*y
    if(r<=49)near.push([x,y,4*(x+y*w),Math.exp(-r/8)])
  }
  for(let y=8;y<h-8;y++)for(let x=8;x<w-8;x++){
    const i=4*(y*w+x), a=s[i+3]
    const mask=sat(Math.min(x-8,w-8-x,y-8,h-y-8)/22)*sat((w-x-12)/25)
    if(!mask)continue
    if((a===0||a===255)&&[4,-4,4*w,-4*w,12,-12,12*w,-12*w].every(d=>s[i+3+d]===a))continue
    let nx=0,ny=0
    for(const [u,v,d,k] of near){
      const t=s[i+d+3]*k
      nx+=u*t;ny+=v*t
    }
    const mag=Math.hypot(nx,ny)
    if(mag<500)continue
    nx/=mag;ny/=mag
    // Narrow across the contour, long along it. Shorten the kernel at corners.
    const span=1.25+2.15*sat((mag-2350)/2380)
    let sum=0,alpha=0,R=0,G=0,B=0,ink=0
    for(const [u,v,d] of near){
      const n=u*nx+v*ny,t=v*nx-u*ny
      const k=Math.exp(-.5*(n*n/.72+t*t/(span*span)))
      const b=s[i+d+3]/255
      alpha+=b*k;sum+=k
      const c=b*b*k*Math.exp(-.15*t*t)
      ink+=c;R+=c*s[i+d];G+=c*s[i+d+1];B+=c*s[i+d+2]
    }
    const out=sat((alpha/sum-.5)*1.13+.5)
    const mix=mask*sat((mag-500)/1200)
    p[i+3]=a+mix*(255*out-a)
    if(!ink||!p[i+3])continue
    const color=mix*sat(1-a/255)
    p[i]+=color*(R/ink-p[i])
    p[i+1]+=color*(G/ink-p[i+1])
    p[i+2]+=color*(B/ink-p[i+2])
  }
  g.putImageData(im,X,Y)
}
