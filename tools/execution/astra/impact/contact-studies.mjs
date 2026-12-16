// All three parts are measured in 24 Hz exposure counts. Use the same
// surrounding gestures across lengths, but time both tips of the star by hand.
import {gazeD,returnD} from './inversion.mjs';
import {six,seven} from './pulse-studies.mjs';
import {orbit} from './silhouette-studies.mjs';
import {rim,unprint} from './negative-drawings.mjs';
import {seq} from './graphics.mjs';
const star=[
 [0,44,58,-.066,.115],
 [.23,39,48,-.052,.111],
 [.392,87,101,-.04,.11],
 [.549,385,178,-.024,.086],
 [.752,604,290,-.013,.085],
 [1,542,267,-.011,.094]
];
const motion=orbit.map((q,i)=>[star[i][0],...q]);
const on=star[0],exit=star[5];
const variations={
 4:[on,[.346,95,103,-.043,.111],[.684,504,241,-.018,.091],[1,575,283,-.014,.088]],
 5:[on,[.292,49,61,-.049,.113],[.52,254,158,-.027,.093],[.748,578,279,-.015,.085],exit],
 6:star,
 7:[on,[.18,38,45,-.055,.111],[.32,47,57,-.046,.111],[.452,122,117,-.036,.105],
     [.61,411,193,-.023,.087],[.799,600,288,-.014,.086],exit],
 8:[on,[.163,39,48,-.057,.111],[.294,34,42,-.047,.111],[.405,57,67,-.04,.114],
    [.52,194,134,-.032,.098],[.65,458,226,-.02,.088],[.82,601,289,-.014,.086],exit]
};
const back={
 2:returnD,
 3:[[5,357,207,-.015,1,.102],[5.53,191,142,-.011,.98,.105],[6,95,87,-.008,.944,.103]],
 4:[[5,397,221,-.016,1,.102],[5.37,273,175,-.013,1,.103],[5.71,156,122,-.01,.977,.104],[6,76,75,-.008,.93,.106]]
};
const eyes={5:gazeD,6:six,7:seven};
const lash=unprint([[0,38],[.23,26],[.392,14],[.549,3],[.752,0],[1,0]],.89);
const edge=rim(10,.74);
export function version(gaze,n,close,ink=true){
 const base=variations[n];
 const history=ink?{aperture:true,lash,rim:edge}:{};
 return {gaze:eyes[gaze],black:ink?base.map(row=>[...row,...seq(row[0],motion)]):base,
         back:back[close],...history}
}
export const cuts={
 short:version(5,4,3),center:version(6,6,3),long:version(7,7,4),
 pen:version(6,6,3,false),early:version(6,5,3),later:version(6,7,3),
 stretch:version(7,8,3),rebound:version(6,6,4),fast:version(5,5,3),deep:version(7,6,3)
};
