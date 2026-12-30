const run=require('../scenes-v001/check.cjs')
const names=['深红 · 赤湖','深蓝 · 静城','苍白 · 几何草稿','黄昏 · 暮野','青绿 · 潜庭','原景 · 暗林']
run(__dirname,names,{}).then(()=>{
 if(process.argv.includes('--export'))return require('./tangent.cjs')()
}).catch(e=>{console.error(e);process.exitCode=1})
