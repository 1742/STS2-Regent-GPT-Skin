// Flood front in world metres. Project the plane rather than growing rings in screen space.
// Each of the two white crests has a dark lee. A second return arrives from behind the gate.
uniform float surge;
vec3 surf(vec3 col,vec2 p,vec2 sunray,float f,float amount){
    float k=S(85.,91.,f);
    vec2 pos=p;
    float reach=max(.013,.074+pos.y);
    float z=.92/reach;
    vec2 world=vec2(pos.x/reach,z-9.56);
    float r=length(world);
    vec2 axis=world/max(.0001,r);
    float ch=atan(world.y,world.x);
    float t=sat((f-84.)/20.);
    float velocity=8.81*(.63*t+.37*t*t);
    float oldr=r-velocity;
    float swellA=.041*sin(ch*13.+.041*f)+.035*sin(ch*29.+.071*f)
                +.046*sin(ch*7.-1.23);
    float ridge=oldr-.1*t-(.29+1.07*t)*swellA;
    float px=clamp(fwidth(ridge),.004,.21);
    float w=.079+.084*t;
    float brim=bell(ridge/(.036+.72*px));
    float top=bell((ridge-.126)/(.023+.61*px));
    float glint=noise(vec2(world.x*18.,r*3.+.31*f));
    float rough=wisps(world*vec2(6.32,3.83)-vec2(.13*f,.027*f));
    float strand=bell((ridge+.18+.124*(rough-.5))/(.017+px));
    float crest=bell(ridge/(.081+.124*t));
    float back=bell((ridge+.61)/(.043+.061*t));
    float hollow=bell((ridge+.34)/(.26+.18*t));
    float stop=S(-.027,.011,pos.y)*k;
    float intensity=amount*stop*sat(.84-.19*axis.y);
    float focus=bell(ridge/.574);
    vec2 lens=vec2(.02,.068)*axis*intensity*focus;
    vec3 under=texture(china,uv+lens).rgb;
    vec3 print=mix(col,under,focus*.63);
    float well=.76*hollow+.17*bell((ridge+.87)/.34);
    vec3 umbra=vec3(.091,.032,.178)+.214*col;
    print=mix(print,umbra,well*(.51+.51*rough));
    float foam=brim*.96+crest*(.48+.71*rough)+back*.74+top*.21+strand*.37;
    vec3 drive=vec3(1.31,.804,.37)*foam+vec3(.93,1.01,1.21)*brim*glint;
    float tongue=bell((ridge-.21-.37*rough)/.053)*S(.42,.73,glint);
    float trail=S(-.133,-.32,ridge)*S(-2.93,-.61,ridge)*pow(rough,4.);
    drive+=vec3(1.05,.63,.33)*(tongue+.821*trail);
    print+=drive;
    col=mix(col,print,sat(intensity));
    // One light going down and a second rising out of the water meet along the same vanishing line.
    float drop=S(84.,92.,f)*S(100.,94.,f);
    float ring=bell((f-93.)/2.06);
    float center=bell(pos.x/.194);
    float column=bell(pos.x/(.002+.051*ring));
    float peel=bell((abs(pos.x)-.011-.036*ring)/.002);
    float high=S(-.14,.013,sunray.y)*S(.148,-.032,pos.y);
    float bar=bell(pos.y/(.016+.022*ring))+.75*bell((pos.y-.003)/.0037);
    vec3 coreLight=vec3(1.024,.879,.633);
    vec3 sky=vec3(1.173,.573,.176);
    col+=amount*bar*ring*sky*(.248+.59*center)*(.56+.44*bell(pos.x/.43));
    col+=amount*high*coreLight*((column+.52*peel)*drop+ring*.21*center);
    float front=length(vec2(pos.x,pos.y*1.16));
    float wind=sat((f-91.)/11.);
    float air=front-.026-1.56*pow(wind,1.72);
    float lensring=bell(air/.031)+.371*bell((air+.08)/.016);
    col+=amount*vec3(1.,.833,.62)*lensring*(.153+.084*rough)*S(91.,95.,f);
    col+=amount*sky*ring*.151*bell(length(vec2(p.x,pos.y*1.48))/.45);
    return col;
}
