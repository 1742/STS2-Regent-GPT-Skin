const run=require('../chord-v001/check.cjs')
async function verify(page){
 await page.evaluate(()=>{
  const {construction,field}=singularity
  const eq=(a,b)=>compass.dist(a,b)<1e-6
  for(const who of [0,1]){
   const shape=construction(who,0)
   if(shape.outline.length!==6)throw Error('hull size')
   for(let i=0;i<6;i++){
    const [x,y]=shape.outline[i],[u,v]=shape.outline[(i+1)%6]
    for(const [a,b] of [...shape.outline,shape.M,shape.N]){
     if((u-x)*(b-y)-(v-y)*(a-x)<-1e-6)throw Error('convexity')
    }
   }
   for(const a of sequence.rounds.filter(a=>a.count===5)){
    for(const side of [0,1]){
     const start=field(a,a.cards[3].start,shape),end=field(a,a.last,shape)
     const edge=side?shape.lower:shape.upper
     for(let i=0;i<edge.length;i++){
      const t=i/(edge.length-1)
      if(!eq(start.curve(t,side),edge[i]))throw Error('detached edge')
     }
     for(let i=0;i<=80;i++)if(!eq(end.curve(i/80,side),shape.T))throw Error('missed singularity')
    }
   }
   el('target').value=String(who);choose(19)
   for(const f of [80,86,92,109,116,124,135,142,148,151,166,272,285,299,316,323])show(f)
  }
  el('target').value='alt';choose(19)
  for(const f of [62,93,122,144,149,439]){
   show(f)
   const sample=()=>ctx.getImageData(413,78,480,390).data
   const a=sample()
   el('evolve').click()
   const b=sample()
   if(a.every((x,i)=>x===b[i])!==(f===62||f===439))throw Error('comparison at '+f)
   el('evolve').click()
   const c=sample()
   if(!a.every((x,i)=>x===c[i]))throw Error('non-repeatable seek')
  }
  show(0)
 })
}
run({folder:__dirname,closeup:false,verify,frames:[
 [65,'第二张 · 共弦圆'],[99,'第三张 · 凸包'],[127,'第四张 · 涡线'],[142,'第五张 · 奇点']
]}).catch(e=>{console.error(e);process.exitCode=1})
