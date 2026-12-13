// Preserve v009 timing while increasing the orbital radii and angular speed.
import {renderStrike} from './fl2va-v008.mjs';
await renderStrike(process.argv[2]??'assets/character/execution/fl2va/v010',12,{
 peak:30,reach:2.25
});
