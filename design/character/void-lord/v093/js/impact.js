'use strict'
const six=(()=>{
 const {ink,red,white,withAlpha,pin,fill}=studies
 const {arc,star,radial}=compass,{s}=sequence
 const hud=[[0,0,1280,53],[7,54,45,46],[787,303,51,49],[980,320,83,53],[739,455,157,47],[948,475,158,28],[242,495,155,24],[0,563,1280,157]]
 function impact(g,p,u,id,n){
  if(u< -5||u>10)return
  const power=1-s(u,0,8),q=s(u,-5,0),r=random(914+n*31+id*175)
  withAlpha(g,q*power,()=>{
   const w=20+21*(1-q)+24*(1-power)
   arc(g,p,w,0,TAU,red,1.9,[13,4,3,4])
   if(u<0){pin(g,p,red);return}
   const a=[-.6,.45,.17,-.23,.6,-.34,.2][n]
   for(let j=0;j<21;j++){
    const t=r()*TAU,k=1-power
    const v=radial(p,(9+k*50)*(.68+r()*.68),t)
    fill(g,[v,radial(v,(7+r()*25)*power,t),radial(v,2.3*power,t+1.5)],j%4===0?red:ink)
   }
   star(g,p,a,(id===1?93:64)*power,12*power,ink)
   star(g,p,a+.34,55*power,11*power,red)
   star(g,p,a,41*power,6*power,white)
  })
 }
 return {impact,hud}
})()
