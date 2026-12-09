export function tiles(W,H,rand){
 // Clip a rectangle against all perpendicular bisectors to form irregular
 // contiguous tiles. The lower, nearer pieces are larger than the skyline.
 const seeds=Array.from({length:116},(_,j)=>[W*rand(j+50),H*rand(j+102)**1.28])
 return seeds.map(([x,y],j)=>{
  let poly=[[0,0],[W,0],[W,H],[0,H]]
  for(const [u,v] of seeds){
   const side=([a,b])=>(a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y)
   const next=[]
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],p=side(a),q=side(b)
    if(p<=0)next.push(a)
    if((p<=0)!==(q<=0))next.push(a.map((n,k)=>n+(b[k]-n)*p/(p-q)))
   }
   poly=next
  }
  return {x,y,poly,j}
 })
}
