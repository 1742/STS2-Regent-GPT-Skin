import fs from 'node:fs';

// The four SVGs are independent redraws of the three reference motifs.
// The flight path is shared by the planet and every cross-section of its tail.
export async function rift(g,loadImage){
 const [tear,planet,shell,flash]=await Promise.all(['tear','planet','shell','flash'].map(
  name=>loadImage(fs.readFileSync(new URL('./rift/'+name+'.svg',import.meta.url)))));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),out=x=>1-(1-clamp(x))**3;
 const gold='#f5d391',ivory='#fff2e6',lilac='#c9b4ce',dark='#443348',tau=Math.PI*2;
 function layer(x,y,a,sx,sy,opacity,draw){
  if(opacity<=0||!sx||!sy)return;
  g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);g.globalAlpha*=clamp(opacity);draw();g.restore();
 }
 function sprite(img,w){const h=w*img.height/img.width;g.drawImage(img,-w/2,-h/2,w,h)}
 function poly(pts,c){g.beginPath();for(const p of pts)g.lineTo(...p);g.fillStyle=c;g.fill()}
 function spark(x,y,r,c){poly([[x,y-r],[x+r*.18,y-r*.18],[x+r*.76,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18],[x-r*.76,y],[x-r*.18,y-r*.18]],c)}
 function arc(r,a,b,c,w){g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function cubic(a,b,c,d,u){const v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d}
 return (t,far,back)=>{
  // The longer wind-up starts 0.40 s earlier so all revisions hit on frame 72.
  const time=t+.4,age=t-.2;
  if(time<0||age>.62)return;
  const X=far?1030:819,Y=far?420:406,H=far?158:169;
  const flight=u=>[cubic(240,218,far?810:484,X,u),cubic(339,83,H-55,Y,u)];
  const u=clamp((time-.14)/.46),f=u<.57?u*.86:.4902+.3698*((u-.57)/.43)+.14*((u-.57)/.43)**3;
  const opened=out(time/.17)*(1-ease((time-.37)/.23));
  if(back){
   layer(239,346,.16,opened,.35+.65*out(time/.12),1-ease((time-.51)/.1),()=>sprite(tear,135));
   for(let i=0;i<9;i++){
    const a=i*2.4;
    spark(239+Math.cos(a)*(38+17*opened),346+Math.sin(a)*91,(3+i%4)*opened,i%2?gold:ivory);
   }
   // Travel behind the hair until the planet is clear of the horns.
  }
  if(back===(f<.29)&&time>.105&&age<.24){
   const end=f,start=Math.max(0,end-.56*(1-ease(age/.24)));
   const ribbon=(offset,width,c,lag=0)=>{
    const left=[],right=[];
    for(let i=0;i<=68;i++){
     const p=i/68,q=start+(end-start)*p*(1-lag),[x,y]=flight(q),[xx,yy]=flight(q+.0001);
     const d=Math.hypot(xx-x,yy-y)||1,nx=(y-yy)/d,ny=(xx-x)/d;
     const mid=offset*(1-p*.58),w=width*p**1.25;
     left.push([x+nx*(mid+w),y+ny*(mid+w)]);right.push([x+nx*(mid-w),y+ny*(mid-w)]);
    }
    poly(left.concat(right.reverse()),c);
   };
   layer(0,0,0,1,1,(1-ease(age/.23))*ease(f/.12),()=>{
    ribbon(0,22,dark);ribbon(-3,16,lilac);ribbon(-7,8,ivory);ribbon(11,3,gold);
    ribbon(23,2,ivory,.08);ribbon(-22,1.6,gold,.16);
    for(let i=1;i<=9;i++){
     const q=f-i*.055;if(q<start)break;
     const [x,y]=flight(q);spark(x,y+(i%2?1:-1)*(19+i*1.5),i%3?2:5,i%2?gold:ivory);
    }
   });
   if(age<0){
    const [x,y]=flight(f),r=out((time-.105)/.14);
    layer(x,y,-.38+f*.91,r,r,1,()=>sprite(planet,84+18*f));
   }
  }
  if(back||age<0)return;
  const e=out(age/.34),fade=1-ease((age-.085)/.36),dust=1-ease((age-.16)/.45);
  layer(X,Y+43,0,1,.13,fade,()=>{arc(34+e*85,0,tau,gold,5);arc(29+e*71,.2,3,ivory,3)});
  // Two halves separate along the fracture. The broken orbit continues rotating.
  for(const sign of [-1,1]){
   layer(X+sign*(18+e*55),Y+sign*(16+e*32)-e*13+age*age*55,
    (sign>0?Math.PI:0)+sign*e*.55,1,1,fade,()=>sprite(shell,49+e*24));
  }
  layer(X,Y,-.55+e*.34,1,.31,fade,()=>{
   for(const a of [0,Math.PI]){arc(62+e*67,a-.67,a+1.35,gold,8);arc(74+e*67,a+.15,a+.94,ivory,3)}
  });
  for(let i=0;i<22;i++){
   const a=i*2.4,d=23+(46+i%6*13)*out(age/(.26+.04*(i%4)));
   const x=X+d*Math.cos(a),y=Y+.77*d*Math.sin(a)-13*e+age**2*53;
   layer(x,y,a+age*(i%2?2:-2),1,1,dust,()=>{
    const r=4+i%5*2,c=[gold,lilac,ivory][i%3];
    if(i%3===0)spark(0,0,r,c);
    else poly([[-r,0],[0,-r*.43],[r*1.4,0],[0,r*.45]],c);
   });
  }
  layer(X,Y,.10,1,1,fade,()=>sprite(flash,(110+105*out(age/.035))*(1-.8*ease((age-.065)/.3))));
 };
}
