// Run from the repository root. All timecodes are zero-based at 24 fps.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {C,W,H,P,Q,encode,root,fresh,slowed,ffmpeg,h264,usePlates} from './cine.mjs';
import {arrival,lifted,hit} from './arrival.mjs';
import {gaze,aligned} from './gaze.mjs';
import {curtain,gesture} from './curtain.mjs';
import {coda,finish} from './coda.mjs';
import {impressions} from './inserts.mjs';

export const project={entry:lifted,face:aligned,turn:gesture,end:finish};
export function edit(project){
 usePlates(project.plates);
 const {entry,face,turn,end}=project;
 const portrait=gaze(face);
 const press=project.inserts?impressions(portrait,project.inserts):null;
 const scenes=[['entry',arrival(entry)],['gaze',portrait],['curtain',curtain(turn)],['impact',hit],['coda',coda(end)]];
 const cuts={};
 let total=0;
 for(const [name,s] of scenes){
   cuts[name]=total;
   if(name==='entry')cuts.climb=total+entry.dive.length;
   if(name==='gaze'){cuts.sun=total+s.cuts[1];cuts.eye=total+s.cuts[2]}
   if(name==='curtain')cuts.sleeve=total+turn.turn.length;
   if(name==='coda')cuts.loop=total+s.land;
   total+=s.length;
 }
 cuts.end=total;
 const draw=(g,f)=>{
   if(f<0||f>=total)throw Error('Frame outside edit '+f);
   const [name,scene]=scenes.findLast(([name])=>cuts[name]<=f);
   const local=f-cuts[name];
   const [take,index,u,v]=scene.draw(g,local,name==='impact'&&local>=22?press?.images():undefined);
   if(name==='gaze')press?.press(g.canvas,local);
   const area=take===face.shot?u.toFixed(6):'';
   const hook=take==='tug'?[u.toFixed(1),v.toFixed(1)]:['',''];
   return [f,name,take,index,area,...hook];
 };
 return {draw,cuts,total};
}
export function trim(src,dest,start,end){
 ffmpeg('-i',src,'-vf','trim=start_frame='+start+':end_frame='+end+',setpts=PTS-STARTPTS',...h264,dest);
}
export async function render(out,settings=project,{proof=false}={}){
 fresh(out);
 const {draw,cuts,total}=edit(settings);
 console.log(JSON.stringify(cuts));
 fs.writeFileSync(out+'/cut.json',JSON.stringify({fps:24,width:P,height:Q,cuts,settings},null,2)+'\n');
 const csv=['frame,section,take,index,solar_coverage,hook_x,hook_y'];
 const c=C(W,H),g=c.getContext('2d'),movie=out+'/astra.mp4';
 const stills=new Map([
   [cuts.sun-8,'regard'],[cuts.sun+settings.face.reach.indexOf(18),'eclipse'],
   [cuts.sun+settings.face.reach.indexOf(22),'slit'],[cuts.eye+settings.face.eye.indexOf(11),'iris'],
   [cuts.curtain+settings.turn.turn.indexOf(16),'hook'],[cuts.curtain+settings.turn.turn.indexOf(32),'night'],
   [cuts.sleeve-2,'turn'],[cuts.coda+8,'release'],[cuts.loop,'poster']
 ]);
 if(settings.entry.drawStand)stills.set(13,'ledge');
 if(settings.inserts){
   // Keep a few full-resolution held cels from before the final video encode.
   for(const [phase,order,source,name] of [
     ['gaze',settings.face.gaze,2,'look'],['sun',settings.face.reach,16,'touch'],
     ['sun',settings.face.reach,26,'dark'],['curtain',settings.turn.turn,34,'fall'],
     ['sleeve',settings.turn.rush,13,'glance'],['coda',settings.end.order,16,'parting']
   ]){
     const i=order.indexOf(source);
     if(i>=0)stills.set(cuts[phase]+i,name);
   }
 }
 fs.mkdirSync(out+'/stills');
 await encode(movie,c,total,f=>{
   csv.push(draw(g,f).join(','));
   if(stills.has(f))fs.writeFileSync(out+'/stills/'+stills.get(f)+'.png',c.toBuffer('image/png'));
 });
 fs.writeFileSync(out+'/timing.csv',csv.join('\n')+'\n');
 if(proof)return;
 for(const [name,a,b] of [['acting','gaze','impact'],['loop','loop','end'],['portrait','gaze','curtain']]){
   trim(movie,out+'/'+name+'.mp4',cuts[a],cuts[b]);
 }
 slowed(out+'/acting.mp4',out+'/slow.mp4');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await render(process.argv[2]??root+'/v009',project,{proof:process.argv.includes('--proof')});
}
