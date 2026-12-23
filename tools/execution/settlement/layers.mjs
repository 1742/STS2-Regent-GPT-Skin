import {C,W,H,root,take,usePlates,lens} from '../astra/eclipse/cine.mjs'
import {keyed} from '../astra/eclipse/matte.mjs'
import {backdrop} from '../astra/eclipse/print.mjs'
import {steady} from '../astra/settlement/steady.mjs'
import fs from 'node:fs'

if (!process.argv.includes('--hd')) throw Error('Use --hd')
const {settings}=JSON.parse(fs.readFileSync(root+'/cut/cut.json'))
usePlates(settings.plates)
const compact=process.argv.includes('--compact')
const idle=take('v008',settings.end.rest,56)
const fg=C(W,H),bg=C(W,H),actor=C(W,H)
for(let j=0;j<54;j++){
 const t=settings.end.cycle?.[j]??j,src=idle(t)
 steady(src,t)
 for(const c of [fg,actor]) c.getContext('2d').clearRect(0,0,W,H)
 actor.getContext('2d').drawImage(keyed(src,{cool:.006,outline:.54}),0,0,W,H)
 lens(fg.getContext('2d'),actor,1.051,739,354,0,16,-11)
 backdrop(bg.getContext('2d'),32+j,Math.PI*2*j/54,{graphics:true})
 if(compact) fs.writeFileSync(process.argv[2]+'/astra-'+j+'.rgba',bg.data())
 else fs.writeFileSync(process.argv[2]+'/astra-'+j+'.jpg',bg.toBuffer('image/jpeg',95))
 fs.writeFileSync(process.argv[2]+'/astra-'+j+'.webp',fg.toBuffer('image/webp',compact?84:94))
}
