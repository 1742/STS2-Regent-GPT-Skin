import fs from 'node:fs';
import {createRequire} from 'node:module';
import {pose} from './fall-pose.mjs';
import {pack} from './mesh.mjs';
const {createCanvas:C,loadImage,Path2D}=createRequire(import.meta.url)('../../.godot/rig-analysis/node_modules/@napi-rs/canvas');
const src='assets/character/rig/v014';
export const dir='assets/character/rig/v015',base=dir+'/export/regent-study',phase=4;
for(const sub of ['parts','export','preview'])fs.mkdirSync(dir+'/'+sub,{recursive:true});
const rig=JSON.parse(fs.readFileSync(src+'/export/regent-study.json')),die=rig.animations.die;
const skin=rig.skins[0].attachments,tracks=die.attachments.default;
const parts=[],save=(n,c)=>fs.writeFileSync(dir+'/'+n+'.png',c.toBuffer('image/png'));
const clamp=x=>Math.min(1,Math.max(0,x)),ease=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const lerp=(a,b,u)=>a+(b-a)*u,mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
const round=x=>+x.toFixed(4);
function sample(y,rows){
 let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;
 const a=rows[i-1],b=rows[i];return mix(a.slice(1),b.slice(1),(y-a[0])/(b[0]-a[0]));
}
// Coordinates are in the half-size drawing, with the ground at y=766.
// The waist follows the pelvis, the middle drops over the bent thigh and
// the free ends slide along the ground. The two ribbons settle separately.
function drape(X,Y,t,p,old,sash){
 const depth=clamp((Y-332)/425),u=ease(t,.30+.09*depth,.86+.14*depth);
 const [hx,hy]=p.torso(298,333);
 const [axis,x,y,width,slope]=sample(Y,[
  [300,308,238,559,.93,.42],[354,287,204,608,.96,.34],
  [410,266,199,644,1,.12],[466,235,173,679,1,.04],
  [526,201,127,703,.96,.16],[583,183,84,733,.93,.13],
  [646,161,36,746,.91,.07],[704,169,6,755,.88,.025],[770,186,-26,764,.8,0]
 ]);
 const d=X-axis,w=ease(Y,350,550),settle=ease(t,.78,1.18+(sash ? .09 : 0));
 const target=[x+d*width+(hx-208)*(1-depth*.42)+w*((sash?23:0)+22*(1-settle)),
  y+d*slope+(hy-593)*(1-depth*.63)+w*((sash?11:0)-27*(1-settle))];
 const q=mix(old,target,u);
 // A soft turn at the floor preserves the folds without clipping the hem.
 if(q[1]>750)q[1]=750+15*(1-Math.exp(-(q[1]-750)/15));
 return mix(old,q,ease(t,.26,.43));
}
function bend(name,fn){
 const n='join_'+name,m=skin[n][n],frames=tracks[n][n].deform;
 const [ox,oy]=name==='skirt_left'?[108,288]:name==='skirt_right'?[348,300]:[156,180];
 for(const f of frames){
  if(f.time<.26)continue;
  const p=pose(f.time);
  for(let i=0;i<m.vertices.length;i+=2){
   const X=ox+m.uvs[i]*m.width/2,Y=oy+m.uvs[i+1]*m.height/2;
   const old=[(m.vertices[i]+f.vertices[i]+600)/2,(1532-m.vertices[i+1]-f.vertices[i+1])/2];
   const [x,y]=fn(X,Y,f.time,p,old);
   f.vertices[i]=round(2*x-600-m.vertices[i]);f.vertices[i+1]=round(1532-2*y-m.vertices[i+1]);
  }
 }
}
bend('skirt_left',(x,y,t,p,q)=>drape(x,y,t,p,q,false));
bend('sash',(x,y,t,p,q)=>drape(x,y,t,p,q,true));
bend('skirt_right',(x,y,t,p,q)=>{
 const w=ease(y,415,730)*ease(t,.39,.93);
 return [q[0]-16*w+22*w*ease(t,.86,1.16),lerp(q[1],762-(1-ease(t,.77,1.12))*16,w)];
});
// Replace the old narrow backing with a dedicated pleated underskirt.
// Its mesh is drawn in the resting pose, then unfolded upward for the descent.
const fold=C(720,400),g=fold.getContext('2d');g.scale(2,2);g.translate(78,-570);
const paint=(color,d)=>{g.fillStyle=color;g.fill(new Path2D(d))};
paint('#aa97af','M177 588L251 609Q252 634 220 660L183 710 140 745 95 763 -62 763Q-33 728 32 717Q113 693 143 629Z');
paint('#44364e','M-62 763L13 734 109 710 70 744 149 721 95 763Z');
paint('#fff0e2','M177 593L241 612 186 677Q144 716 78 724L24 741 53 714Q117 691 148 628Z');
paint('#d1bfd0','M175 617L157 671 92 711 132 673Z');
paint('#f9ebdf','M-62 763Q-24 731 41 724L108 707 65 738 6 763Z');
paint('#b6a4bc','M-52 762L13 745 48 739 6 763Z');
paint('#f9ebdf','M44 762L103 737 178 702 134 742 92 763Z');
paint('#cab5c8','M44 762L125 736 92 763Z');
const m=skin.fold.fold,track=tracks.fold.fold.deform;
m.width=fold.width;m.height=fold.height;
const verts=t=>{
 const p=pose(t),[hx,hy]=p.torso(298,333),v=[];
 for(let i=0;i<m.uvs.length;i+=2){
  const X=m.uvs[i]*360-78,Y=m.uvs[i+1]*200+570,w=clamp((Y-598)/163);
  const open=ease(t,.34+.05*w,.82+.03*w),settle=ease(t,.8,1.18);
  const hang=p.fold((X-202)*.38+35*w,(Y-590)*1.87);
  const floor=[X+(hx-208)*(1-.4*w)+42*w*(1-settle),Y+(hy-593)*(1-.7*w)-3*w*(1-settle)];
  const [x,y]=mix(hang,floor,open);v.push(round(2*x-600),round(1532-2*Math.min(765,y)));
 }
 return v;
};
m.vertices=verts(0);
for(const f of track)f.vertices=verts(f.time).map((x,i)=>round(x-m.vertices[i]));
die.slots.fold.alpha=[{time:0,value:0},{time:.42,value:0},{time:.61,value:1}];
// The outer pleat turns over the raised thigh. Draw its underside and seam
// explicitly so the diamond trim can follow the bend without collapsing.
const lap=C(800,420),lg=lap.getContext('2d');lg.scale(2,2);lg.translate(78,-560);
const fill=(c,d)=>{lg.fillStyle=c;lg.fill(new Path2D(d))};
fill('#b7a5bc','M174 584L236 616 303 579Q277 624 272 664L221 690 189 718 134 743 99 763 -61 763Q-28 737 12 730L88 703Q141 666 174 584Z');
fill('#fff1e6','M174 587L230 615 302 580Q264 613 243 647L197 678 114 700Q149 655 174 587Z');
fill('#c5b2c7','M172 601L201 625 151 664 196 645 104 706Z');
fill('#45364c','M102 703Q166 678 219 665L185 708 110 744 34 746Z');
fill('#d2bed0','M299 584Q273 633 272 664L216 692 188 719 134 741 98 762 54 762 120 724 167 683Z');
fill('#fff2e6','M299 584Q269 622 266 650Q226 677 178 692L111 727 27 747 -17 762 -61 763Q-24 733 17 728L96 704Q137 682 164 656Q204 636 239 623Z');
fill('#b19db6','M-54 761Q-20 740 20 735L-2 748 28 744 -17 762Z M183 649L239 623 272 604 220 647Z');
fill('#f9eadd','M267 657L220 690 192 717 138 734 166 711 114 731 175 691Z');
fill('#97829f','M22 733Q62 713 116 700L129 686 143 690Q183 674 247 649Q192 673 144 693L132 706 116 703Q65 716 22 733Z');
fill('#fff3e7','M120 700L130 690 140 692 131 702Z');
fill('#74617f','M20 762L60 743 101 736 71 759Z');
fill('#fff0e4','M66 762L104 739 143 729 103 762Z');
// A return fold rests on the floor, with a narrow violet shadow underneath.
fill('#a997b2','M38 754Q78 742 107 717L166 701Q148 724 132 734L157 743 106 764H8Z');
fill('#fff0df','M24 762L72 747 133 720 114 737 146 743 103 762Z');
fill('#69546f','M74 759L115 740 139 744 116 745Z');
fill('#d3bed0','M94 762L124 751 106 762Z');
save('parts/lap',lap);parts.push({name:'lap',c:lap,w:lap.width,h:lap.height});
// Reuse the otherwise hidden train slot and its grid, preserving draw order.
const panel=skin.train.train;panel.path='lap';panel.width=800;panel.height=420;
function lapVertices(t){
 const p=pose(t),[hx,hy]=p.torso(298,333),[kx,ky]=p.frontThigh(0,200),v=[];
 for(let i=0;i<panel.uvs.length;i+=2){
  const X=panel.uvs[i]*400-78,Y=panel.uvs[i+1]*210+560;
  const w=clamp((Y-598)/164),k=ease(X,224,307)*(1-w),u=ease(t,.41+.07*w,.81+.045*w);
  const slide=1-ease(t,.81,1.22),hang=p.fold((X-202)*.43+32*w,(Y-590)*1.73);
  const floor=[X+(hx-208)*(1-w*.5)+k*(kx-344-hx+208)+w*42*slide,
   Y+(hy-593)*(1-w*.8)+k*(ky-581-hy+593)-w*(1-w)*76*slide];
  const [x,y]=mix(hang,floor,u);v.push(round(2*x-600),round(1532-2*Math.min(764,y)));
 }
 return v;
}
panel.vertices=lapVertices(0);
for(const f of tracks.train.train.deform)f.vertices=lapVertices(f.time).map((x,i)=>round(x-panel.vertices[i]));
die.slots.train={attachment:[{time:0,name:'train'}],alpha:[{time:0,value:0},{time:.53,value:0},{time:.60,value:1}]};
for(const n of ['join_sash','join_skirt_left']){
 const slot=die.slots[n];slot.alpha??=[{time:0,value:1}];
 slot.alpha.push({time:.59,value:1},{time:.65,value:0});
}
// The backing sits below the trim. Both slots share the root and are adjacent
// throughout the fall, so exchange their contents without changing other slots.
m.path='fold';
[skin.train,skin.fold]=[{train:m},{fold:panel}];
[tracks.train,tracks.fold]=[{train:tracks.fold.fold},{fold:tracks.train.train}];
[die.slots.train.alpha,die.slots.fold.alpha]=[die.slots.fold.alpha,die.slots.train.alpha];
// Let the dark lining fall behind the calf instead of forming a straight
// diagonal from the waist to the back foot. Leave the star embroidery free.
const lining=skin.lining.lining;
for(const f of tracks.lining.lining.deform){
 const u=ease(f.time,.38,.93);
 for(let i=0;i<lining.uvs.length;i+=2){
  const x=lining.uvs[i],y=lining.uvs[i+1],w=u*(1-ease(x,.13,.53))*ease(y,.05,.6);
  f.vertices[i]+=round(110*w);f.vertices[i+1]-=round(78*w*(1-ease(y,.72,1)));
 }
}
// The narrower hem reveals the cropped root of the original tail. Extend
// only that hidden segment, following the existing tail and pelvis anchors.
const root=C(360,144),rg=root.getContext('2d');
rg.fillStyle='#ac99b2';rg.fillRect(0,0,360,144);
rg.fillStyle='#cfbfd2';rg.fill(new Path2D('M0 0H360V60L210 110 110 77 0 101Z'));
rg.fillStyle='#efe3e8';rg.fill(new Path2D('M0 0H240L137 55 52 43 0 68Z'));
save('parts/tailBase',root);parts.push({name:'tailBase',c:root,w:360,h:144});
const anchor=skin.hair.hair;anchor.path='tailBase';anchor.width=360;anchor.height=144;
function tailRoot(t){
 const p=pose(t),v=[];
 for(let i=0;i<anchor.uvs.length;i+=2){
  const u=anchor.uvs[i],w=anchor.uvs[i+1];
  const [x,y]=mix(p.tail(130-27*w,475+69*w),p.torso(277,329+77*w),u);
  v.push(round(2*x-600),round(1532-2*(y+16*Math.sin(Math.PI*u))));
 }
 return v;
}
anchor.vertices=tailRoot(0);
for(const f of tracks.hair.hair.deform)f.vertices=tailRoot(f.time).map((x,i)=>round(x-anchor.vertices[i]));
die.slots.hair={attachment:[{time:0,name:'hair'}],alpha:[{time:0,value:0},{time:.24,value:0},{time:.4,value:1}]};
for(const frame of die.drawOrder){
 const a=frame.offsets.find(o=>o.slot==='hair'),b=frame.offsets.find(o=>o.slot==='join_hair_back');
 if(frame.time>0)[a.offset,b.offset]=[b.offset-1,a.offset+1];
}
for(const file of fs.readdirSync(src+'/parts')){
 const name=file.slice(0,-4),c=name==='fold'?fold:await loadImage(src+'/parts/'+file);
 if(name==='fold')save('parts/fold',fold);else fs.copyFileSync(src+'/parts/'+file,dir+'/parts/'+file);
 parts.push({name,c,w:c.width,h:c.height});
}
// Give the repurposed slots descriptive names in the exported Spine project.
for(const [from,to] of Object.entries({hair:'tailRoot',train:'underPleat',fold:'outerDrape'})){
 rig.slots.find(q=>q.name===from).name=to;
 skin[to]={[to]:skin[from][from]};delete skin[from];
 tracks[to]={[to]:tracks[from][from]};delete tracks[from];
 die.slots[to]=die.slots[from];delete die.slots[from];
 die.slots[to].attachment[0].name=to;
 for(const frame of die.drawOrder)frame.offsets.find(o=>o.slot===from).slot=to;
}
pack(parts,C,save,dir);fs.writeFileSync(base+'.json',JSON.stringify(rig));
