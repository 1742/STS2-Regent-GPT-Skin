// The art board is 1280 x 720. Rasterize the drawing at 1.5x for release.
import {createRequire} from 'node:module';
const lib=createRequire(import.meta.url)('../../../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
export const {createCanvas,ImageData,loadImage,Path2D}=lib;
export const W=1280,H=720,X=682,Y=354,S=process.argv.includes('--draft')?1:1.5;
export const {sin,cos,exp,hypot,sqrt,PI}=Math,TAU=2*PI;
export const mix=(x,y,t)=>x+(y-x)*t, sat=x=>x<0?0:x>1?1:x;
export function ease(t,a,b){const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
export function seq(f,keys){
 const j=keys.findIndex(k=>k[0]>=f);
 if(j<0)return keys.at(-1).slice(1);
 if(!j)return keys[0].slice(1);
 const a=keys[j-1],b=keys[j];
 return a.slice(1).map((x,i)=>mix(x,b[i+1],(f-a[0])/(b[0]-a[0])));
}
export const hash=n=>{let x=Math.imul((n|0)^0x35890,0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296};
export const colors={void:'#07060d',ink:'#100b23',night:'#211440',indigo:'#342078',violet:'#6440e2',petal:'#a899ff',light:'#ede9ff',gold:'#ffba32',wheat:'#ffe687',paper:'#fff7e4',white:'#fffffc'};
export function sheet(w=W,h=H,s=S){
 const c=createCanvas(Math.round(s*w),Math.round(s*h)),g=c.getContext('2d');
 g.scale(s,s);g.imageSmoothingQuality='high';
 return [c,g];
}
export function field(g,color){g.fillStyle=color;g.fillRect(0,0,W,H)}
export function frame(g,x,y,a=0,s=1,h=s){
 g.save();g.translate(x,y);if(a)g.rotate(a);if(s!==1||h!==1)g.scale(s,h);
}
export function paint(g,col,weight=0){
 if(weight){g.strokeStyle=col;g.lineWidth=weight;g.stroke()}else{g.fillStyle=col;g.fill()}
}
export function lines(g,xy,color,weight=0,close=false){
 g.beginPath();g.moveTo(xy[0],xy[1]);
 for(let k=2;k<xy.length;k+=2)g.lineTo(xy[k],xy[k+1]);
 if(close||!weight)g.closePath();if(color)paint(g,color,weight);
}
export function oval(g,x,y,w,h,col,l=0,a=0,start=0,end=TAU){
 g.beginPath();g.ellipse(x,y,w,h,a,start,end);if(col)paint(g,col,l);
}
export function disc(g,x,y,r,col,l=0){
 if(r<=0)return;
 g.beginPath();g.arc(x,y,r,0,TAU);if(col)paint(g,col,l);
}
export function cut(g,path,col,l=0){
 const p=typeof path==='string'?new Path2D(path):path;
 if(l){g.strokeStyle=col;g.lineWidth=l;g.stroke(p)}
 else{g.fillStyle=col;g.fill(p)}
}
export function star(g,x,y,w,h,col,a=0,fat=.16){
 if(w<=0||h<=0)return;
 frame(g,x,y,a,w,h);
 const b=fat,k=b*.15;
 g.beginPath();g.moveTo(1,0);
 g.bezierCurveTo(b,k,k,b,0,1);g.bezierCurveTo(-k,b,-b,k,-1,0);
 g.bezierCurveTo(-b,-k,-k,-b,0,-1);g.bezierCurveTo(k,-b,b,-k,1,0);
 g.fillStyle=col;g.fill();g.restore();
}
export function flare(g,x,y,w,h,c,alpha=1){
 frame(g,x,y,0,w,h);
 const grad=g.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,c);grad.addColorStop(.2,c+'79');grad.addColorStop(.54,c+'20');grad.addColorStop(1,c+'00');
 g.globalCompositeOperation='screen';g.globalAlpha*=sat(alpha);g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
}
export function moon(g,x,y,r,t,col,angle=0){
 // t from -1 to 1: waxing through full to waning.
 if(r<=0||Math.abs(t)>=1)return;
 frame(g,x,y,angle,r*(t<0?1:-1),r);
 g.beginPath();g.arc(0,0,1,PI*.5,PI*1.5);
 const q=1-2*Math.abs(t);
 g.bezierCurveTo(1.333*q,-1,1.333*q,1,0,1);g.closePath();paint(g,col);g.restore()
}
export function inkRGB(col){return col.slice(1).match(/../g).map(p=>parseInt(p,16))}
export function transformPixels(img,fn){
 const w=img.width,h=img.height,c=createCanvas(w,h),g=c.getContext('2d');
 g.drawImage(img,0,0);
 const data=g.getImageData(0,0,w,h),d=data.data;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4)fn(d,i,x,y);
 g.putImageData(data,0,0);
 return c;
}
export function print(g,img,x,y,w,h,a=0,alpha=1,cx=.5,cy=.5){
 if(alpha<=0||w<=0||h<=0)return;
 frame(g,x,y,a);g.globalAlpha*=sat(alpha);
 g.drawImage(img,-w*cx,-h*cy,w,h);g.restore()
}
export function halftone(w,h,spacing,angle,ink,amount){
 const [c,g]=sheet(w,h),s=spacing,co=cos(angle)*s,si=sin(angle)*s;
 const edge=Math.ceil(hypot(w,h)/s*.51)+1;
 g.fillStyle=ink;
 for(let j=-edge;j<=edge;j++){
   g.beginPath();
   for(let i=-edge;i<=edge;i++){
     const x=w/2+i*co-j*si,y=h/2+i*si+j*co;
     if(x<-s||x>w+s||y<-s||y>h+s)continue;
     const r=s*amount(x,y,i,j);if(r<.25)continue;
     g.moveTo(x+r,y);g.arc(x,y,r,0,TAU);
   }
   g.fill()
 }
 return c
}
