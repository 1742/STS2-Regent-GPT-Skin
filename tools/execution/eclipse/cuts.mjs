// v012 is the shorter timing test. It uses the native lossless H3 frames.
import {root} from './cine.mjs';
import {project,render} from './assemble.mjs';
import {pathToFileURL} from 'node:url';

export const quick={
 plates:{native:root+'/v011/rgb'},
 entry:{...project.entry,trim:true,
   dive:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,21,22,23,24,25,26,27,28,29,30,31,35],
   tilt:[6,7,8,9,10,12,16,17,19]},
 face:{...project.face,trim:true,sunlight:.91,
   gaze:[0,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,23,25,28,33],
   reach:[1,2,4,6,8,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25],
   eye:[0,2,4,6,7,8,9,10,11,12,13,14,15,16,18,21]},
 turn:{...project.turn,fast:true,
   turn:[0,2,4,6,8,9,10,11,12,13,14,15,16,18,20,22,24,26,27,28,29,30,32,34,36,38,40,42,44,48,52,54],
   rush:[2,3,5,7,9,10,11,12,13,14,15,16,17,18,19,20,21]},
 end:project.end
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await render(process.argv[2]??root+'/v012',quick);
}
