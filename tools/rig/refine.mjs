// Correct ownership at thin boundaries where a broad contour crosses fabric or hair.
// The source pixel is transferred intact; alternate poses keep separate seam pieces.
export function refine(by,add,pixels,ctx){
 add('hair_open','hair1',4,'open');
 const names=Object.keys(by),data=Object.fromEntries(names.map(n=>[n,pixels(by[n].c)]));
 function route(n,fn){
  const a=data[n].data;
  for(let i=0;i<a.length;i+=4){
   if(!a[i+3])continue;
   const dest=fn((i/4)%1024,Math.floor(i/4096),a[i],a[i+1],a[i+2]);
   if(!dest||dest===n)continue;
   const b=data[dest].data;
   if(!b[i+3])b.set(a.subarray(i,i+4),i);
   a.fill(0,i,i+4);
  }
 }
 const hair=(r,g,b)=>r>98&&b>=g+6&&b>=r-8;
 for(const n of ['upper_down','fore_down','upper_reach','fore_reach','bodice','cape_open']){
  route(n,(x,y,r,g,b)=>{
   if(y<369&&x>614)return 'hair_open';
   if(x<558&&y>380&&hair(r,g,b))return 'hair_open';
   if(y>549&&x>690&&x<744&&hair(r,g,b))return 'hair_open';
   if(n==='cape_open'&&y<377)return 'hair_open';
   if(n==='upper_reach'&&y>520&&x>746)return 'fore_reach';
   if(n==='upper_reach'&&r>160)return 'cape_open';
  });
 }
 route('palm',(x,y,r,g,b)=>x<877&&y>497&&b>r?'cuff_reach':null);
 route('upper_cross_far',(x,y,r,g,b)=>r>110?'cape_fold':null);
 route('upper_cross_near',(x,y,r,g,b)=>y<430&&hair(r,g,b)?'hair_back':y>457&&r>155&&r>b+9?'hand_cross_far':null);
 route('chest_fold',(x,y,r,g,b)=>x>736?'fore_cross_far':y>550&&x>694?'fore_cross_far':null);
 route('cowlick',(x,y)=>x>626?'horn_far':null);
 route('face',(x,y)=>x<540?'hair_back':null);
 route('tail',(x,y)=>x>404&&y<895?'skirt_near':null);
 // Separate the visible black lining from the pale skirt and exposed leg.
 route('lining',(x,y,r,g,b)=>{
  if(y<704)return 'waist';
  if(r>168&&r-g>23&&r>b+21&&x>450&&x<735)return x>592?'leg_far':'leg_near';
  if(r>144&&y<1265&&x<717)return x<500&&y<1020?'skirt_near':'skirt_front';
  if(r>144&&x>717)return 'skirt_far';
 });
 for(const n of ['skirt_near','skirt_front','skirt_far'])route(n,(x,y,r,g,b)=>{
  if(y>735&&r>160&&r-g>23&&r>b+21&&x>456&&x<737)return x>592?'leg_far':'leg_near';
  if(y>855&&r<71&&g<65&&b<90&&x>313&&x<848&&x>610)return 'lining';
 });
 for(const n of ['leg_near','leg_far'])route(n,(x,y,r,g,b)=>{
  if(n==='leg_near'&&(y<1112||x>551||x<468))return x<490?'skirt_near':'skirt_front';
  if(n==='leg_far'&&(x>736||y>1291||x<595))return 'lining';
  if(r>160&&r-g<21)return x>719?'skirt_far':'skirt_front';
 });
 route('fore_down',(x,y)=>x>523?'hair_open':null);
 route('fore_cross_far',(x,y)=>x>768?'cape_fold':null);
 route('face',(x,y)=>x<545?'hair_back':null);
 route('chest_fold',(x,y)=>y>559?'waist':null);
 route('upper_cross_near',(x,y,r,g,b)=>y<410&&r>150?'hair_back':null);
 route('upper_down',(x,y,r,g,b)=>y<418&&r>150?'hair_open':null);
 for(const n of names)ctx(by[n].c).putImageData(data[n],0,0);
}
