// Three 1x cuts. All are identical to D until the full eye appears.
// E 12, F 15, G 18 exposures from the first eye to the first white.
// Two additional diagnostic controls. 'late' uses the six B6 negative
// drawings alone. 'plain' has F's star clock with the original engraving.
import {cuts as study} from './contact-studies.mjs';
import {lengthCut} from './black-studies.mjs';
const {gaze,back,aperture}=study.center;
export const cuts={
 short:study.short,total:study.center,long:study.long,plain:study.pen,
 late:{gaze,back,aperture,black:lengthCut(6).black}
};
