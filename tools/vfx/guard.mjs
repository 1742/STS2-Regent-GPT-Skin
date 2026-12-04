import {render} from './battle.mjs';
if(process.argv.includes('--legacy'))await import('./guard-legacy.mjs');
else await render('guard');
