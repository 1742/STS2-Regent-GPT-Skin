'use strict'
const relay=(()=>{
 const {targets,strike,hit}=compass
 const layer=surface(1280,720),fade=layer.createLinearGradient(0,0,0,563)
 for(const [t,c] of [[0,'transparent'],[.096,'transparent'],[.145,'black'],[.907,'black'],[1,'transparent']])fade.addColorStop(t,c)
 function header(g,info,f){
  const d=at(f)
  const left=d?'失同步　'+inks[d.ink][0]:info?'第 '+(info.c.j+1)+' 张　'+info.c.title:'E2　待机'
  const right=info&&!d?info.type+'　'+info.n+' / '+info.c.hits.length:''
  g.save();g.fillStyle='#fbf3ee';g.font='bold 21px Microsoft YaHei'
  g.fillText(left,637,34)
  g.fillStyle='#fccaca';g.font='18px Microsoft YaHei'
  g.fillText(right,937,33);g.restore()
 }
 function draw(f,sketch=true,caption=true){
  const info=score.active(f),d=at(f)
  ctx.imageSmoothingQuality='high';ctx.drawImage(battle.paper.canvas,0,0)
  if(info){
   const {a}=info
   layer.clearRect(0,0,1280,720)
   if(sketch)underdrawing.draw(layer,a,f)
   transitions.draw(layer,a,f)
   layer.save();layer.globalCompositeOperation='destination-in'
   layer.fillStyle=fade;layer.fillRect(0,0,1280,720);layer.restore()
   ctx.drawImage(layer.canvas,0,0)
  }
  const passBehind=info?.c.code==='V'&&f>=info.c.hit-15
  for(let i=0;i<2;i++){
   if(passBehind&&i===0)continue
   const last=score.contacts.findLast(c=>c.hit<=f&&c.who.includes(i))
   battle.foe(i,last?f-last.hit:-1)
  }
  if(info){
   for(const {hit:h,who,n,c} of score.contacts){
    const u=f-h
    if(u< -16||u>20)continue
    if(c.code==='X')singularity.core(ctx,targets[c.who],u,c.noise)
    else if(c.code==='C')strike(ctx,hit+u,sequence.geometry(c.who,c.j),c.noise)
    else if(c.code==='V')singularity.strike(ctx,info.a,c,u)
    else for(const i of who)six.impact(ctx,targets[i],u,c.code==='D'?1:0,n)
   }
   if(passBehind)battle.foe(0,-1)
   ctx.drawImage(chord.protection.canvas,0,0)
  }
  battle.actor(f)
  ctx.drawImage(battle.ui.canvas,0,0)
  if(caption)header(ctx,info,f)
  if(d)return '失同步 · '+inks[d.ink][0]
  if(!info)return 'E2 待机'
  const {c,n,type}=info
  return f>info.a.last+13?'收手 · 草稿淡出':c.title+'　'+type+' '+n+' / '+c.hits.length
 }
 return {draw}
})()
