// node tools/game/execution-profile.mjs .godot/game-build/run-* (specific run folders)
import fs from 'node:fs';
import path from 'node:path';

function report(run){
    const draws=fs.readFileSync(path.join(run,'draws.csv'),'utf8').trim().split(/\r?\n/).map(s=>s.split(',').map(Number));
    const gaps=[], skipped=[];
    let previous=-1, first, last, entry;
    for(let i=1;i<draws.length;i++){
        const [time,frame]=draws[i];
        if(frame<0) continue;
        const ms=(time-draws[i-1][0])/1000;
        if(first===undefined){first=time;entry=ms;}
        else gaps.push(ms);
        for(let n=previous+1;n<frame;n++)skipped.push(n);
        previous=frame;
        last=time;
    }
    if(!gaps.length)throw Error('No execution frames in '+run);
    gaps.sort((a,b)=>a-b);
    const round=n=>Number(n.toFixed(1));
    // Intervals between game renders, not intervals between the 24 fps source frames.
    return {run,firstFrameMs:round(entry),p95Ms:round(gaps[Math.floor(.95*gaps.length)]),
        maxMs:round(gaps.at(-1)),renderFPS:round(gaps.length*1e6/(last-first)),
        frames:previous+1,skipped:skipped.length,missingFrames:skipped.join(',')};
}
for(const dir of process.argv.slice(2))console.log(JSON.stringify(report(dir)));
