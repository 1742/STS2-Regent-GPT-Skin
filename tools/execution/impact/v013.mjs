// Inverted-eye exposure ladder. D until F198, then 3 through 8 drawings.
// The iris returns and the black star contracts in D's two original keys.
// A timing experiment, not the recommended final animation.
import {lengthCut} from './black-studies.mjs';
export const cuts=Object.fromEntries([3,4,5,6,7,8].map(n=>['b'+n,lengthCut(n)]));
