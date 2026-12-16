// Only the eclipse and the two fracture frames use this neutral palette.
import {renderConvergence} from './fl2va-v015.mjs';
import {pathToFileURL} from 'node:url';
export const night={
 sky:['#070707','#020202','#000000'],
 moon:['#101010','#050505','#000000'],
 stars:'#888888'
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 await renderConvergence(process.argv[2]??'assets/execution/astra/v015/entry/v016',night);
}
