// zephyr only. Measured residual movement at peak pitch, in delivered 1080p pixels.
// Correct on the green plate, before the outline, moving chart and caption are added.
import {P,Q,mix} from '../eclipse/cine.mjs';
const pitch = [0,0,0,0,.035,.065,.19,.22,.40,.45,.66,.70,.87,.91,1,1,.87,.84,.65,.60,.42,.39,.20,.18,.04,0];
const xMarks=[660,864,1020,1150,1250,1340,1430,1510];
const yMarks=[0,100,199,321,415,515,590,650,790,920];
// Tip of each horn, roots, brooch, eye line, mouth, chin, collar and shoulder.
// Clamp the correction to zero before it reaches the palm or the trailing locks.
const dx=[
 [0,8,8,7,10,10,4,0],
 [0,9,8,6,10,10,4,0],
 [0,8,6,4,9,12,5,0],
 [0,5,5,2,2,7,3,0],
 [0,3,4,0,0,0,0,0],
 [0,1,1,-2,-3,-3,-1,0],
 [0,0,0,-3,-4,-4,-1,0],
 [0,0,0,-2,-2,-2,0,0],
 [0,0,0,-1,-1,0,0,0],
 [0,0,0,0,0,0,0,0]
];
const dy=[
 [0,-10,-10,-9,-9,-9,-6,0],
 [0,-11,-9,-8,-9,-8,-4,0],
 [0,-3,0,2,4,7,4,0],
 [0,1,8,16,15,14,7,0],
 [0,0,10,19,18,17,8,0],
 [0,0,7,17,18,17,8,0],
 [0,0,4,13,15,14,6,0],
 [0,0,2,5,6,6,2,0],
 [0,0,0,2,2,1,0,0],
 [0,0,0,0,0,0,0,0]
];
const zoom=1.051;
function axis(marks,index,offset){
 const u=Math.max(marks[0],Math.min(marks.at(-1),index*zoom+offset));
 const i=Math.max(0,marks.findIndex(m=>m>=u)-1);
 return [i,(u-marks[i])/(marks[i+1]-marks[i])];
}
function sample(rows,i,j,u,v){
 return mix(mix(rows[j][i],rows[j][i+1],u),mix(rows[j+1][i],rows[j+1][i+1],u),v)/zoom;
}
let correction;
function lookup(){
 if(P!==1920||Q!==1080)throw Error('The zephyr tracks require --hd');
 const map=new Float32Array(P*Q*2);
 const cols=Array.from({length:P},(_,x)=>axis(xMarks,x,1.5*(16+739*(1-zoom))));
 for(let y=1;y<920;y++){
  const [j,v]=axis(yMarks,y,1.5*(-11+354*(1-zoom)));
  for(let x=650;x<1500;x++){
   const [i,u]=cols[x],k=(y*P+x)*2;
   map[k]=sample(dx,i,j,u,v);map[k+1]=sample(dy,i,j,u,v);
  }
 }
 return map;
}
export function steady(plate,t){
 const w=pitch[t]??0;
 if(!w)return;
 const map=correction??=lookup();
 const g=plate.getContext('2d'),img=g.getImageData(0,0,P,Q),data=img.data;
 const original=data.slice();
 for(let y=1;y<920;y++)for(let x=650;x<1500;x++){
  const k=(y*P+x)*4;
  const a=x+w*map[k>>1],b=Math.max(0,y+w*map[(k>>1)+1]);
  const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
  for(let ch=0;ch<3;ch++){
   const p=(j*P+i)*4+ch,q=p+P*4;
   data[k+ch]=mix(mix(original[p],original[p+4],u),mix(original[q],original[q+4],u),v);
  }
 }
 g.putImageData(img,0,0);
}
