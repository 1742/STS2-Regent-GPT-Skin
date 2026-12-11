import fs from 'node:fs';

// Patch only the death atlas. Traces use the 512 x 768 v017 setup view.
export async function regaliaAtlas(base,out,json,origins,ids,{C,loadImage,Path2D}){
 const src=await loadImage(base+'.png'),c=C(src.width,src.height+570),g=c.getContext('2d');
 g.drawImage(src,0,0);
 let atlas=fs.readFileSync(base+'.atlas','utf8').trimEnd().replace(/^size:.*$/m,'size:'+c.width+','+c.height)+'\n';
 const skin=json.skins[0].attachments;
 function tint(color,path){g.fillStyle=color;g.fill(new Path2D(path))}
 function part(name,draw){
  const [u,v,w,h]=atlas.split('\n'+name+'\nbounds:')[1].split('\n')[0].split(',').map(Number);
  const a=skin[name][name].vertices,o=origins[a[1]];
  const x=300+(o[0]+a[2])/2,y=762-(o[1]+a[3])/2;
  g.save();g.beginPath();g.rect(u,v,w,h);g.clip();g.translate(u-2*x,v-2*y);g.scale(2,2);draw();g.restore();
 }
 function backing(name,parent,before,x,y,w,h,u,v,draw){
  const [ox,oy]=origins[ids[parent]];
  atlas+=name+'\nbounds:'+ [u,v,w*2,h*2].join(',')+'\n';
  json.slots.splice(json.slots.findIndex(s=>s.name===before),0,{name,bone:parent,attachment:name});
  skin[name]={[name]:{type:'region',x:2*(x+w/2-300)-ox,y:2*(762-y-h/2)-oy,width:w*2,height:h*2}};
  g.save();g.translate(u,v);g.scale(2,2);g.translate(-x,-y);g.beginPath();g.rect(x,y,w,h);g.clip();draw();g.restore();
 }
 const row=src.height+4;
 backing('under_sleeve','far_upper','bodice',303,209,71,111,4,row,()=>{
  tint('#4c406c','M307 223Q318 211 333 218Q348 239 354 269L361 294Q354 311 337 310L323 294 316 266Z');
  tint('#73618c','M311 228Q317 215 325 219L332 254 326 280Q316 257 311 228Z');
 });
 backing('side_hair','hip','tail',161,211,113,257,160,row,()=>{
  tint('#ad98bd','M258 214Q278 248 254 324Q237 390 168 456Q207 391 215 333Q226 273 258 214Z');
  tint('#c2adcc','M252 247Q253 326 193 415Q220 352 227 317Z');
 });
 backing('inside_skirt','hip','lining',188,451,153,276,405,row,()=>{
  tint('#a48eae','M218 462L327 455 326 703Q298 719 251 714L192 720Z');
  tint('#b7a1bd','M236 511L302 474 277 705 244 712Z');
 });
 backing('tail_base','tail1','lining',121,428,98,115,725,row,()=>{
  tint('#b49cbe','M126 532Q150 465 195 437L215 444Q179 484 151 535Z');
  tint('#d5c1d9','M139 519Q158 473 194 448L176 478Z');
 });
 // Cover the strips of skin and wrist colour previously hidden by moving limbs.
 part('lining',()=>{
  tint('#aa95b5','M269 509L292 485 313 496 308 662 275 675 266 612Z');
  tint('#bba6c1','M204 624L238 615 234 695 207 696Z');
 });
 part('far_sleeve',()=>{
  g.globalCompositeOperation='destination-in';
  tint('#fff','M330 291L375 274 361 329 371 358 370 383 340 343Z');
 });
 part('far_upper',()=>{
  g.globalCompositeOperation='destination-in';
  tint('#fff','M337 222Q350 226 362 250L378 276Q363 284 334 293L328 284Z');
 });
 part('near_boot',()=>{
  g.globalCompositeOperation='destination-in';
  tint('#fff','M207 668L228 668 228 684 225 703 227 718 234 741Q238 753 226 761Q213 760 208 750L207 738 207 710 210 693Z');
 });
 part('far_boot',()=>{
  g.globalCompositeOperation='destination-in';
  tint('#fff','M277 663L302 661 306 681 304 700 310 712 322 725 330 734 341 744 342 754Q325 757 310 752L300 742 289 724 285 724 283 750 278 750 277 718 280 699Z');
 });
 fs.writeFileSync(out+'.png',c.toBuffer('image/png'));
 fs.writeFileSync(out+'.atlas',atlas);
 return atlas;
}
