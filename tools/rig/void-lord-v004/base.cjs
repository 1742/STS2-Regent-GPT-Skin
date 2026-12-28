// Node 26. The script reads local references and writes only versioned preview assets.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'../../..'),here=(...s)=>path.join(root,...s)
// Isolated reconstructions can supply the two existing module directories through NODE_PATH.
function dependency(folder,name){
 const dep=here('.godot',folder,'node_modules',name)
 return require(fs.existsSync(dep)?dep:name)
}
const {createCanvas,loadImage,Path2D}=dependency('rig-analysis','@napi-rs/canvas')
const A='assets/character/lord/void/v004',D='design/character/void-lord/v004',B='build/void-lord-silhouette-v004'
const art=(...s)=>here(A,...s),pub=(...s)=>here(D,...s),tmp=(...s)=>here(B,...s)
function dir(f){fs.mkdirSync(path.dirname(f),{recursive:true});return f}
function write(f,data){fs.writeFileSync(dir(f),data)}
function save(f,c){write(f,c.toBuffer('image/png'))}
function json(f,d){write(f,JSON.stringify(d,null,2)+'\n')}
function read(f){return JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))}
function sha(f){return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}
function ctx(w=1280,h=720){
 const g=createCanvas(w,h).getContext('2d')
 g.imageSmoothingEnabled=false;return g
}
async function load(f){const im=await loadImage(f),g=ctx(im.width,im.height);g.drawImage(im,0,0);return g}
function crop(c,x,y,w,h){const g=ctx(w,h);g.drawImage(c,x,y,w,h,0,0,w,h);return g.canvas}
function pixels(g){return g.getImageData(0,0,g.canvas.width,g.canvas.height).data}
function bounds(data,w,[x,y,r,b],test){
 let L=r,T=b,R=-1,B=-1,count=0
 for(let j=y;j<b;j++)for(let i=x;i<r;i++){
  const k=(j*w+i)*4
  if(!test(data[k],data[k+1],data[k+2],data[k+3],i,j))continue
  L=Math.min(L,i);R=Math.max(R,i);T=Math.min(T,j);B=Math.max(B,j);count++
 }
 return count?{L,T,R,B,width:R-L+1,height:B-T+1,count}:null
}
function im(...args){return execFileSync('magick',args.map(String),{encoding:'utf8',windowsHide:true})}
module.exports={fs,path,execFileSync,createCanvas,loadImage,Path2D,root,here,A,D,B,art,pub,tmp,dir,write,save,json,read,sha,ctx,load,crop,pixels,bounds,im,dependency}
