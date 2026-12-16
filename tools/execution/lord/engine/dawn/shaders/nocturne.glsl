// The last reflection of the violet star. As the arm opens, the sky accelerates
// while the face goes still. Cold light on the upper planes closes to the lash.
uniform float penumbra;
uniform float cue;
uniform float veil;
vec3 phaseLight(vec3 col, vec3 cel0, float skin, float rim, float edge, vec2 q, float l){
    float phase=S(-34.,-14.,cue)*S(-1.,-9.,cue);
    float line=q.y+.27*q.x-.087*q.x*q.x;
    float height=.039+.579*(1.-S(-34.,-16.,cue));
    float profile=.027*(l-.5)+.018*skin+.013*edge;
    float gap=line-profile;
    float cap=S(height+.014,height-.003,gap);
    float cross=S(-height-.01,-height+.003,gap);
    float halo=bell((gap-height)*29.)+.56*bell((gap+height)*30.);
    float lit=cap*cross;
    float plane=S(.505,.72,l);
    vec3 body=col*mix(vec3(.642,.664,.86),vec3(.84,.861,1.02),plane);
    body=mix(body,body*vec3(.91,.9,.97),phase);
    vec3 glaze=col*mix(vec3(1.118,1.15,1.103),vec3(1.151,1.098,1.065),skin);
    float glimpse=bell(q.x/.299)*bell(q.y/.143);
    vec3 w=mix(body,glaze, (.553+.447*glimpse)*lit + .15*glimpse*(1.-lit));
    w+=vec3(.201,.289,.425)*halo*phase*plane;
    w+=vec3(.408,.433,.797)*rim*(.84+.32*edge);
    w+=vec3(.18,.142,.324)*edge*(.37+.72*phase);
    w+=vec3(.043,.056,.113)*phase*glimpse;
    if(veil>.5){
        // The shadow has two planes. Leave the eye in a cold middle value.
        float paper=S(.71,.918,l);
        vec3 open=col*mix(vec3(1.,1.036,1.063),vec3(1.045,1.019,1.012),skin);
        float catches=bell(q.x/.257)*bell(q.y/.116);
        float wedge=S(height+.008,height-.008,line-.62*profile)*
                    S(-height-.006,-height+.004,line-.62*profile);
        w=mix(body,open,wedge*(.64+.29*catches)+.318*catches*(1.-wedge));
        w+=vec3(.085,.115,.217)*halo*phase*plane*(1.-.55*paper);
        w+=vec3(.361,.403,.69)*(rim*.87+edge*(.36+.38*phase));
        w+=vec3(.037,.035,.053)*phase*wedge*catches;
    }
    w=mix(col, w,penumbra);
    return w;
}
