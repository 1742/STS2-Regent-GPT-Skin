const run=require('../forms-v001/check.cjs')
run(__dirname,'EFGH','STD').catch(e=>{console.error(e);process.exitCode=1})
