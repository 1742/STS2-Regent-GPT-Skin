import fs from 'node:fs';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),{createCanvas}=req('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');

const render=req('../vfx/lance/mesh.cjs'),dir=process.argv[2],scale=1;
const c=createCanvas(1600,900),g=c.getContext('2d'),rows=[];
const tools=req('../vfx/celestial/starlight.js')(g,null,null,createCanvas,t=>t);
const {T,arc,cream,gold,bloom,at,poly,lilac,rand}=tools;
const {burst}=req('../vfx/lance/burst.js')(tools,null,1,null,true,null,true,true,true,true);
function save(id,x,y){
 const rgba=c.data();let l=c.width,r=-1,t=c.height,b=-1;
 for(let j=0,k=3;j<c.height;j++)for(let i=0;i<c.width;i++,k+=4){
  if(rgba[k]<2)continue;
  l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=j;
 }
 if(r<0)l=r=t=b=0;
 const w=(r-l+8)&~3,h=(b-t+8)&~3,name='lance'+id+'.sheet';
 const tile=createCanvas(w,h);
 tile.getContext('2d').drawImage(c,2-l,2-t);
 fs.writeFileSync(dir+'/'+name,tile.toBuffer('image/png'));
 rows.push([0,id,name,(l-2)/scale-x,(t-2)/scale-y,1/scale,0,w,h].join('\t'));
 g.resetTransform();g.clearRect(0,0,c.width,c.height)
}

for(let i=0;i<48;i++){
 const a=T*i/48,img=render(createCanvas,a);
 g.translate(1000,450);
 req('../vfx/lance/wake.js')(tools,()=>g.drawImage(img,-366,-46,370,92),false,true)((a+2.6)%T,.25,a,1);
 save(i,1000,450);
 g.translate(800,450);
 bloom(0,0,65,70,gold,.47);
 g.save();g.scale(.35,1);arc(22,cream,4);
 for(let j=0;j<4;j++)arc(29,j%2?lilac:gold,3,a+j*T/4,a+j*T/4+1.13);
 g.restore();
 for(let j=0;j<28;j++){
  const z=(i/48+rand(j))%1,b=a+j*2.4-z*1.8,R=19+62*z;
  at(R*Math.cos(b)*.42-36*z,R*Math.sin(b),b+Math.PI/2,Math.sin(Math.PI*z),()=>poly([[-11,0],[0,-2],[5,0],[0,1]],j%2?cream:lilac))
 }
 save(100+i,800,450)
}
for(const final of [false,true])for(let i=0;i<25;i++){
 g.translate(800,450);burst(i*25,final,0);save((final?300:200)+i,800,450)
}
fs.writeFileSync(dir+'/lance.tsv',rows.join('\n')+'\n');
