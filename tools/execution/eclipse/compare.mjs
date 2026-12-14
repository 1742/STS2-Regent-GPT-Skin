// Two real-time and one held-frame inspection pass, strictly aligned frame indices.
import {C,encode,root,take} from './cine.mjs';
const src=['reach-a','reach-b'].map(s=>take('v001',s,39));
const out=process.argv[2]??root+'/v001/ab.mp4';
const canvas=C(1280,720),g=canvas.getContext('2d');
const label=(s,x,y,size,color='#ffefd0')=>{
 g.font='bold '+size+'px Arial';g.fillStyle=color;g.fillText(s,x,y);
};
await encode(out,canvas,39*5,f=>{
 const slow=f>=78;
 const k=slow?Math.floor((f-78)/3):f%39;
 g.fillStyle='#131122';g.fillRect(0,0,1280,720);
 for(let i=0;i<2;i++){
   const x=4+i*640, c=src[i](k);
   label(i?'B    +  CONTACT  AT  F19':'A    FIRST  +  LAST',x+18,40,19);
   g.drawImage(c,x,62,632,356);
   // Inset follows the same strip of sky for both takes.
   g.drawImage(c,734,0,546,226,x,427,632,262);
 }
 label(slow?'1/3 x':'1 x',531,40,20,'#e6d6ff');label('F'+String(k).padStart(2,'0'),1182,40,20,'#e6d6ff');
 g.fillStyle='#feb96c';g.fillRect(4,704,1272*(k+1)/39,3);
 g.fillStyle='#fff3ea';g.fillRect(4+1272*19.5/39,698,2,14);
});
