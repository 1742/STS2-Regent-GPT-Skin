// Runs in the H-7 scene. Filter the transparent take before sky, ink and hair.
async function landing(){
 useTake=useHold=true
 img.in=await loadImage('art/H0.png');img.out=await loadImage('art/H.png');img.bg=await loadImage('art/'+spec.bg+'.png')
 await eclipseLayout.prepareInserts(true)
 const hand=require('./lord-hand.cjs'),blade=require('./lord-blade.cjs')
 const layer=createCanvas(W,H),ctx=layer.getContext('2d')
 ctx.imageSmoothingQuality=g.imageSmoothingQuality='high'
 for(let f=0;f<settle;f++){
   await actor(f)
   g.clearRect(0,0,W,H)
   sky(f)
   if(f<24)drawHero(f)
   else{
     const q=cameraWeight(f),z=(1.009+.58*q)/1.009
     // Undo the camera push for the contour filters. H1 settles a few pixels
     // higher than Hhold until the last exposure.
     const dy=f<27?-5:f<32?-3:f<36?-2:f<39?-1:0
     ctx.clearRect(0,0,W,H)
     ctx.drawImage(keyed,755*(1-1.009),370*(1-1.009)-dy,W*1.009,H*1.009)
     hand(ctx);hand(ctx,true)
     if(f>=28)blade(ctx)
     g.save();g.translate(755-134*q,370-68*q);g.rotate(-.33*q);g.scale(z,z)
     g.drawImage(layer,-755,-370+dy);g.restore()
   }
   proofInk(f);edge(f);hair(f);highlights(f)
   fs.writeFileSync(__dirname+'/tail-'+f+'.rgba',surface.data())
 }
}
landing()
