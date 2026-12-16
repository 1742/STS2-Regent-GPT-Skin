import {rim,traceThin,traceLight,traceBold,traceFast} from './negative-drawings.mjs';
import {shot,three} from './pulse-studies.mjs';
import {stagger} from './night-studies.mjs';
export const orbit=[
 [243,-.14,-.044,-.055,-.08],[245,.352,.291,.295,.281],[247,.691,.522,.522,.503],
 [252,1.116,.732,.812,.789],[260,1.6,.914,1.09,1.05],[257,1.901,1.076,1.285,1.255]
];
export const recoil=[[5,370,208,-.017],[5.51,186,134,-.012],[6,75,71,-.006]];
export const held=[[5,439,232,-.014],[5.51,262,162,-.011],[6,81,74,-.008]];
export const short=[[5,336,196,-.016],[5.52,188,133,-.013],[6,56,60,-.01]];
const print=(lash,inks,back=three)=>({...shot(stagger(orbit),back),lash,rim:inks});
export const cuts={
 ink:print(traceThin,rim(0,0)),light:print(traceLight,rim(0,0)),
 bold:print(traceBold,rim(0,0)),fade:print(traceFast,rim(0,0)),
 lift:print(traceLight,rim(10,.76)),
 rush:print(traceBold,rim(17,1.15)),
 kick:print(traceLight,rim(10,.76),recoil),
 hang:print(traceLight,rim(10,.76),held),
 dot:print(traceLight,rim(10,.76),short)
};
