// Scale the solar disc and enemy together, retaining the full reach of the rings.
import {renderConvergence} from './fl2va-v015.mjs';
import {night} from './fl2va-v016.mjs';
await renderConvergence(process.argv[2]??'assets/character/execution/fl2va/v017',night,.8);
