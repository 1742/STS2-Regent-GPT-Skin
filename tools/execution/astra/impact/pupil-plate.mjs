// During the black-star print the pupil changes shape. Use the neighbouring
// violet ink and halftone underneath that aperture. Leave the solar streak
// on its diagonal. Never draw a second oval under the collapsing star.
import {sheet,ease,mix} from './graphics.mjs';
const negatives=new WeakMap();
export function aperture(m){
 if(negatives.has(m))return negatives.get(m);
 const source=m.iris,{width,height}=source;
 const [c,g]=sheet(width,height,1);
 g.drawImage(source,0,0);
 const patch=g.getImageData(0,0,width,height),d=patch.data;
 for(let y=460;y<=641;y++)for(let x=816;x<=903;x++){
   const u=x-860,v=y-552;
   const dn=Math.hypot((u-.014*v)/33.5,v/86);
   if(dn>=1.02)continue;
   const beam=v+.237*u,same=beam>14?1:-1;
   // Sample along the lost ray when traversing the diagonal, otherwise
   // draw from a neighbouring stretch of dots at the same iris height.
   // Two horizontal cells are about 43 px apart on the lower screen.
   // Move outward to avoid picking up the other edge of the pupil.
   const delta=Math.abs(beam)<15?[-81,19]:same===1?[u<0?-43:43,0]:[-74,1];
   const from=((y+delta[1])*width+x+delta[0])*4,i=(y*width+x)*4;
   const exposure=ease(dn,1.02,.91);
   for(let k=0;k<3;k++)d[i+k]=mix(d[i+k],d[from+k],exposure)
 }
 g.putImageData(patch,0,0);
 const split={...m,iris:c};
 negatives.set(m,split);
 return split
}
