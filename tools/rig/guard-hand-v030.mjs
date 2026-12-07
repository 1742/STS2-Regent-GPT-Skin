// Two authored contours in wrist space, matching the open v021 palm and
// a foreshortened upright hand. Rotate the construction plane with the wrist
// so the fingers keep their length through the turn.
export function paintGuardHand(g,Path,u){
 const mix=(a,b)=>a+(b-a)*u;
 const skin='#ffdbd1',rose='#e5aaa5',light='#ffe6dc',deep='#c98486';
 g.save();
 // The near rim of the cuff occludes the base of the wrist.
 g.clip(new Path('M-80 -200 H180 V90 H22 Q-14 14 -9 -16 L-80 -40 Z'));
 g.rotate(-1.48*u);
 function shape(open,up,color){
  const coords=up.match(/-?[\d.]+/g).map(Number);
  let i=0;
  const d=open.replace(/-?[\d.]+/g,n=>{
   const target=i%2?coords[i-1]:-coords[i+1];i++;
   return mix(+n,target);
  });
  if(i!==coords.length||!Number.isFinite(coords.at(-1)))throw Error('Unmatched hand contours');
  const path=new Path(d);
  g.fillStyle=color;g.fill(path);return path;
 }
 // Wrist, little finger, ring, middle, index, thumb. The tips overlap
 // progressively in the upright view instead of forming a flat fan.
 const outline=shape(
  'M-10 20 Q12 0 28 -6 L69 -5 Q84 -7 103 -19 '+
  'Q121 -32 136 -43 Q142 -49 134 -48 Q128 -45 120 -42 '+
  'Q125 -48 128 -52 Q129 -57 122 -53 Q117 -50 110 -45 '+
  'Q113 -49 113 -51 Q112 -56 106 -51 Q96 -41 88 -34 '+
  'Q86 -34 82 -34 Q78 -36 73 -37 Q67 -39 60 -40 '+
  'Q82 -45 93 -57 Q96 -62 90 -61 Q64 -54 45 -54 '+
  'Q31 -53 21 -42 L-10 -10 Z',
  'M7 16 Q15 -11 22 -25 L33 -55 Q36 -63 35 -74 '+
  'Q36 -88 33 -99 Q30 -104 28 -96 Q28 -86 26 -81 '+
  'Q27 -101 20 -116 Q16 -123 15 -115 Q17 -100 14 -92 '+
  'Q13 -113 4 -129 Q-1 -136 -2 -127 Q3 -110 1 -88 '+
  'Q-3 -108 -11 -118 Q-17 -124 -16 -116 Q-8 -93 -7 -61 '+
  'Q-16 -77 -28 -80 Q-34 -80 -29 -73 Q-20 -62 -18 -45 '+
  'Q-17 -33 -8 -22 L-15 27 Z',skin);
 g.clip(outline);
 // Warm shadow from the cuff and the receding edge of the hand.
 shape('M-15 -16 L-4 -21 Q-6 -3 5 5 L-13 24 Z',
       'M-22 10 L-10 1 Q-2 7 30 -10 L-10 46 Z',rose);
 shape('M39 -6 Q69 -7 86 -15 L136 -49 L145 -42 L77 0 Z',
       'M3 6 Q19 -25 20 -46 L36 -94 L40 -54 L18 7 Z','#f0b8ae');
 shape('M63 -5 Q92 -15 106 -33 L126 -55 Q123 -37 101 -21 Z',
       'M14 -46 Q22 -65 20 -87 L17 -117 Q30 -86 23 -63 Z',rose);
 shape('M83 -17 Q97 -30 108 -50 L115 -53 Q107 -29 83 -17 Z',
       'M6 -57 Q11 -80 2 -124 L5 -130 Q17 -83 6 -57 Z','#edb5ad');
 shape('M68 -22 Q80 -28 91 -35 Q82 -24 68 -22 Z',
       'M-1 -59 Q-3 -79 -14 -116 Q-1 -98 -1 -59 Z','#efb6ae');
 // Tapered crease and a narrow reflected plane along the thumb.
 shape('M28 -32 Q39 -37 65 -24 Q43 -33 28 -32 Z',
       'M-7 -21 Q0 -40 -11 -65 Q5 -45 -7 -21 Z',rose);
 shape('M46 -42 Q71 -43 93 -58 Q80 -41 62 -39 Z',
       'M-19 -38 Q-11 -50 -27 -80 Q-14 -67 -8 -48 Z','#f5c6bb');
 shape('M8 -12 Q31 -50 45 -50 L73 -52 Q37 -45 8 -12 Z',
       'M-6 -11 Q-14 -36 -16 -47 L-22 -70 Q-9 -47 -6 -11 Z',light);
 shape('M71 -19 Q75 -25 85 -26 Q77 -23 71 -19 Z',
       'M1 -61 Q6 -66 13 -64 Q6 -65 1 -61 Z','#e9afa7');
 shape('M97 -28 Q114 -44 118 -46 L110 -37 Z',
       'M23 -51 Q31 -76 30 -91 L32 -72 Z',light);
 shape('M25 -33 Q38 -48 49 -49 L39 -44 Z',
       'M-4 -28 Q-10 -41 -6 -56 L0 -48 Z',light);
 shape('M90 -27 Q98 -31 106 -41 Q99 -29 90 -27 Z',
       'M16 -56 Q23 -72 15 -98 Q26 -73 16 -56 Z','#d99693');
 // Thin rim on the shadow side. Avoid a heavy outline at battle scale.
 g.globalAlpha=.38;g.strokeStyle=deep;g.lineWidth=1.25;g.stroke(outline);
 g.restore();
}
