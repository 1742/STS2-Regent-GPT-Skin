// Pull ink separations from the original prints. Paint and paper remain
// separate so they can expose, slide and go out of register independently.
import {loadImage,sheet,colors as p,sat,mix,inkRGB,transformPixels,PI,sin,cos,hash,ease,hypot,halftone} from './graphics.mjs';
import {impact} from './splice.mjs';
const v15='assets/character/execution/eclipse/v015/stills/';
export const art=(name,ver='v001')=>loadImage(impact+'/'+ver+'/art/'+name+'.png');
export const still=name=>loadImage(v15+name+'.png');

export function separate(img,col,mask){
 const [r,g,b]=inkRGB(col);
 return transformPixels(img,(d,i,x,y)=>{
   d[i+3]=Math.round(255*sat(mask(d[i],d[i+1],d[i+2],x,y)));
   d[i]=r;d[i+1]=g;d[i+2]=b;
 });
}
export function duplex(src,crop,palette,limits,period=14,hard=16){
 const [x0,y0,w,h]=crop;
 const [im,g]=sheet(w,h,1);
 g.drawImage(src,x0,y0,w,h,0,0,w,h);
 const ink=palette.map(inkRGB);
 return transformPixels(im,(d,i,x,y)=>{
   const r=d[i],v=d[i+1],b=d[i+2];
   const dots=Math.cos((x*.94+y*.342)*2*PI/period)+Math.cos((y*.94-x*.342)*2*PI/period);
   const l=.25*r+.6*v+.15*b+hard*dots*.65+(hash(x+8192*y)-.5)*8;
   let k=0;
   for(let j=0;j<limits.length;j++)k+=l>=limits[j]?1:0;
   const level=ink[k];
   for(let c=0;c<3;c++)d[i+c]=level[c];
   d[i+3]=255;
 });
}
export async function portraits(){
 const [iris,hand,pose,turn,hook]=await Promise.all(['iris','touch','dark','glance','hook'].map(still));
 const bright=[p.ink,p.violet,p.paper,p.gold],dark=[p.ink,p.indigo,p.gold,p.paper];
 const eyeBox=[43,268,1740,624];
 return {
   eye:duplex(iris,eyeBox,[p.ink,p.violet,p.paper,p.white],[89,156,214],21,19),
   eyeBW:duplex(iris,eyeBox,[p.ink,p.paper],[133],24,24),
   eyeGold:duplex(iris,eyeBox,[p.ink,p.violet,p.gold,p.paper],[89,162,196],19,15),
   hand:duplex(hand,[1305,40,505,485],dark,[120,148,182],11,12),
   moon:duplex(pose,[1280,36,554,425],bright,[97,122,183],11,12),
   hook:duplex(hook,[1250,0,620,402],dark,[95,174,215],10,15),
   look:duplex(turn,[765,119,624,465],[p.ink,p.violet,p.paper],[126,187],11,17),
   horn:duplex(pose,[113,94,773,582],[p.ink,p.violet,p.paper],[111,135],14,10)
 }
}
// The two edge-to-edge prints need bleed when the moon recedes.
// Expand the outer field along rays, leaving the central contour unchanged.
function bleed(src,cx,cy,r){
 const w=src.width,h=src.height,[input,gi]=sheet(w,h,1);
 gi.drawImage(src,0,0);
 const a=gi.getImageData(0,0,w,h).data;
 const [c,g]=sheet(w+1440,h+880,1),im=g.createImageData(c.width,c.height),d=im.data;
 for(let y=0,i=0;y<c.height;y++)for(let x=0;x<c.width;x++,i+=4){
   const dx=x-720-cx,dy=y-440-cy;
   const u=Math.max(0,hypot(dx,dy)-r-8),k=1-.555*u/(u+164);
   const sx=Math.round(cx+k*dx),sy=Math.round(cy+k*dy);
   const j=4*(Math.min(h-1,Math.max(0,sy))*w+Math.min(w-1,Math.max(0,sx)));
   d[i]=a[j];d[i+1]=a[j+1];d[i+2]=a[j+2];d[i+3]=255;
 }
 g.putImageData(im,0,0);return c;
}
export async function engravings(kind){
 const orig=await art(kind==='brush'?'brush-sun':kind==='regalia'?'sundial':'lithograph');
 const paper=kind==='brush'?orig:kind==='regalia'?bleed(orig,834,464,337):bleed(orig,817,462,309);
 if(kind==='brush'){
   return {cx:765,cy:510,r:297,
     out:separate(paper,p.gold,r=>(r-8)/231),
     hot:separate(paper,p.paper,(r,g,b,x,y)=>((r-20)/229)*mix(.23,1,ease(hypot(x-765,y-510),530,317))),
     black:separate(paper,p.ink,r=>(r-8)/229)};
 }
 if(kind==='regalia'){
   return {cx:1554,cy:904,r:269,
     gold:separate(paper,'#ffc253',(r,g,b)=>Math.min(r/231,(r-b)*.006)),
     violet:separate(paper,'#5941c4',(r,g,b)=>(b-g-2)/114),
     white:separate(paper,p.paper,(r,g,b)=>Math.min(r,g,b)/249)};
 }
 const dyed=transformPixels(paper,(d,i,x,y)=>{
   const r=d[i],g=d[i+1],b=d[i+2],m=sat((b-g)/124);
   d[i]=mix(r,b*.41,m);d[i+1]=mix(g,b*.24,m);d[i+2]=mix(b,b*1.12,m);d[i+3]=255;
 });
 return {cx:1537,cy:902,r:297,dyed,
  dust:separate(paper,'#fff1ae',(r,g,b,x,y)=>((g-6)/244)*ease(hypot(x-1537,y-902),520,316)),
  stars:separate(paper,p.paper,(r,g,b)=>Math.min(r,b,g)/250)};
}
export async function burstPlates(){
 const [tear,broad]=await Promise.all([art('tear'),art('broadside')]);
 const chip=(r,g,b)=>sat((247-g)/233);
 const rays=separate(tear,p.void,chip);
 const pale=separate(tear,p.white,chip);
 const purple=separate(tear,p.violet,chip);
 const black=separate(broad,p.ink,(r,g,b)=>(120-Math.max(b,g))/73);
 const mid=separate(broad,p.violet,(r,g,b)=>(b-g-6)/194);
 const gold=separate(broad,p.gold,(r,g,b)=>(r-b-8)/195);
 const tube=transformPixels(broad,(d,i)=>{
   const m=sat((d[i+2]-d[i+1]-5)/170);
   d[i]=mix(d[i],d[i+2]*.355,m);d[i+1]=mix(d[i+1],d[i+2]*.225,m);
 });
 return {rays,pale,purple,black,mid,gold,tube};
}
export async function plates(kind){
 const [sun,tiles,burst]=await Promise.all([engravings(kind),portraits(),burstPlates()]);
 // Retain the screen across the positive and negative impressions.
 const density=(x,y)=>.64*ease(hypot((x-838)*.83,y-437),78,783);
 const screen=halftone(1600,940,13,.36,p.violet,density);
 const counter=halftone(1600,940,13,.36,p.paper,density);
 return {sun,tiles,burst,screen,counter}
}
