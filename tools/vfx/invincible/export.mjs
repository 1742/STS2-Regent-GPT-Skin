import {exportWall} from '../shared/export-wall.mjs';
import {frame,voidBridge} from './mantle.mjs';
// exportWall subtracts the wall's 106 px foot offset. Store these in chest space.
exportWall(process.argv[2],'invincible',{
 width:728,height:632,ox:364,oy:128,length:117,layers:[true,false]
},(g,t,rear)=>{
 g.translate(0,106);
 const i=Math.round(t*60)-64;
 if(i<0)frame(t)(g,!rear);
 else if(rear && ((i>=8 && i<=12)||(i>=46 && i<=52)))voidBridge(g,i);
});
