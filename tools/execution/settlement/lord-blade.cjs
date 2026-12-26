// H-7: coordinates in the 1920 x 1080 locked settlement camera.
// Fit the two bevels independently. Keep the inner shading from the take.
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t))
function top(x){
  const d=Math.max(0,1613-x)
  return 941.47+.151*(x-1613)-.0016*d*d
}
function bottom(x){
  const d=Math.max(0,1598-x)
  return 996.33+.076*(x-1598)+.0068*d*d
}
function blade(g){
  const X=1560,Y=910,w=1920-X,h=135
  const im=g.getImageData(X,Y,w,h),p=im.data,s=p.slice()
  for(let i=0;i<w;i++){
    const x=i+X+.5,hi=top(x),lo=bottom(x)
    for(let j=0;j<h;j++){
      const y=j+Y+.5,k=4*(j*w+i)
      const upper=y-hi,lower=lo-y
      if(upper < -5 || lower < -5)continue
      // Paired diagonals describe the two open fractures, including their taper.
      const d1=Math.max(1768-.79*(y-965)-x,x-1782+1.01*(y-967))
      const d2=Math.max(1915-.91*(y-987)-x,x-1925+.98*(y-989))
      const dist=Math.min(upper,lower,d1*.74,d2*.72)
      const mix=smooth((x-1564)/32)
      if(mix===0)continue
      const a=s[k+3]/255
      const target=smooth(.5+dist/2.65)
      p[k+3]=255*(a+(target-a)*mix)
      if(target===0||a>.97&&dist>2)continue
      // Extend opaque facet colours to pixels the old key left transparent.
      let r=0,b=0,v=0,total=0
      for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
        if(i+dx<0||i+dx>=w)continue
        const m=k+4*(dy*w+dx),alpha=s[m+3]/255
        if(alpha<.72)continue
        const weight=alpha*alpha/(1+dx*dx+dy*dy)**2
        total+=weight;r+=s[m]*weight;v+=s[m+1]*weight;b+=s[m+2]*weight
      }
      if(!total){p[k+3]=s[k+3];continue}
      const strength=mix*Math.min(1,(1-a)*1.6+.18)
      p[k]+=strength*(r/total-p[k])
      p[k+1]+=strength*(v/total-p[k+1])
      p[k+2]+=strength*(b/total-p[k+2])
    }
  }
  // Remove magenta key residue along the two breaks. Sample the same facet
  // further in, retaining its local brightness and the highlight gradient.
  const keyed=p.slice()
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const y=Y+j+.5,x=X+i+.5,k=4*(j*w+i)
    if(x<1700||!p[k+3])continue
    const inset=(x<1810?1768-.79*(y-965):1915-.91*(y-987))-x
    if(inset < -1.5||inset>12)continue
    const m=k-4*12
    if(keyed[m+3]<230)continue
    const spill=keyed[k]-keyed[k+1]-(keyed[m]-keyed[m+1])
    const f=smooth((spill-3)/16)*smooth((12-inset)/5)
    const delta=.3*(keyed[k]-keyed[m])+.59*(keyed[k+1]-keyed[m+1])+.11*(keyed[k+2]-keyed[m+2])
    for(let c=0;c<3;c++)p[k+c]+=f*(keyed[m+c]+delta-keyed[k+c])
  }
  g.putImageData(im,X,Y)
}
module.exports=blade
