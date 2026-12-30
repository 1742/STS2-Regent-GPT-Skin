const run=require('../forms-v001/check.cjs')
run(__dirname,['E','E2','E3','E4'],'SL').catch(e=>{console.error(e);process.exitCode=1})
