// Fixed crops used as GPT Image references (no source changes).
const {execFileSync}=require('node:child_process')
const D='assets/character/execution/dawn/', V=D+'v299/'
function crop(src,box,width,name){
  execFileSync('magick',[src,'-crop',box,'+repage','-resize',String(width),'-strip',V+'study/'+name+'.png'])
}
crop(V+'raw/F092a.png','384x216+90+660',1152,'palmA')
crop(D+'v293/reference/green/F021.png','912x513+752+0',1368,'face')
crop(D+'v293/reference/green/F000.png','560x315+394+100',1120,'reach')
