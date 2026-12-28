import {exportWall} from '../shared/export-wall.mjs';
import {wall} from './wall.mjs';

// First round B, backlight and crystal face.
exportWall(process.argv[2],'particlewall',{
 width:624,height:576,ox:162,oy:288,length:53,layers:[true,false]
},(g,t,rear)=>wall(g,t,rear));
