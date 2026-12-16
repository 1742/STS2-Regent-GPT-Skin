import {rigDir} from '../rig/paths.mjs';
import fs from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const dst=rigDir(true);
execFileSync(process.execPath,['tools/rig/build-v017.mjs','--v041'],{stdio:'inherit'});
const read=astra=>JSON.parse(fs.readFileSync(join(rigDir(astra),'export/regent-study.json'),'utf8'));
const data=read(true);
data.animations.hurt=read(false).animations.hurt;
for(const ext of ['json','spine-json']){
 fs.writeFileSync(join(dst,'export/regent-study.'+ext),JSON.stringify(data));
}
