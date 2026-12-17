// Root-relative production paths. Both rigs use the same motion names.
export const character='assets/character/';
export const outfit=astra=>character+(astra?'astra/':'lord/');
export const rigDir=astra=>outfit(astra)+(astra?'rig/v041/':'rig/v023/');
export const idleDir=astra=>rigDir(astra)+'idle/';
export const actionRig=astra=>astra
 ? (process.env.GPT_FRAME_DIR && process.env.GPT_PREVIEW_C==='1' ? 'build/astra-c/cut/' : rigDir(true))
 : idleDir(false);
export const motionVersions={
 lord:{death:'v027',attack:'v028',guard:'v029',skill:'v031',power:'v032',command:'v033',dispatch:'v036',sweep:'v039'},
 astra:{death:'v042',attack:'v043',guard:'v044',skill:'v045',power:'v046',command:'v047',dispatch:'v048',sweep:'v049'}
};
export function motionDir(astra,name){
 const version=motionVersions[astra?'astra':'lord'][name];
 if(!version)throw Error('Unknown motion '+name);
 return outfit(astra)+'motions/'+name+'/'+version+'/';
}
export const rigBase=dir=>dir+'export/regent-study';
