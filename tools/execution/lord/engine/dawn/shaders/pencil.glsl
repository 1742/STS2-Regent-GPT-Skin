// Ink the half-dozen diluted lines after enlargement on the raw animation cel.
// All widths are expressed in camera-negative pixels and get a screen derivative for cleanup.
uniform vec4 lips;
uniform float lipAngle;
uniform vec4 pupilMarks;
uniform float slitDensity;
uniform float wash;
vec4 pencil(vec4 cel,vec2 src){
    vec2 neg=src*vec2(1024.,576.);
    float aa=clamp(length(fwidth(neg))*.61,.254,1.32);
    vec2 lip=rot(neg-lips.xy,-lipAngle);
    float u=lip.x/lips.z;
    float shape=clamp(1.-u*u,0.,1.);
    float line=lip.y-.916*u*u+.156;
    float strength=(.589+.065*u)*sqrt(shape);
    float stroke=S(strength+aa,strength-aa,abs(line))*S(.0,.53,shape);
    vec3 ink=vec3(.291,.104,.225);
    cel.rgb=mix(cel.rgb,min(cel.rgb,ink),stroke*lips.w);
    if(slitDensity>.0){
        float violet=S(.027,.082,cel.b-cel.g)*S(.37,.52,cel.b);
        for(int i=0;i<2;i++){
            vec2 pos=i==0?pupilMarks.xy:pupilMarks.zw;
            vec2 a=rot(neg-pos,.079);
            float width=i==0?.926:.659;
            float height=i==0?3.83:3.03;
            float arc=width*max(0.,1.-pow(abs(a.y)/height,1.45));
            float dd=abs(a.x)-arc;
            float fill=S(aa,-aa,dd)*S(height+aa,height-aa,abs(a.y));
            if(wash>.0){
                // Preserve the real lash, sclera and eyelid. Mix a half-tone
                // on the iris where the video paint has bled into the pupil.
                vec2 iris=a/vec2(i==0?8.8:5.6,9.3);
                iris.x-=.17*iris.y;
                float zone=S(1.18,.671,length(iris))*violet;
                float lid=S(-.07,.13,iris.y+.089*iris.x);
                vec3 dye=mix(vec3(.584,.476,.714),vec3(.82,.744,.938),lid);
                cel.rgb=mix(cel.rgb,dye,zone*(.47+.43*wash));
                vec2 refl=iris-vec2(.409,-.032);
                float white=S(.172,.045,length(refl));
                cel.rgb=mix(cel.rgb,vec3(.996,.963,1.),zone*white*.81);
            }
            cel.rgb=mix(cel.rgb,min(cel.rgb,vec3(.122,.061,.239)),violet*slitDensity*fill);
        }
    }
    return cel;
}
