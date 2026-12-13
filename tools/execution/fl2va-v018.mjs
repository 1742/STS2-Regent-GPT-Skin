// Keep v017's geometry and corona, omitting the upper-left glint during totality.
import {renderConvergence} from './fl2va-v015.mjs';
import {night} from './fl2va-v016.mjs';
await renderConvergence(process.argv[2]??'assets/character/execution/fl2va/v018',night,.8,{rimGlint:false});
