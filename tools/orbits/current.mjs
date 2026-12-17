// Run at the repository root. Only --save writes to the approved local assets.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gzipSync,gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const tools=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const run=(script,...args)=>execFileSync(process.execPath,[resolve(tools,script+'.mjs'),...args],{stdio:'inherit'});
const mode=process.argv[2]??'--build';
if(!['--build','--save','--check'].includes(mode))throw Error('Use --build, --save or --check');
run('rig/build-v017','--flat');
run('rig/hurt-legs','--flat');
for(const outfit of ['astra','lord']){
 const lord=outfit==='lord',flag=lord?'--lord':'--flat';
 const job=lord?'build/lord-orbits':'build/astra-c';
 const rig=lord?job:'build/astra-hurt/flat';
 const packed=job+'/project/'+(lord?'lord_study':'astra_c');
 run('orbits/export',flag);
 run('game/atlas',resolve(tools,'..'),job+'/project',...(lord?[flag]:['--alternate',flag]));
 if(lord)run('orbits/lord-check');
 if(mode==='--build')continue;
 const base='assets/character/'+outfit+'/';
 function collect(src,rel,compress=false){
  const path=base+rel,data=fs.readFileSync(src);
  if(mode==='--save'){
   fs.mkdirSync(dirname(path),{recursive:true});
   fs.writeFileSync(path,compress?gzipSync(data):data);
  }
  const saved=fs.readFileSync(path);
  if(!data.equals(compress?gunzipSync(saved):saved))throw Error('Different asset: '+path);
 }
 const source=rig+'/export/regent-study.spine-json';
 collect(source,'rig/current/source/regent-study.spine-json');
 const attachments=JSON.parse(fs.readFileSync(source)).skins[0].attachments;
 for(const name of new Set(Object.values(attachments).flatMap(Object.keys))){
  collect(rig+'/parts/'+name+'.png','rig/current/parts/'+name+'.png');
 }
 for(const ext of ['atlas','png','spine-json'])
  collect(packed+'/regent-study.'+ext,'rig/current/export/regent-study.'+ext);
 for(const file of ['rig.json','atlas.rgba'])
  collect(job+'/'+file,'motions/orbits/'+file+'.gz',true);
 console.log(outfit,'Spine, parts and actor verified');
}
