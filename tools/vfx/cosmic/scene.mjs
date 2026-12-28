import {quiet,light} from './quiet.mjs';

// Same stage units, palette and timing for both the preview and the game.
export const effectTime=t=>t<.27?t*.7:.189+(t-.27)*.42+Math.max(0,t-1.32)*.64;
export function scene(g,t,actor,tint){
 const u=effectTime(t);
 quiet(g,u,false);
 figure(g,u,actor,tint);
 quiet(g,u,true)
}
export function figure(g,u,actor,tint){
 const p=tint.getContext('2d');
 p.clearRect(0,0,736,816);p.drawImage(actor,0,0);
 const d=p.createLinearGradient(124,270,540,160);
 d.addColorStop(0,'#ab8aff99');d.addColorStop(.55,'#ffedfa10');d.addColorStop(1,'#ffddae85');
 p.save();p.globalCompositeOperation='source-atop';p.fillStyle=d;p.globalAlpha=light(u);p.fillRect(0,0,736,816);p.restore();
 g.drawImage(tint,-344*.273,106-786*.273,736*.273,816*.273);
}
