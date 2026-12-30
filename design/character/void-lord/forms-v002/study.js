window.lordStudy={
 folder:'forms-v002',
 choices:['E','F','G','H'],
 names:{E:'绝对黑白',F:'空间断层',G:'正负反演',H:'无重力',D:'D 失同步',T:'G3 双剑',S:'Astra'},
 refs:{D:'forms-v001/source/D.png',T:'g3-v001/source/figure.png'},
 fit:{
  E:[506,12,1525],F:[494,6,1527],G:[507,10,1527],H:[540,12,1506],
  D:[502,12,1523],T:[479,20,1467]
 },
 lift:{H:20},
 note:'同一站位 · 2.5 倍近景　H 脚尖离地 20 px',
 backdrop(g,id){
  if(id!=='G'||!document.getElementById('reverse').checked)return
  // Project the upper and lower edges of the inverted bodice across the stage.
  g.save()
  g.transform(1,-.49,0,1,0,0)
  g.globalCompositeOperation='difference'
  g.fillStyle='#fff'
  g.beginPath()
  g.moveTo(-76,-125);g.lineTo(86,-125)
  g.lineTo(58,-90);g.lineTo(-88,-90);g.closePath();g.fill()
  g.restore()
 }
}
document.getElementById('reverse').addEventListener('change',()=>update({}))
