// First run. Vary only how long the eclipse is printed in negative.
// The same first, last, gaze and recovery drawings bracket each test.
import {original,gazeD,first,peak,returnD} from './inversion.mjs';

const contacts={
 3:[first,[.58,112,108,-.046,.109],peak],
 4:[first,[.37,35,42,-.049,.114],[.72,268,178,-.029,.098],peak],
 5:[first,[.27,30,38,-.051,.112],[.48,62,73,-.037,.114],[.73,309,192,-.022,.099],peak],
 6:[first,[.23,29,35,-.052,.112],[.392,25,32,-.039,.111],[.549,91,97,-.031,.11],
           [.752,356,211,-.021,.098],peak],
 7:[first,[.20,29,35,-.054,.112],[.352,23,29,-.044,.111],[.466,34,44,-.035,.113],
           [.59,111,107,-.029,.11],[.771,368,217,-.019,.098],peak],
 8:[first,[.169,31,39,-.056,.114],[.294,23,30,-.046,.112],[.398,22,29,-.04,.109],
           [.501,46,54,-.034,.113],[.62,143,124,-.026,.106],[.78,395,226,-.018,.096],peak]
};
export const lengthCut=n=>({gaze:gazeD,black:contacts[n],back:returnD});
export const cuts={reference:original,...Object.fromEntries(Object.keys(contacts).map(n=>['b'+n,lengthCut(n)]))};
