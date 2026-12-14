// Three editorial extremes, built from the same v010 separations.
// tear starts on exposure 4: solar peel, L / R / near silk, pool radius,
// flying debris s and q, prop compression, seam width, star reach & position.
// rays from colour exposure 5: press, moon, type, face/hand, white radius,
// prop shatter, glint position and scale, optional separate blade clock.
// gaze after first cut: travelling moons, glint position and radius.
// A number on its own means play that drawing from v010.
import {score,stock} from './cadence.mjs';
export const cuts={
 snap:{
   tear:[
     [2.88,2.74,2.64,2.89,944,.748,6.58,5.44,2.47,0],
     [3.01,2.88,2.77,3.17,1018,.842,6.84,5.54,2.17,0],
     [3.04,2.91,2.80,3.23,1030,.876,7,5.98,1.71,184]
   ],
   rays:[185,186,187],
   gaze:[189,190]
 },
 tension:{
   tearIn:[1.724,2.05,2,2.16,758,.509,6,5.18,2.74,0],
   tear:[
     [1.934,2.49,2.41,2.76,926,.709,6.47,5.32,2.52,0],
     [2.005,2.62,2.54,2.98,1012,.807,6.69,5.384,2.27,0],
     [2.034,2.665,2.586,3.091,1047,.866,6.84,5.412,2.03,0],
     [2.048,2.681,2.601,3.134,1061,.895,6.943,5.429,1.91,29,146],
     [2.054,2.687,2.607,3.152,1066,.912,6.982,5.445,1.83,47,53],
     [2.056,2.689,2.609,3.159,1068,.92,7,5.489,1.77,57,0]
   ],
   rays:[
     [.964,4.98,5.03,4.9,123,12.16,387,4.55],
     [.981,5.82,5.87,5.8,142,13.34,340,5.38],
     [.993,6.49,6.51,6.52,155,14.08,283,6.3],
     187
   ],
   gaze:[[.865,91,50],[1.58,36,35],[2.07,5,16]]
 },
 portrait:{
   tear:[
     [2.83,2.54,2.51,2.77,927,.725,6.55,5.36,2.34,0],
     [3.17,2.72,2.695,3.12,1007,.845,6.826,5.429,2.12,0],
     [3.39,2.77,2.743,3.24,1044,.904,6.96,5.462,1.94,0],
     [3.50,2.781,2.758,3.28,1058,.93,7,5.51,1.83,93]
   ],
   rays:[
     [.964,4.76,4.96,4.81,114,12.09,0,0,4.8],
     [.981,5.39,5.79,5.33,128,13.17,0,0,5.44],
     [.989,5.87,6.49,5.8,139,14.13,414,3.34,5.97],
     [.994,6.28,6.98,6.14,147,14.84,379,4.51,6.39],
     [.997,6.6,7.39,6.42,153,15.31,336,5.35,6.7],
     [.999,6.83,7.72,6.65,158,15.75,281,6.23,6.88],
     [1,7,8,6.88,162,16.13,221,7]
   ],
   gaze:[[.646,113,43],[1.158,80,51],[1.55,49,42],[1.89,22,28],[2.20,3,14]]
 }
};
export async function prepare(mode,soft=false){
 if(!Object.hasOwn(cuts,mode))throw Error('Choose snap, tension or portrait');
 return score(cuts[mode],await stock(),soft)
}
