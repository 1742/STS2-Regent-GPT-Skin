// Run from the project root. Reserve the full-frame print for the break.
import {light} from './fl2va-closeup.mjs';
import {pathToFileURL} from 'node:url';
import {g,gold,sun,paper,black,oval,star,line,xy,PI} from './fl2va-impact.mjs';
import {center,sky,orbits,eclipse,shards,explode,renderEclipse} from './fl2va-v013.mjs';

// Catch the incoming star in the dial. Two identical frames on contact,
// then a short rebound while the moon begins to cover the sun.
const contact=[
 // orbit radius multiplier, body compression, rim flash
 [1.52,0,0],[1.08,.1,.18],[.66,1,1],[.66,1,1],
 [.84,.42,.67],[1.02,.05,.23],[1.045,-.1,.07],[1.02,-.05,0]
];
function hold(t){
 if(t>=contact.length)return eclipse(t,{dark:true,coreRise:.37});
 const [orbitScale,compression,pulse]=contact[t];
 eclipse(t===3?2:t,{dark:true,orbitScale,compression,pulse});
}

// For two frames the light is visible in the seams of the silhouette.
// Keep the glow inside the dial until there is space between the pieces.
export function crack(t,{drawOrbits=orbits,coreRadius,background,discScale=1}={}){
 const [x,y]=center,k=t-19;
 sky(t,true,background);drawOrbits(t,false);
 g.save();g.translate(x,y);g.scale(discScale,discScale);g.translate(-x,-y);
 const r=181+k*18;
 light(g,x,y,375,1,.6,'#ffb535');
 oval(x,y,r+5,r+5,gold);
 oval(x,y,r,r,paper);
 oval(x,y,r-6,r-6,background?.moon[2]??black);
 // Keep the moon in place and expose the sun only along the same eight
 // seams as the cutout. Its rim comes apart just before the white frame.
 g.save();g.translate(x,y);
 for(let i=0;i<8;i++){
   const a=i*PI/4-.32;
   line([[0,0],xy(a,r+7)],gold,8+11*k);
   line([[0,0],xy(a,r+5)],paper,4+9*k);
   const [u,v]=xy(a,r);
   light(g,u,v,39+k*14,1,.9);
   star(u,v,6+k*7,8+k*9,paper);
 }
 g.restore();
 oval(x,y,r+23,r+23,sun,1.4);
 g.restore();
 shards(t,discScale);
 drawOrbits(t,true);
 light(g,x,y,152+k*49,1,.91);
 light(g,x,y,387+k*121,.025,.86);
 const scale=coreRadius===undefined?1:coreRadius/(82+27*k);
 star(x,y,(82+27*k)*scale,(64+22*k)*scale,gold);
 star(x,y,(72+25*k)*scale,(55+21*k)*scale,paper);
}
function impact(t){
 if(t<19)return hold(t);
 if(t<21)return crack(t);
 explode(t,21);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await renderEclipse(process.argv[2]??'assets/execution/astra/v015/entry/v014',impact);
}
