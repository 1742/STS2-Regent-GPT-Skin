// v010 keeps v008's body and profile-independent layers in their original registration.
import {mkdirSync,writeFileSync} from 'node:fs';
import {layers,path as p,knot} from './regent.mjs';
const layer=(id,name,...parts)=>`<g id="${id}" inkscape:groupmode="layer" inkscape:label="${name}">\n  ${parts.join('\n  ')}\n</g>`;
const replacements=new Map();
function replace(id,...items){replacements.set(id,items.join('\n'))}
replace('face',
 layer('temple','远侧鬓发',p('shade','M625 182Q726 224 685 292L666 309 636 270Z')),
 layer('neck','颈部',p('skin','M584 282L626 303 622 350 617 350 614 367 609 349 582 348Z'),
 p('blush','M584 302L625 321 622 350 617 350 614 367 609 349 602 332Z')),
 layer('face','三分之四面 · 平视',
 p('skin','M565 213L633 193 682 235 681 277 676 304Q670 320 646 346Q642 349 635 346L591 324 565 293Z'),
 p('blush','M568 251L633 207 676 247 668 251 633 221 582 265 612 306 588 298Z'),
 p('e8ab97','M651 281L660 297 650 298 655 295Z')));
replace('mouth',layer('mouth','嘴',p('ink','M638 320Q647 319 657 320L656 322 639 322Z')));
replace('eye',
 layer('eye','近侧眉眼','<g transform="translate(4 0)">',
 p('ad98ac','M592 240Q615 240 636 248L636 252Q616 245 592 240Z'),
 p('fffaf7','M599 260L634 264 634 282Q608 283 599 260Z'),
 p('b794c7','M614 263L629 265Q631 283 621 281Q612 280 614 263Z'),
 p('745780','M614 263L629 265 629 273 614 271Z'),
 p('ink','M586 252L601 258 598 253 606 258Q626 258 636 264L634 265 641 271 634 269 637 273 629 269 627 275 624 275 625 268 604 265Q605 273 612 278Q601 272 586 252Z'),
 p('white','M616 269h2v2h-2Z'),'</g>'),
 layer('eye-far','远侧眉眼',
 p('ad98ac','M653 249Q665 244 680 244L678 248 653 253Z'),
 p('fffaf7','M653 268L676 260Q673 280 654 281Z'),
 p('b794c7','M662 265L672 263Q673 278 664 279Q660 278 662 265Z'),
 p('745780','M662 265L672 263 671 270 662 272Z'),
 p('ink','M650 271Q655 260 672 258L679 253 677 257 684 254Q677 267 669 273L672 264 670 265 669 273 666 274 667 266 654 269Z'),
 p('white','M663 269h1.6v1.8H663Z')));
replace('fringe',layer('fringe','刘海 · 整束弧面',
 p('shade','M586 152C560 106 651 102 641 170L629 168C634 130 584 116 586 152Z'),
 p('hair','M452 224Q477 245 500 204C537 141 594 141 651 176C707 211 737 262 682 298Q707 272 692 238Q690 265 671 278Q694 248 633 209Q626 238 587 258Q585 284 608 305Q580 299 564 273L562 236Q538 269 485 257L508 245Q476 260 452 224Z'),
 p('lilac','M452 224Q484 244 528 219Q490 269 452 224Z M565 264Q579 294 608 305Q578 299 565 277Z M692 238Q715 270 682 298Q703 266 692 238Z'),
 p('fffaf6','M606 173C661 188 716 225 675 272Q699 215 606 173Z')));
replace('hair-knot',layer('hair-knot','发间结徽',knot(557,207,1)));
const body=layers.map(s=>replacements.get(s.match(/id="([^"]+)"/)[1])??s);
const dst=new URL('../../assets/character/battle/v010/source/',import.meta.url);
mkdirSync(dst,{recursive:true});
writeFileSync(new URL('idle.svg',dst),`<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="1024" height="1536" viewBox="0 0 1024 1536">
<title>储君 · 三分之四朝右</title>
${body.join('\n')}
</svg>\n`);
