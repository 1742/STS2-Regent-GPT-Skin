 // Optional presentation layer for the v011 artwork. All clocks are in ms.
function impactStudy(createCanvas,options={},trackMeteor=false,sceneLight=null){
 const mask=createCanvas(352,450),m=mask.getContext('2d');
 const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
 const keys=[[0,6,9],[18,8,11],[42,-6,-8],[68,4,5],[94,-3,-3],[126,2,2],[155,-1,-1],[202,0,0]];
 return {
  illuminate(...args){if(sceneLight&&options.spill!==false)sceneLight(...args)},
  clock(t){
   // Catch up gradually after holding the first readable contact silhouette.
   return options.stop===false?t:t-Math.min(62,Math.max(0,t-280))*(1-ramp(t,342,720));
  },
  camera(g,bg,t){
   const u=t-270;
   if(options.shake===false||u<0||u>=202)return;
   const j=keys.findIndex(k=>k[0]>u),a=keys[j-1],b=keys[j],p=ramp(u,a[0],b[0]);
   const shift=i=>Math.round(a[i]+p*(b[i]-a[i]));
   const dx=shift(1),dy=shift(2);
   g.beginPath();g.rect(0,55,1280,489);g.clip();
   g.translate(dx,dy);
   // Extend scenery at the edges without dragging the HUD into view.
   g.drawImage(bg,0,55,1280,489,0,55,1280,489);
   g.drawImage(bg,0,55,1280,1,0,42,1280,13);
   g.drawImage(bg,0,543,1280,1,0,544,1280,13);
   g.drawImage(bg,dx>0?0:1279,55,1,489,dx>0?-10:1280,55,10,489);
  },
  actor(g,poses,i,x,y,t,gain=1){
   const u=t-270,flash=u<0?0:(1-ramp(u,48,340))**2;
   const flight=ramp(t,8,70)*(1-ramp(u,30,435))**1.5;
   const power=trackMeteor?Math.min(1,.36*flight+.64*flash):
    Math.min(1,.32*ramp(t,60,255)*(1-ramp(u,0,380))+.74*flash);
   const len=Math.hypot(x-320,y-390)||1,nx=(x-320)/len,ny=(y-390)/len;
   const pose=(ctx,dx=0,dy=0)=>ctx.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,dx,dy,352,450);
   function tint(color){
    m.globalCompositeOperation='source-in';m.fillStyle=color;m.fillRect(0,0,352,450);
    m.globalCompositeOperation='source-over'
   }
   // The v028 atlas includes the animated orrery and sparks. Leave their
   // original pixels and the separate v011 palm glow out of the light pass.
   function excludePalm(){
    if(!trackMeteor)return;
    const cut=m.createRadialGradient(260,122,44,260,122,73);
    cut.addColorStop(0,'black');cut.addColorStop(1,'transparent');
    m.save();m.globalCompositeOperation='destination-out';m.fillStyle=cut;
    m.fillRect(0,0,352,450);m.restore()
   }
   m.clearRect(0,0,352,450);pose(m);excludePalm();
   if(power&&options.shadow!==false){
    tint('#100c22');
    g.save();g.translate(320,488);
    if(trackMeteor){
     // Light the floor from entry onward so the silhouette reads on dark stone.
     g.save();g.beginPath();g.rect(-305,-90,610,99);g.clip();g.scale(1,.28);
     const pool=g.createRadialGradient(0,0,15,0,0,305);
     const floor=sceneLight?'#d1c3db':'#ffcf81',strength=sceneLight ? .085*gain : .21;pool.addColorStop(0,floor);pool.addColorStop(1,floor+'00');
     g.globalAlpha=strength*flight;g.fillStyle=pool;g.fillRect(-305,-305,610,305);for(let k=0;k<9;k++){g.globalAlpha=strength*flight*(1-k/9);g.fillRect(-305,k/.28,610,1/.28)}g.restore()
    }
    g.globalAlpha=trackMeteor ? .79*flight:.57*power;
    g.beginPath();g.ellipse(0,0,36,5,0,0,Math.PI*2);g.fillStyle='#100c22';g.fill();
    if(trackMeteor){
     // A high source casts a short shadow. As it descends, sweep away
     // from its horizontal position, independently of the impact flash.
     const slope=(x-320)/Math.max(130,488-y);
     g.transform(1,0,1.24*Math.tanh(.85*slope),.27-.14*ramp(y,30,360),0,0)
    }else g.transform(1,0,nx*(.36+.61*power),.10-.06*ny,0,0);
    g.drawImage(mask,-94,-215,176,225);g.restore()
   }
   g.drawImage(poses,i%10*352,Math.floor(i/10)*450,352,450,226,273,176,225);
   if(!power||options.light===false)return;
   // Preserve ink lines by adding the lit pose itself, then pick out the facing edge.
   m.clearRect(0,0,352,450);pose(m);
   m.globalCompositeOperation='source-atop';m.fillStyle=sceneLight?'rgba(242,197,177,.19)':'rgba(255,157,38,.35)';m.fillRect(0,0,352,450);
   const fall=m.createLinearGradient(176-nx*170,225-ny*170,176+nx*170,225+ny*170);
   fall.addColorStop(0,'rgba(0,0,0,.12)');fall.addColorStop(1,'black');
   m.globalCompositeOperation='destination-in';m.fillStyle=fall;m.fillRect(0,0,352,450);
   excludePalm();
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=(sceneLight ? .75 : .99)*power*gain;g.drawImage(mask,226,273,176,225);
   m.globalCompositeOperation='source-over';m.clearRect(0,0,352,450);pose(m);
   m.globalCompositeOperation='destination-out';pose(m,-nx*8,-ny*8);
   excludePalm();tint(sceneLight?'#ffe1ca':'#ffcc69');g.globalCompositeOperation='lighter';g.globalAlpha=(sceneLight ? .49 : .84)*power*gain;g.drawImage(mask,226+nx,273+ny,176,225);g.restore()
  }
 }
}
if(typeof module!=='undefined')module.exports=impactStudy;
