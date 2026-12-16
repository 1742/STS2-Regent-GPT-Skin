// Articulation test of the hand-drawn prop. The carapace has inertia,
// the jaw and feet catch up an exposure later. No game sprite is loaded.
import {Path2D,frame,colors as p,disc,lines,ease,seq,cut,halftone,print} from './graphics.mjs';
import {targetPlate} from './beetle.mjs';
const belly='M12 16Q10 12 15 3L20 -13L49 -20L85 -23L97 -8Q102 12 84 23Q72 33 54 29L48 26L34 29Q29 33 12 27Z';
const head='M10 12 L13 5 L11 -10 L25 -24 L41 -21 L47 -12 L40 8 L32 16 L32 26 L21 28 L12 28 Q4 24 7 36 Q-7 31 5 21 L12 17 Z';
const carapace='M34 -3 L49 -40 L69 -42 L83 -31 L94 -28 L98 -15 L97 -8 L94 -2 L76 5 L49 7 Z';
const frontLeg='M48 21L57 25L55 40L43 37L39 48L38 37Q38 30 49 33Z';
const rearLeg='M81 20L88 26L100 22L99 39L96 27L85 32L77 23Z';
const jaw='M23 25L33 27Q33 37 26 38Q16 48 10 36Q16 40 21 34L26 31Z';
const rockTop='M46 -31L49 -40L69 -42L83 -31L94 -28L65 -21Z';
const rockSide='M34 -3L49 -40L65 -21L61 2L49 7Z';
const openTip='M13 5 L11 -10 L25 -24 L41 -21 L42 -14 L38 -14 L36 -18 L26 -20 L18 -7 Z';
// Registration points in the approximately 100-unit-wide local cut-out.
function turn(g,px,py,a,x=0,y=0){
 frame(g,px+x,py+y,a);g.translate(-px,-py)
}
export function platesForProp(m){
 m.patch=halftone(390,372,9.2,-.338,'#ae98ff',(u,v)=>.48*ease(v-.49*u,38,314));
 m.goldTone=halftone(390,372,7.1,-.408,p.gold,(u,v)=>.525*ease(v-.418*u,209,7));
 return m
}
export function reaction(kind){
 const fin=kind==='glint'||kind==='gilt';
 const crush=kind==='crush',sinking=kind==='sinking'||fin,lacquer=kind==='lacquer';
 if(!crush&&!sinking&&!lacquer)throw Error('Unknown shadow '+kind);
 return (g,t,m,night)=>{
   // The centre of the impact is held fixed. The body rebounds around it.
   const [dy,roll,squash,ballast,bank,face,legs,mouth]=seq(t,[
    [0, 0,.075,.03,1,.011,.011,.01,.04],
    [1.28, 3,.108,.08,2,-.051,-.054,-.031,.02],
    [2.74,-4,.064,-.012,4,.007,.02,.04,.22],
    [4.38,-11,.006,-.043,.5,.053,.081,.146,.37],
    [5.83,-14,-.031,-.036,-3,.092,.08,.212,.41],
    [7.16,-13,-.054,-.02,-5,.081,.048,.376,.39],
    [8.38,-7,-.085,.016,-6,.022,.01,.448,.304],
    [9.44, 4,-.073,.055,-3,-.014,-.078,.723,.237],
    [10.49,13,-.047,.104,2,-.068,-.131,.873,.076],
    [11.65,16,-.019,.15,3,-.057,-.17,.93,-.021],
    [12.22,14,-.025,.129,2,-.049,-.126,.877,0],
    [13,14,-.025,.129,2,-.049,-.126,.877,0],
    [14, 0,-.018,.021,-.5,.004,-.005,.055,0],
   ]);
   const k=crush?.88:fin?1.28:sinking?1.4:1;
   const limb=crush?.73*k:fin?.428:sinking?.52:.38;
   const f=ease(t,4.6,11);
   const r=2.33+(sinking?.314:.199)*ease(t,0,7)-(sinking?.184:.069)*ease(t,11,14);
   if(night){
     frame(g,0,0,-.471);
     disc(g,0,0,287,crush?'#201846':fin?'#160f31':lacquer?'#150f2b':'#1e1344');
     cut(g,'M-241 -251 L225 -251 L225 -150 Q4 -36 -208 -24Z',lacquer?'#0c081f':'#110c26');
     g.save();g.rotate(.37);
     print(g,m.cold,2,62,491,479,.12,fin?.36:lacquer?.29:.58);
     g.restore();
     print(g,m.patch,0,73-40*f,385,351,.05,crush?.2992:fin?.166:.21);
     g.restore()
   }
   frame(g,0,k*dy,roll,r*(1+k*squash*.34),r*(1-k*squash));
   g.translate(-50,-1);
   if(targetPlate){targetPlate(g);g.restore();return}
   g.lineCap='round';g.lineJoin='round';
   const shadow=night?'#070511':'#150e24';
   const mid=night?'#201641':'#201534';
   const high=night?(crush?'#6f54d6':'#7960db'):'#584499';
   const edge=night?p.paper:p.indigo;
   const part=(path,inside=false)=>{
     if(night)cut(g,path,crush?'#baa5ec':inside?'#8771be':p.paper,crush?1.06:inside?.83:fin?1.66:1.38);
     cut(g,path,shadow);
   };
   // Bend the knee under pressure without tucking the front foot
   // into the jaw. Preserve daylight through both negative shapes.
   const retract=(1-ease(t,12.82,14))*ease(t,4,11);
   turn(g,83,23,-legs*limb*.77,0,crush?0:retract);
   part(rearLeg);
   if(night)cut(g,'M84 30 L88 29 L99 24 L99 38 L96 27 L85 32Z',edge);
   g.restore();
   turn(g,51,25,legs*limb*.88,crush?0:(fin?8.22:6)*retract,crush?0:(fin?3.25:1.8)*retract);
   part(frontLeg);
   if(night)cut(g,'M39 48 L38 37 Q39 30 49 33 L45 34 L41 36Z M44 37L54 38L57 31L55 40Z',p.wheat);
   g.restore();
   part(belly);
   g.save();g.clip(new Path2D(belly));
   if(night){
     if(crush)g.drawImage(m.patch,-14,-42,124,93);
     else if(fin)g.drawImage(m.negative,-7,-55,119,101);
     else g.drawImage(m.negative,-5,-48,113,107);
   }
   cut(g,'M58 23Q92 18 98 1L96 20 L82 29 L63 30L42 26 L71 23Z',mid);
   if(night)cut(g,'M38 27L61 28L73 26L96 15L77 31L48 31Z',high);
   g.restore();
   turn(g,65,-8,k*bank,0,ballast*k);
   part(carapace,true);
   cut(g,rockSide,night&&!crush?'#382168':mid);cut(g,rockTop,high);
   if(night&&!crush)cut(g,'M48 -37L51 -39L68 -42L84 -30L89 -29L70 -26L60 -29Z','#d0b6ff');
   cut(g,'M53 -38 L61 -31 L64 -27 L88 -28 L65 -21Z',mid);
   cut(g,'M41 -22 L49 -40 L69 -42 L82 -32 L94 -28 L84 -29 L68 -40 L51 -38Z',night?p.wheat:mid);
   cut(g,'M50 -38 L65 -22 L89 -27 L65 -20 L61 -23Z',edge);
   if(night)cut(g,'M93 -28 L98 -15 L97 -8 L94 -16Z',p.gold);
   if(night&&fin){
     cut(g,'M40 -18 L49 -40 L53 -39 L50 -37 L44 -19Z',p.paper);
     cut(g,'M34 -3 L49 -39 L64 -22 L61 2 L49 7Z','#483080');
     cut(g,'M50 -38 L64 -22 L88 -27 L65 -20 L60 -23Z',p.white);
     cut(g,'M68 -42 L83 -31 L94 -28 L90 -27 L78 -32Z',p.paper)
   }
   g.restore();
   turn(g,28,6,face*k);
   turn(g,29,28,-mouth*k);
   part(jaw);
   if(night)cut(g,'M10 36Q15 40 19 40 L23 39 Q16 47 10 36',p.wheat);
   g.restore();
   part(head,true);
   if(night&&fin){
     g.save();g.clip(new Path2D(head));g.drawImage(m.negative,-1,-42,75,87);g.restore();
     cut(g,'M23 -23 L25 -24 L41 -21 L43 -17 L39 -19Z',p.wheat);
     cut(g,'M10 12 L13 5 L11 -10 L25 -24 L41 -21',p.paper,.64);
     cut(g,'M26 28 L12 28 Q4 24 7 36 Q-7 31 5 21 L12 17',p.paper,.83);
   }
   cut(g,openTip,mid);
   cut(g,'M10 12L13 5L11 -10L25 -24L33 -23L25 -21L13 -9 L15 6Z',edge);
   if(night){
     cut(g,'M35 -17L40 -20L46 -13L39 5L28 10L37 1Z',mid);
     cut(g,'M13 17Q2 21 2 30L7 36Q-7 31 5 21Z',p.wheat);
     cut(g,'M12 -10L25 -24L35 -22L25 -21Z',p.white);
   }
   const shut=ease(t,8.3,11.7)*(1-ease(t,13,14));
   frame(g,18,19.4,-.031,1,1-.129*shut);
   disc(g,0,0,7.37,p.paper);disc(g,-.31,-.37,3.83,shadow);
   disc(g,-1.91,-2,1.56,p.paper);
   g.restore();g.restore();g.restore();
   if(night&&t>3&&t<10.47){
     // A seam of metallic screen travels across the existing terminator.
     const [radius,cover]=seq(t,[[3,207,.111],[5,202,.336],[8,185,.727],[11,177,.978]]);
     const d=2.095*radius*(1-cover);
     g.save();
     const w=crush?16:fin?19:sinking?27:14;
     g.beginPath();
     g.arc(d,-.06*d,radius,0,Math.PI*2);
     g.arc(d,-.06*d,radius-w,0,Math.PI*2,true);g.clip('evenodd');
     print(g,m.goldTone,-34,2,363,340,-.017,crush?.98:.84);
     if(crush)disc(g,d,-.06*d,radius-1.8,p.wheat,3.2);
     g.restore()
   }
 }
}
