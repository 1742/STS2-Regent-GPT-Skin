import fs from 'node:fs'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {createCanvas,loadImage}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas')
const root='assets/vfx/execution',dir=root+'/closeup/v001',ff='.godot/rig-analysis/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const pics={}
for(const k of 'ABC')pics[k]=await loadImage(dir+'/'+k+'.png')
// Editorial timing tests. Only the virtual camera moves in the close shots.
// Each entry specifies panel, frames, initial/final zoom and framing anchor.
const edits={
 A:[['A1',35,1,1.06,.51,.48],['A2',29,1,1.1,.53,.54],['A3',25,1.04,1.12,.5,.55],['A4',34,1.06,1,.5,.51]],
 B:[['B1',34,1,1.06,.61,.44],['B2',29,1.03,1.1,.46,.41],['B3',36,1.05,1,.39,.55],['B4',24,1.17,1,.74,.43]],
 C:[['C1',35,1,1.25,1,0],['C2',29,1.14,1,.53,.5],['C3',34,1.09,1,.49,.48],['C4',25,1,1.13,.37,.55]],
 D:[['B1',34,1,1.1,.72,.44],['C2',23,1.12,1,.53,.5],['A2',26,1,1.09,.5,.54],['B3',31,1.06,1,.4,.54],['B4',21,1.16,1,.74,.43]]
}
const w=1280,h=720,c=createCanvas(w,h),g=c.getContext('2d'),board=createCanvas(1600,675),b=board.getContext('2d')
g.imageSmoothingQuality='high'
for(const [key,shots] of Object.entries(edits)){
 const n=shots.reduce((a,s)=>a+s[1],0)
 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1280x720','-r','30','-i','pipe:0','-i',root+'/pose/v004/scene.mp4','-filter_complex','[0:v]format=yuv420p,setsar=1[a];[1:v]scale=1280:720,setsar=1[b];[a][b]concat=n=2:v=1:a=0[out]','-map','[out]','-c:v','libx264','-crf','16','-movflags','+faststart',dir+'/'+key+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'exit')
 for(const [id,frames,start,end,ax,ay] of shots){
  const im=pics[id[0]],i=Number(id[1])-1,cw=im.width/2,ch=im.height/2
  const sw=Math.min(cw-12,(ch-12)*16/9),sh=sw*9/16
  for(let j=0;j<frames;j++){
   const t=j/(frames-1),z=start+(end-start)*t*t*(3-2*t)
   const x=i%2*cw+(cw-sw)/2+ax*sw*(1-1/z),y=Math.floor(i/2)*ch+(ch-sh)/2+ay*sh*(1-1/z)
   g.drawImage(im,x,y,sw/z,sh/z,0,0,w,h)
   if(key!=='D'&&j===Math.floor(frames/2))b.drawImage(c,i*400,'ABC'.indexOf(key)*225,400,225)
   if(!proc.stdin.write(c.data()))await once(proc.stdin,'drain')
  }
 }
 proc.stdin.end();if((await done)[0])throw Error(key)
 console.log(key,n+156)
}
fs.writeFileSync(dir+'/compare.jpg',board.toBuffer('image/jpeg',95))
