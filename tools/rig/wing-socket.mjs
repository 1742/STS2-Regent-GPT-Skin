// Sample the same pose as the raster pass, after the delayed hand sample.
export function sampleWing(i,bone){
 if(!process.env.GPT_WING_SOCKET)return false;
 const b=bone('chest');
 console.log('socket',i,b.worldX,b.worldY,-Math.atan2(b.c,b.a));
 return true;
}
