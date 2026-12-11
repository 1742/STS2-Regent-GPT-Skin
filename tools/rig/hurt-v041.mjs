import fs from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const root='assets/character/rig';
const dst=join(root,'v041');
execFileSync(process.execPath,['tools/rig/build-v017.mjs','--v041'],{stdio:'inherit'});
const read=v=>JSON.parse(fs.readFileSync(join(root,v,'export/regent-study.json'),'utf8'));
const data=read('v041');
data.animations.hurt=read('v023').animations.hurt;
for(const ext of ['json','spine-json']){
 fs.writeFileSync(join(dst,'export/regent-study.'+ext),JSON.stringify(data));
}
