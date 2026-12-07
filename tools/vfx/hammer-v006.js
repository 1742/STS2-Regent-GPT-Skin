// Pull the head back around the lower haft, then accelerate through contact.
// Sample brush marks in swing space so both ends fray without frame-to-frame noise.
function drawnSwing({S,C,r,out,smooth,rand,at,poly,glow},longHaft=false){
 const start=410,hit=540,scale=.82*(longHaft ? .90:1);
 const phase=t=>r(t,start,hit)**1.55;
 function swing(p,X,Y){
  const q=1-p,x0=414+(X-814)*.16+193*C(-2.23),y0=351+193*S(-2.23);
  return [q**3*x0+3*q*q*p*(x0+191)+3*q*p*p*(X-56)+p**3*(X-37*scale),
   q**3*y0+3*q*q*p*158+3*q*p*p*126+p**3*(Y-114*scale),
   -1.18+2.41*p,.48*scale]
 }
 function pose(t,X,Y){
  if(t>=start)return swing(phase(t),X,Y);
  const lift=out(r(t,25,158)),lean=smooth(r(t,150,start)),a=-.02-1.16*lean;
  const gripX=414+(X-814)*.16,gripY=365-14*lean;
  return [211+(gripX+193*C(a-1.05)-211)*lift,321+(gripY+193*S(a-1.05)-321)*lift,
   a-.25*(1-lift),(.38+.10*lift)*scale]
 }
 function trail(t,X,Y){
  const u=t-hit,p=phase(t),fade=1-r(u,22,255);
  if(p<.08||fade<=0)return;
  // The leading edge curves back into the illuminated stone. Every filament
  // has its own end point, width envelope, gaps and drift after impact.
  function point(z,d){
   const [x,y,a,k]=swing(z,X,Y),b=a-1.16;
   return [x+k*197*C(a)+d*C(b),y+k*197*S(a)+d*S(b)]
  }
  const recede=out(r(u,8,295)),span=p*(1-recede),tail=p-span;
  function stroke(i,lo,hi,offset,width,color,alpha){
   if(hi<=lo)return;
   const l=[],h=[],steps=24,seed=i*2.31;
   for(let j=0;j<=steps;j++){
    const f=j/steps,z=tail+span*(lo+(hi-lo)*f);
    const envelope=Math.sin(Math.PI*f)**.63*(.24+f);
    const w=width*envelope*(.86+.14*S(z*39+seed)+.09*S(z*83-seed));
    const d=offset+6*S(z*8+seed)+3*S(z*19-seed)+recede*(offset-34)*.45;
    l.push(point(z,d-w));h.push(point(z,d+w))
   }
   at(0,0,0,alpha*fade*r(p,.08,.38),()=>poly(l.concat(h.reverse()),color))
  }
  for(let i=0;i<23;i++){
   const z=(i+.5)/23,[x,y]=point(tail+span*z,34+8*S(i*1.9));
   glow(x,y,52,46,'#ffb32d',.15*fade*Math.sin(Math.PI*z)*r(p,.16,.55))
  }
  stroke(0,.12,.985,35,35,'#ed9b27',.18);
  stroke(1,.19,.964,35,16,'#ffbf49',.59);
  stroke(2,.25,.94,33,7,'#fff4bf',.89);
  for(let i=0;i<44;i++){
   const d=34+(rand(i+73)-.5)*84,lo=.08+.65*rand(i+81),hi=Math.min(1,lo+.08+.49*rand(i+33));
   stroke(i+5,lo,hi,d,.5+rand(i+26)**3*5,i%3?'#fff4c1':'#ffb334',.31+.64*rand(i+8))
  }
  for(let i=0;i<165;i++){
   const z=.13+rand(i+231)*.86;
   if(z>p||z<tail-.24)continue;
   const d=33+(rand(i+10)-.5)*(54+100*rand(i+42)),[x,y]=point(z,d);
   const k=.5+rand(i+96)**3*2.3,age=Math.max(0,u)/250+p-z;
   at(x+age*(rand(i+32)-.5)*42,y-18*age,rand(i)*6,fade*r(p-z,0,.065)*(1-r(age,.23,1)),()=>{
    if(i%5===0)glow(0,0,9*k,6*k,'#ffba36',.64);
    poly([[-k,0],[0,-k*.67],[k*1.4,0],[0,k]],i%3?'#ffdd7b':'#fffce4')
   })
  }
 }
 return {pose,trail,hit,scale}
}
if(typeof module!=='undefined')module.exports=drawnSwing;
