// Three plates slide apart on the two accents then settle. Soft mode
// gets its own exposure path and keeps the positives instead of inverting.
import {sat,ease,mix,inkRGB,colors as p,hash,X,Y} from './graphics.mjs';
const tintA=inkRGB('#18102d'),tintB=inkRGB('#b395fb');
const grit=new Int8Array(8192).map((_,i)=>Math.round((hash(i+213)-.5)*6));
const pair=[1,.58,.24,.14,.04,0];
export function develop(g,t,soft=false,options={}){
 if(t<14)return;
 const {width:w,height:h}=g.canvas,z=w/1280,F=g.getImageData(0,0,w,h),b=F.data;
 const px=new Uint8ClampedArray(b);
 // Averaged impression for selective overexposure. The paper is left
 // intact over the dark ink areas. Only the print, never the actor.
 const stride=16,gw=Math.ceil(w/stride),gh=Math.ceil(h/stride);
 const light=new Float32Array(gw*gh);
 for(let y=0;y<h;y+=2){
   let idx=(y>>4)*gw;
   for(let x=0,j=4*w*y;x<w;x+=2,j+=8)light[idx+(x>>4)]+=b[j]*.005+b[j+1]*.008+b[j+2]*.002625;
 }
 const pulse=pair[t-15]??pair[t-21]??0;
 const differential=(options.split??1)*(soft?.56:1);
 const neg=t===16||t===32||t===33;
 const tint=soft&&t>=15&&t<=17;
 const gain=soft?1-.35*(1-ease(t,21,32)):1;
 const ramp=soft?.95*ease(t,31,36):0;
 const radius=options.falloff??1;
 const focus=options.focus??.48;
 const xdisp=(options.bias??.22)*pulse;
 const under=options.suppressBloom??false;
 for(let y=0,i=0;y<h;y++){
   const ay=(y/z-Y)/408;
   const scroll=ay*ay;
   const sy=(y/stride)-.5,cy=Math.max(0,Math.floor(sy)),fy=sat(sy-cy);
   const j=cy*gw,k=Math.min(gh-1,cy+1)*gw;
   for(let x=0;x<w;x++,i+=4){
     const sx=(x/stride)-.5,cx=Math.max(0,Math.floor(sx)),fx=sat(sx-cx),gx=Math.min(cx+1,gw-1);
     const luminosity=mix(mix(light[j+cx],light[j+gx],fx),mix(light[k+cx],light[k+gx],fx),fy)/255;
     const ax=(x/z-X)/680,dist=ax*ax+.68*scroll;
     const k0=(.38+2.72*dist+5.4*pulse*(.2+dist))*(.66+luminosity*.56)*z*differential;
     const dx=Math.round(ax*k0+xdisp*5*z),dy=Math.round(ay*k0*.48-xdisp*1.4*z);
     const lo=x>=Math.abs(dx)&&x<w-Math.abs(dx)&&y>=Math.abs(dy)&&y<h-Math.abs(dy)?4*(dx+w*dy):0;
     const v=1-radius*.089*dist;
     const local=under?0:Math.max(0,luminosity-.54)*(.9+.35*pulse)*(1.45-dist*.45);
     const g0=grit[((x>>1)+(y>>1)*1247+t*13)&8191];
     for(let ch=0;ch<3;ch++){
       const a=i+ch;
       let value=px[a]*.18+px[a+(1-ch)*lo]*.82;
       value=(value+local*(.19*value+focus*85))*v+g0;
       if(soft){
         if(tint)value=mix(tintA[ch],tintB[ch],sat((neg?255-value:value)/255))*(.77+.13*(t-15));
         else if(neg)value=mix([46,36,79][ch],[238,213,171][ch],sat(1-value/255));
         else if(t===21)value=mix([24,15,49][ch],[178,151,241][ch],sat(value/255));
         else value*=gain;
         value=mix(value,[255,254,250][ch],ramp);
       }
       b[a]=value;
     }
   }
 }
 g.putImageData(F,0,0)
}
