// D / 回光. 7 exposures of torn sky, 10 of the second explosion,
// 5 of the uncovered eye. The cut, reveal and last four drawings
// are the original v010 keys. Plate columns are described in v011.mjs.
import {score,stock} from './cadence.mjs';

export const cuts={
 return:{
   // Read the upper half for one more beat before it leaves the gate.
   // Silk settles by F180. One small glint moves down the seam.
   tearIn:[2.055,2.29,2.23,2.57,821,.565,6.24,5.21,2.85,0],
   tear:[
    [3.435,2.69,2.598,3.09,981,.77,6.70,5.407,2.58,0],
    [3.601,2.761,2.667,3.198,1024,.852,6.933,5.466,2.38,0],
    [3.639,2.775,2.682,3.219,1035,.892,7.012,5.49,2.21,32,78],
    [3.648,2.778,2.685,3.224,1039,.912,7.05,5.54,2.09,86,0]
   ],
   // Full-speed splinters. The white core slows, then catches the
   // travelling star. The face and hand are clear for this entire row.
   rays:[
    [.964,4.88,5,4.88,111,12.13,0,0,4.91],
    [.98,5.59,5.88,5.49,121,13.27,404,3.91,5.68],
    [.989,6.13,6.63,5.96,132,14.31,348,5.14,6.23],
    [.995,6.6,7.30,6.36,146,15.27,286,6.39,6.68],
    [1,7,7.87,6.73,162,16,221,7]
   ],
   // The iris arrives on the cut at x=154. The solar reflection
   // settles at zero while the row of moons continues to advance.
   gaze:[[.761,98,51],[1.34,50,43],[1.783,16,26],[2.094,0,15]]
 }
};
export async function prepare(mode,soft=false){
 if(!Object.hasOwn(cuts,mode))throw Error('Use return');
 return score(cuts[mode],await stock(),soft)
}
