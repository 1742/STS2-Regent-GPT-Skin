// Reduced-contrast variant. Print on the positive throughout. Keep
// the movement of the sun inside the eye and the brass on the seam.
import {X,Y,frame,star,disc,lines,colors as p,ease,print,mix,sat,hypot} from './graphics.mjs';
import {grit} from './penumbra.mjs';
import {slant} from './fracture.mjs';
import {lastLook} from './seal.mjs';
import {seam} from './punch.mjs';

function keySun(g,m,n){
 const r=[0,0,0,139,199,114,0][n];
 // Crescent printed into the violet part of the drawing. Avoid covering
 // the lower lid by clipping to this single exposure of the iris.
 frame(g,0,0,-.146+.008*n);
 cutGate(g);g.clip();
 const a=n===3?.92:1;
 const s=m.sun,z=r/s.r;
 const stock=s.out;
 print(g,stock,0,0,stock.width*z,stock.height*z,-.006+.039*n,a,s.cx/stock.width,s.cy/stock.height);
 grit(g,m.rust,r*1.02,-.21+.056*n,a);
 grit(g,m.frost,r,-.19+.056*n,a*.93);
 disc(g,0,0,r*.983,p.ink);
 frame(g,0,0,slant+.146);
 lines(g,[-261,5,102,-3,213,-1,-59,3],p.paper);
 g.restore();g.restore();
 const [dx,dy]=[[49,56],[428,247],[205,151]][n-3];
 star(g,0,0,dx*1.121,dy*1.112,p.gold,-.017,.122);
 star(g,0,0,dx,dy,p.white,-.017,.103)
}
function cutGate(g){
 g.beginPath();
 g.moveTo(-243,-75);
 g.bezierCurveTo(-131,-110,116,-139,247,-94);
 g.bezierCurveTo(275,29,222,141,120,190);
 g.lineTo(-104,211);
 g.bezierCurveTo(-208,174,-268,57,-243,-75);
 g.closePath()
}
function goldSeam(g,t){
 // Reserve a little warm colour for the moving contact. Lay a dark
 // violet print in place of a full frame of white or a negative frame.
 const {width,height}=g.canvas,im=g.getImageData(0,0,width,height),d=im.data;
 const target=t===15?[10,6,29]:[6,4,21];
 const violet=t===21?[139,102,249]:[108,69,210];
 const lamp=[252,190,75];
 const power={13:72,14:83,15:59,16:83,21:106}[t];
 const slope=Math.tan(slant),factor=1280/width;
 for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
    const u=x*factor-X,v=y*factor-Y;
    const d1=Math.abs(v-u*slope);
    const cut=ease(d1,32+7*(t%2),8)*ease(Math.abs(u),667,62);
    const gain=ease(hypot(u,v*1.6),632,131);
    const strength=sat((d[i+1]*.6+d[i]*.4-7)/power);
    const f=(t===16||t===21?.56:1);
    for(let c=0;c<3;c++){
      const paper=mix(violet[c]+gain*[27,17,14][c],lamp[c],cut*f);
      d[i+c]=mix(target[c],paper,strength)
    }
 }
 g.putImageData(im,0,0);
 frame(g,X,Y);
 seam(g,[812,858,876,947,984][t===21?4:t-13],p.gold,t===13?4.1:2.34);
 if(t!==15)star(g,0,0,t===21?117:62,t===21?69:51,p.wheat,slant,.109);
 g.restore()
}
export function finishGold(g,m,t){
 if(t>=13&&t<=16||t===21)goldSeam(g,t);
}
export function irisGold(g,m,t){
 // Grade the whole page together. Only the bounded iris changes polarity.
 lastLook(g,t-29,m,'veil',true,keySun)
}
