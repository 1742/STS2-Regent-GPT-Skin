// Equal-duration comparisons. First isolate the white flare across six
// exposures. Then vary the return of the printed black star and the gaze.
import {gazeD,first,peak,returnD} from './inversion.mjs';
import {lengthCut} from './black-studies.mjs';
export const six=[gazeD[0],gazeD[1],[1.316,53,44],[1.761,23,31],[2.135,6,19],[2.46,0,11]];
export const seven=[gazeD[0],[.73,99,51],[1.26,57,47],[1.68,30,36],
 [2.042,11,26],[2.34,2,16],[2.57,0,10]];
export const arrive=[...gazeD,[2.456,0,9]];
export const three=[returnD[0],[5.56,178,142,-.011],returnD[1]];
export const four=[[5,388,222,-.017],[5.37,270,180,-.013],[5.68,153,125,-.009],[6,59,63,-.006]];
const {black:late}=lengthCut(6);
export const rolling=[first,[.23,51,63,-.052,.114],[.392,92,96,-.041,.11],
  [.549,214,160,-.03,.102],[.752,429,242,-.02,.093],peak];
export const sustained=[first,[.23,43,52,-.055,.111],[.392,105,111,-.042,.115],
  [.549,392,207,-.03,.096],[.752,558,268,-.017,.088],peak];
export const snap=[first,[.23,38,46,-.055,.112],[.392,66,85,-.043,.109],
  [.549,362,149,-.023,.075],[.752,614,291,-.012,.086],[1,508,266,-.009,.097]];
export const wide=[first,[.23,67,82,-.055,.11],[.392,338,225,-.043,.103],
  [.549,579,281,-.023,.086],[.752,608,291,-.016,.086],[1,542,266,-.009,.096]];
export const shot=(black=sustained,back=three,gaze=six)=>({gaze,black,back});
export const cuts={
 late:shot(late),rolling:shot(rolling),sustain:shot(),snap:shot(snap),wide:shot(wide),
 quick:shot(sustained,returnD),long:shot(sustained,four),
 original:shot(sustained,three,gazeD),settle:shot(sustained,three,arrive),
 gaze:shot(sustained,three,seven)
};
