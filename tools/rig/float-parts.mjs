// Work on a separate atlas. Coordinates are in the half-size setup pose.
import fs from 'node:fs';
import {regaliaAtlas} from './float-regalia.mjs';
export async function prepare(base,out,json,{createCanvas:C,loadImage,Path2D},repair=false,regalia=false){
 // Release the strands previously pinned behind the hanging arm. The setup
 // matrices in v023 are translations, so rebinding preserves setup positions.
 const origins=[],ids={};
 for(const [i,b] of json.bones.entries()){
  const [x,y]=b.parent?origins[ids[b.parent]]:[0,0];
  ids[b.name]=i;origins.push([x+(b.x||0),y+(b.y||0)]);
 }
 const hair=json.skins[0].attachments.hair.hair,v=hair.vertices,weights=[];
 const chain=['head','hair1','hair2','hair3','hair4'],stops=[147,216,294,372,470];
 for(let i=0;i<v.length;){
  let x=0,y=0;
  for(let n=v[i++];n>0;n--){
   const [u,w]=origins[v[i++]],px=v[i++],py=v[i++],a=v[i++];
   x+=(px+u)*a;y+=(py+w)*a;
  }
  const h=786-y/2;let k=0;while(k<3&&h>stops[k+1])k++;
  const t=Math.min(1,Math.max(0,(h-stops[k])/(stops[k+1]-stops[k])));
  weights.push(t===0||t===1?1:2);
  for(const [name,a] of [[chain[k],1-t],[chain[k+1],t]])if(a){
   const id=ids[name],[u,w]=origins[id];weights.push(id,x-u,y-w,a);
  }
 }
 hair.vertices=weights;
 if(regalia){
  return regaliaAtlas(base,out,json,origins,ids,{C,loadImage,Path2D});
 }
 const src=await loadImage(base+'.png'),c=C(2048,2110),g=c.getContext('2d');
 g.drawImage(src,0,0);
 let atlas=fs.readFileSync(base+'.atlas','utf8').replace('2048,1565','2048,2110').trimEnd()+'\n';
 const fill=(col,d)=>{g.fillStyle=col;g.fill(new Path2D(d))};
 function part(name,x,y,paint){
  const [a,b,w,h]=atlas.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
  g.save();g.beginPath();g.rect(a,b,w,h);g.clip();g.translate(a-2*x,b-2*y);g.scale(2,2);paint();g.restore();
 }
 function region(name,parent,before,x,y,w,h,px,py,ox,oy,paint){
  atlas+=name+'\nbounds:'+ [px,py,w*2,h*2].join(',')+'\n';
  json.slots.splice(json.slots.findIndex(a=>a.name===before),0,{name,bone:parent,attachment:name});
  json.skins[0].attachments[name]={[name]:{type:'region',x:2*(x+w/2-ox),y:2*(oy-y-h/2),width:w*2,height:h*2}};
  g.save();g.translate(px,py);g.scale(2,2);g.translate(-x,-y);g.beginPath();g.rect(x,y,w,h);g.clip();paint();g.restore();
 }
 region('toe','near_foot','near_boot',244,744,30,45,12,1580,243,705,()=>{
  g.drawImage(src,5+2*(244-198),5+2*(744-348.5),60,90,244,744,30,45);
 });
 region('under_hair','hip','tail',148,205,142,257,100,1577,302,346,()=>{
  fill('#b09cbb','M263 211 Q236 251 205 319 Q191 406 155 452 Q226 406 264 333 L282 229Z');
  fill('#c5afce','M249 256 Q235 328 173 424 Q226 363 249 320Z');
 });
 region('fold','hip','left_panel',185,348,170,165,400,1580,302,346,()=>{
  fill('#fae9de','M252 363 L347 370 320 508 212 486 193 508Z');
  fill('#b59fba','M250 365 L270 370 197 497Z');
 });
 region('tail_root','tail1','lining',175,398,95,98,760,1580,197,484,()=>{
  fill('#b29dbb','M180 486 Q216 432 267 409 L255 451 205 495Z');
  fill('#d7c8df','M190 477 Q221 437 260 417 L211 470Z');
 });
 part('tail',67.5,445.5,()=>{
  fill('#b39cba','M191 478 L218 446 234 446 215 497 194 502Z');
  fill('#d6c7df','M192 476 L217 450 203 482 185 494Z');
 });
 part('lining',198,348.5,()=>{
  g.clearRect(198,744,80,45);g.clearRect(198,405,32,83);
  fill('#382c41','M250 445 L342 402 330 587 313 705 263 718 232 641Z');
  fill('#49364c','M255 581 L309 569 310 709 254 719Z');
  fill('#fae9de','M289 655l2 7 6 2 -6 2 -2 7 -2 -7 -6 -2 6 -2Z');
 });
 part('near_boot',223.5,688,()=>{g.globalCompositeOperation='destination-over';fill('#49344b','M233 747 L249 747 256 776 239 780Z')});
 part('near_leg',227.5,622,()=>{g.clearRect(226,620,44,290);fill('#ffdbce','M233 649 L259 627 251 706 233 706Z')});
 const leg=json.slots.splice(json.slots.findIndex(a=>a.name==='near_leg'),1)[0];
 json.slots.splice(json.slots.findIndex(a=>a.name==='left_panel'),0,leg);
 part('hair',76,138,()=>{
  g.globalCompositeOperation='destination-out';fill('#fff','M203 387 L258 362 270 489 176 489 196 453Z');
  g.globalCompositeOperation='destination-over';fill('#b09cbb','M211 305 L272 248 249 364 196 452 163 450Z');
 });
 part('left_panel',135,368.5,()=>{
  g.globalCompositeOperation='destination-out';fill('#fff','M138 370 L240 370 202 456 163 498 137 500Z');
  g.globalCompositeOperation='source-over';fill('#fae9de','M252 380 L266 380 221 481 182 509Z');
 });
 part('near_upper',237,224,()=>{
  g.clearRect(235,223,52,120);fill('#392c41','M246 243 Q258 220 280 240 L260 331 237 328Z');
 });
 part('far_sleeve',352.5,294,()=>{
  g.clearRect(350,293,70,55);fill('#392d41','M353 311 L410 294 417 320 362 344 Q351 338 353 311Z');
 });
 part('far_cuff',388.5,283.5,()=>{
  g.clearRect(388,282,58,66);fill('#fae9de','M391 300 L425 284 440 331 408 343 Q392 334 391 300Z');
  fill('#c6aec4','M425 284 Q446 307 440 331 Q416 318 425 284Z');
 });
 part('far_hand',420,267.5,()=>{
  g.globalCompositeOperation='destination-out';fill('#fff','M420 268 H444 L420 307Z');
 });
 if(repair){
  // The old panel contained a rectangular piece of lining over the shin.
  // Keep the diagonal hem on the skirt and the entire calf on the leg.
  part('left_panel',135,368.5,()=>{
   g.globalCompositeOperation='destination-out';
   fill('#fff','M198 685 L293 624 303 770 190 770Z');
   g.globalCompositeOperation='source-over';
   fill('#fae9de','M210 667 L276 619 292 624 211 677Z');
   fill('#fae9de','M183 688 L213 665 190 754 169 731Z');
  });
  part('near_leg',227.5,622,()=>{
   g.clearRect(227,621,42,96);
   fill('#ffdbce','M229 623 L261 623 Q254 669 252 704 L233 704 Q231 665 229 623Z');
  });
  region('inner_hem','hip','near_leg',180,604,101,126,1250,1580,302,346,()=>{
   fill('#49364e','M210 606 L278 606 272 712 186 726Z');
   fill('#392e42','M210 606 L239 606 207 722 186 726Z');
  });
  // Remove the baked sleeve and its dark outline from the moving bodice.
  // Anchor the exposed lock behind the side seam.
  part('bodice',240.5,172,()=>{
   g.globalCompositeOperation='destination-out';
   fill('#fff','M239 215 L250 215 Q292 267 293 312 Q295 330 273 355 L240 391Z');
  });
  region('side_lock','hip','bodice',193,230,112,173,1000,1580,302,346,()=>{
   fill('#b09cbb','M275 236 C288 291 237 335 205 398 Q251 367 284 334 Q310 297 285 244Z');
   fill('#c3aecb','M278 252 C284 298 247 347 217 384 Q267 348 284 311 Q292 288 278 252Z');
  });
 }
 fs.writeFileSync(out+'.png',c.toBuffer('image/png'));fs.writeFileSync(out+'.atlas',atlas);
 return atlas;
}
