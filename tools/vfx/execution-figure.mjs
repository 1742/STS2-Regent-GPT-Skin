export function figure(g,Path2D,S,clamp){const {sin}=Math;function glow(x,y,w,h,c,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(w,h);let f=g.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');g.globalAlpha=clamp(k);g.fillStyle=f;g.fillRect(-1,-1,2,2);g.restore()}
function path(d,c,edge,w=.8){let p=new Path2D(d);g.fillStyle=c;g.fill(p);if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}}
function line(x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function hero(t,a,open){
 let ink='#08081a',rim=open>.15?'#ffc375':'#c5c9ff',f=sin(t*4),wind=sin(t*6),lift=S(0,1.32,t)
 g.save();g.translate(598+15*a,332-47*lift+8*a+2*f);g.scale(1.26,1.26);g.rotate(-.13+.26*a)
 // Tail, split cloak, boots and windblown locks, viewed from behind.
 path('M0 3 Q-14 56 -60 '+(31+5*f)+' Q-79 24 -88 34 Q-78 16 -55 '+(24+5*f)+' Q-22 34 -9 0Z',ink,rim,.45)
 path('M-9 9 L-6 35 -11 60 -5 55 1 33 4 19 11 38 14 59 19 62 16 31 10 6Z',ink,rim,.6)
 path('M-12 -20 Q-4 -26 10 -21 L8 0 Q14 19 30 39 L11 29 5 14 Q-6 42 -40 55 L-28 34 -55 44 Q-23 21 -9 -1Z',ink,rim)
 path('M-9 -18 Q-22 -4 -42 -10 L-47 -14 -46 -6 Q-19 6 -5 -7Z',ink,rim,.55)
 g.save();g.translate(8,-16);g.rotate(2.98-.58*S(.2,1.45,t)-3.12*a+.23*S(1.9,2.4,t))
 path('M-4 -4 L22 -4 30 -2 30 3 21 4 -3 5Z',ink,rim)
 path('M17 -1 L32 -2 28 -11 38 -4 84 -3 107 0 84 3 38 4 28 11 32 2 17 1Z',ink,rim,1)
 line(36,0,102,0,'#fffad6',.85);glow(103,0,16,16,'#ffe79a',.85);g.restore()
 path('M-10 -26 Q-16 -35 -10 -41 L-22 -56 Q-19 -42 -12 -36 Q-25 -41 -26 -50 Q-27 -34 -12 -31 L9 -30 Q26 -36 26 -51 Q23 -41 14 -38 L19 -56 7 -41 Q0 -46 -10 -40Z',ink,rim,.72)
 path('M10 -29 L4 -14 Q-5 8 -55 '+(10+wind*6)+' Q-39 4 -32 -5 Q-66 6 -83 '+(-8+6*f)+' Q-55 1 -29 -18 Q-53 -12 -68 -24 Q-40 -16 -12 -35 Q-7 -49 6 -40 Q13 -37 10 -29Z',ink,rim,.7)
 path('M-7 -32 Q-25 -3 -61 -5 Q-26 -1 -7 -32','#535071')
 path('M0 -12 L3 -3 0 2 -2 -4Z','#ffde89');g.restore()
}
return {hero,glow,line}}
