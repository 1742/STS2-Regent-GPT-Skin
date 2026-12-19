// Match the painted layer behind the suspension. Slide past the stars
// on the overhead arc, then reveal the low cloud bank past her shoulder.
uniform sampler2D lakeSky;
vec3 paintedNight(vec2 screen, vec2 bend, float actorFrame){
    float t=actorFrame;
    float lift=S(36.,62.,t);
    float overHead=S(53.,83.,t);
    float shoulder=S(78.,99.,t);
    float cut=S(98.,106.,t);
    float settle=S(106.,125.,t);
    float span=.50+.08*lift-.085*overHead+.042*shoulder+.198*cut+.098*settle;
    vec2 center=vec2(.387+.23*lift+.111*overHead-.207*shoulder-.035*cut+.013*settle,
                     .376+.104*lift-.137*overHead+.112*shoulder+.085*cut+.026*settle);
    vec2 pos=center+(screen-.5)*span;
    // Slight refraction limited to the opening of the existing sword cut.
    pos+=clamp(bend,vec2(-.009),vec2(.009))*.4;
    return texture(lakeSky,pos).rgb*1.045;
}
