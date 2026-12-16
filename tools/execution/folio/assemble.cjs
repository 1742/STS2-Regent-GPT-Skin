// Run at the repository root. Exact 16:9 flats and a print to put beside v002.
const fs=require('node:fs'),run=require('node:child_process').execFileSync
const dir=process.env.FOLIO_OUT||'assets/character/execution/dawn/v292/'
const set=['F021c','F048d','F070d','F112c']
const paths=set.map(k=>dir+'plates/'+k+'.png')
fs.mkdirSync(dir+'keys',{recursive:true})
const mag=(...cmd)=>run('magick',cmd)
for(const [i,path] of paths.entries())mag(path,'-background','#14cc95','-alpha','remove','-alpha','off','-strip',dir+'keys/'+set[i].slice(0,4)+'.png')
for(const c of ['white','#232032'])mag('montage',...paths,'-background',c,'-geometry','1088x612+6+6','-tile','2x2','-alpha','remove','-quality','98',dir+(c==='white'?'overview.jpg':'night.jpg'))
mag('design/character/v002.png','-resize','2200x','-background','white','-splice','0x14',dir+'overview.jpg','-append','-quality','96',dir+'sheet.jpg')
const ref=['study/face','plates/F021c','plates/F048d','plates/F070d'],window=['620x465+5+0','726x545+636+12','738x554+510+81','545x409+477+41']
mag('montage',...ref.flatMap((f,i)=>['(',dir+f+'.png','-crop',window[i],'+repage',')']),'-geometry','760x570+4+4','-background','white','-alpha','remove','-tile','2x2','-quality','97',dir+'faces.jpg')
