import {exportWall} from '../shared/export-wall.mjs';
import {blades} from './painted.mjs';

// A2 formation, painted facets and warm edge lighting.
exportWall(process.argv[2],'bulwark',{
 width:960,height:864,ox:300,oy:540,length:64,layers:[false]
},(g,t)=>blades(g,t));
