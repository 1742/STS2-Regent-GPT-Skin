// node tools/rig/lord-study/review.mjs <chain run> <ten-motion run>
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const req=createRequire(import.meta.url)
const ff=req.resolve('../../../.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe')
const dest='build/lord-live/',fps=40
const labels={strike:'打击',guard:'翻掌',hurt:'受击',skill:'施法',command:'号令',dispatch:'遣使',power:'能力',powerBody:'展翼',sweep:'君王之剑',death:'死亡'}
const round=n=>Math.round(n*1000)/1000
function review(folder,id){
 const dir=folder+'/',chain=id==='chain'
 const lines=file=>fs.readFileSync(dir+file,'utf8').trim().split(/\r?\n/)
 const rows=lines('lord.csv').slice(1).map(line=>line.split(','))
 const joints=lines('joints.csv').map(line=>line.split(',').map(Number))
 const motion=lines('motions.csv').slice(1).map(line=>line.split(','))
 const N=rows.length
 assert.equal(joints.length,N)
 assert.equal(motion.length,N)
 const events=[]
 for(let i=0;i<N;i++){
  const name=rows[i][2]==='recoil'?'hurt':rows[i][2]
  if(!labels[name])continue
  const same=events.at(-1)?.id===name&&events.at(-1).end===i-1&&(name==='hurt'||+motion[i][4]>=+motion[i-1][4])
  if(same)events.at(-1).end=i
  else events.push({id:name,at:i,end:i,label:labels[name]})
 }
 const find=(name,n=0)=>events.filter(e=>e.id===name).at(n)
 const loops=[]
 function loop(a,b,label){loops.push([Math.max(0,a.at-10),Math.min(N-2,b.end+8),label])}
 if(chain){
  loop(events[0],find('guard'),'打击 → 施法 → 翻掌')
  loop(find('powerBody'),find('hurt',1),'展翼与受击')
  loop(find('strike',1),find('strike',3),'三连打击')
  loop(find('skill',1),find('skill',3),'三连施法')
  loop(find('guard',1),find('hurt',-1),'攻防切换与受击')
  loop(find('command'),find('dispatch'),'号令 → 遣使')
 }else{
  loop(find('power'),find('sweep'),'能力 → 君王之剑')
  loop(find('command'),find('dispatch'),'号令 → 遣使')
  loop(find('hurt',-1),find('death'),'受击 → 死亡')
 }
 const battle={clock:joints.map(a=>a[0])}
 // Local marker positions were projected through the live 1920 x 1080 canvas.
 const tracks=joints.map(a=>Array.from({length:16},(_,k)=>[round(a[1+2*k]/1.5),round(a[2+2*k]/1.5)]))
 const clip={fps,N,events,tracks,phase:0,battle}
 const buttons=loops.map(([a,b,label])=>'<button data-range="'+a+','+b+'">'+label+'</button>').join('')
 const html=fs.readFileSync(new URL('flow.html',import.meta.url),'utf8')
  .replaceAll('连续动作衔接',chain?'实机连续出牌':'实机全动作')
  .replace(/<section id="joins">.*?<\/section>/,'<section id="joins"><b>衔接循环</b>'+buttons+'<button data-range="">整段</button></section>')
  .replace('src="flow.mp4"','src="'+id+'.mp4"')
  .replace('>全身<','>战场<').replace('>腰胯与双腿<','>人物近景<').replace('>尾巴<','>双腿与尾巴<')
  .replace('青色为尾骨，金色为双腿','实机采样 · 紫色翼根，青色尾骨，金色双腿')
  .replace('max-width:1200px','max-width:1312px')
  .replace('</strong>','</strong><a style="color:#ffda9e" href="'+(chain?'actions.html':'index.html')+'">'+(chain?'实机全动作':'连续出牌')+' ↗</a>')
  .replace('148,324,258,194','150,315,264,198')
  .replace('{{DATA}}',JSON.stringify(clip))
 fs.writeFileSync(dest+(chain?'index':id)+'.html',html)
 const ordinary=rows.filter(row=>!['hurt','recoil','death','gone'].includes(row[2]))
 const max=(list,k)=>Math.max(...list.map(a=>+a[k]))
 const stats={id,N,seconds:+rows.at(-1)[1],maxPlantedError:max(ordinary,7),maxLengthError:max(rows,8),maxWingError:max(rows,13),
  maxTailStep:max(ordinary,10),events,loops}
 console.log(stats)
 assert(stats.maxWingError<.01&&stats.maxLengthError<.001&&stats.maxPlantedError<.01)
 fs.writeFileSync(dest+id+'.json',JSON.stringify(stats,null,2))
 for(const f of ['lord.csv','joints.csv','motions.csv','wings.csv','events.txt'])if(fs.existsSync(dir+f))fs.copyFileSync(dir+f,dest+id+'-'+f)
 if(process.argv.includes('--pages'))return
 const encode=(name,args)=>execFileSync(ff,['-loglevel','error','-y',...args,'-an','-c:v','libx264','-crf','15','-g','10','-pix_fmt','yuv420p','-movflags','+faststart',dest+name+'.mp4'],{stdio:'inherit'})
 encode(id,['-framerate',String(fps),'-i',dir+'f%05d.jpg','-frames:v',String(N)])
 const a=chain?loops[2][0]-14:0
 encode(id+'-close',['-framerate',String(fps/2),'-start_number',String(a),'-i',dir+'f%05d.jpg','-vf','crop=424:348:102:174,scale=848:696:flags=lanczos','-frames:v',String(N-a)])
}
if(process.argv[2]!=='-')review(process.argv[2],'chain')
if(process.argv[3]&&process.argv[3]!=='--pages')review(process.argv[3],'actions')
