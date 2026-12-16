// Physical occlusion comes from the moving cel. Do not track the sun to the palm.
import {P,Q,S,clamp,ease,mix,bell,light,spark,wash} from './cine.mjs';
export const amber='#ffcc86';
const sky=(r,g,b)=>ease(b-r,25,95);
export function occult(g,x,y,r,{bare=false,edge=.75,flare=1,shadow=1,mask=null,slit=false,eye=null}={}){
 x*=S;y*=S;r*=S;
 const rad=Math.ceil(r*3.5),x0=Math.max(0,Math.floor(x)-rad),y0=Math.max(0,Math.floor(y)-rad);
 const w=Math.min(P-x0,rad*2),h=Math.min(Q-y0,rad*2);
 if(w<=0||h<=0)return {coverage:0,fx:x/S,fy:y/S};
 const im=g.getImageData(x0,y0,w,h),p=im.data;
 let lit=0,area=0,bx=0,by=0;
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
   const l=Math.hypot(i+.5+x0-x,j+.5+y0-y);
   if(l>r+1)continue;
   const a=clamp(r+.5-l),f=a*(mask?mask[(y0+j)*P+x0+i]/255:sky(p[k],p[k+1],p[k+2]));
   area+=a;lit+=f;bx+=f*(i+x0);by+=f*(j+y0);
 }
 // A subpixel edge is deliberately allowed. It must go out at full eclipse.
 const open=area<1?1:lit/area;
 let fx=lit?bx/lit:x,fy=lit?by/lit:y;
 // When the crescent splits the light's centroid may lie inside the finger.
 // Move only the diffraction centre onto the closest portion of visible sky.
 if(slit&&open<.32&&lit>.25*S*S&&mask){
   let closest=Infinity;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const u=i+x0,v=j+y0,s=mask[v*P+u]/255;
     if(s<.025||Math.hypot(u+.5-x,v+.5-y)>r)continue;
     const d=(u-fx)**2+(v-fy)**2+98*S*S*(1-s);
     if(d<closest){closest=d;bx=u;by=v;}
   }
   if(Number.isFinite(closest)){fx=bx;fy=by}
 }
 const fade=bare?0:Math.pow(open,.55);
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
   const l=Math.hypot(i+.5+x0-x,j+.5+y0-y);
   if(l>r*3.45)continue;
   const a=clamp(r+.5-l),s=mask?mask[(y0+j)*P+x0+i]/255:sky(p[k],p[k+1],p[k+2]);
   const f=a*s, halo=(1-a)*s*fade*(.51*bell(l,r,r*.32)+.35*bell(l,r,r*1.39))*
      (1-ease(l,r*2.6,r*3.45));
   p[k]=mix(p[k]+104*halo,255,f);
   p[k+1]=mix(p[k+1]+54*halo,249,f);
   p[k+2]=mix(p[k+2]+6*halo,225,f);
 }
 g.putImageData(im,x0,y0);
 x/=S;y/=S;r/=S;fx/=S;fy/=S;
 if(!bare){
   const cover=1-open, k=ease(cover,.01,.94);
   wash(g,'#171044',.23*k*shadow);
   light(g,x,y,r*4.5,1,.19*fade,'#ffb052');
   // A single thin light across the lashes grows with the narrow gap and snaps off.
   const peak=slit?ease(cover,.72,.977)*ease(open,.0002,.012)*flare:
      ease(cover,.52,.965)*ease(open,.001,.048)*flare;
   if(peak>.001){
     light(g,fx,fy,r*1.7,1,.51*peak,amber);
     g.save();g.translate(fx,fy);g.rotate(eye?Math.atan2(fy-eye[1],fx-eye[0]):-.245);
     light(g,0,0,330,.025,.92*peak,amber);
     light(g,0,0,122,.047,.92*peak,'#ffedbf');
     g.globalAlpha=peak;spark(g,0,0,13+peak*6);
     g.restore()
   }
   if(edge>0&&open>0)light(g,x,y,r*1.45,1,.24*edge*fade,'#ffa857');
 }
 return {coverage:1-open,fx,fy};
}

const gleams=[[883,325],[883,325],[883,325],[883,325],[882,330],[882,330],[868,346],[868,346],[847,364],[846,364],[827,380]];
export function reflection(g,f,slit=false){
 const [x,y]=gleams[Math.min(f,10)];
 const arc=slit?26:49;
 const pulse=bell(f,11,1.55);
 const lit=1-ease(f,11,14);
 // The two dark shapes stand in front of a reflected solar crescent.
 if(lit){
   // The crescent remains in the iris. Its occluder moves from the lower left.
   const cx=x-(slit?24:33),cy=y+(slit?25:18),r=slit?43:49,t=1-ease(f,-1,14), d=1.5+arc*t;
   const left=Math.round((cx-55)*S),top=Math.round((cy-55)*S),dim=110*S;
   const strip=g.getImageData(left,top,dim,dim),p=strip.data;
   for(let j=0,k=0;j<dim;j++)for(let i=0;i<dim;i++,k+=4){
     const u=((i+left+.5)/S-cx)*1.09,v=(j+top+.5)/S-cy;
     const a=Math.hypot(u,v),b=Math.hypot(u+d*.42,v-d*.91);
     const cusp=clamp(r+.5-a)*clamp(b+.5-r);
     // A second narrow band is the last light between index and middle fingers.
     const band=clamp(r+.5-a)*clamp((5*t+.3)-Math.abs((v+.46*u)-d*.13+.002*u*u));
     const intensity=lit*(slit?Math.max(cusp*.82,band*.32):Math.max(cusp,band*.95));
     p[k]=mix(p[k],255,intensity);p[k+1]=mix(p[k+1],239,intensity);
     p[k+2]=mix(p[k+2],185,intensity);
   }
   g.putImageData(strip,left,top);
   light(g,cx,cy-11,126,.92,.36*lit,amber);
 }
 if(pulse>.01){
   g.save();g.translate(x-9,y);g.rotate(-.27);
   light(g,0,0,448,.033,.95*pulse,amber);light(g,0,0,212,.023,pulse,'#fffbdc');
   light(g,0,0,72,.98,.63*pulse,amber);
   g.globalAlpha=pulse;spark(g,0,0,35);g.restore()
 }
}
