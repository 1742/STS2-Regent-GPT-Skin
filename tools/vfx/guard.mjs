import {render} from './battle.mjs';
if(process.argv.includes('--legacy')||process.argv.includes('--v001'))await import('./guard-legacy.mjs');
else await render('guard');
