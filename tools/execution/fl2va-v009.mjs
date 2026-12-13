// Run from the repository root. Add half a second at 24 fps.
import {renderStrike} from './fl2va-v008.mjs';
await renderStrike(process.argv[2]??'assets/character/execution/fl2va/v009',12);
