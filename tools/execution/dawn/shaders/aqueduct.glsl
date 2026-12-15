vec3 aqueduct(vec3 bg,vec2 st,float f,float v,vec3 white,vec3 gold,vec4 fg){
    vec2 q=((st-translation)/zoom+.5)*vec2(1672.,941.);
    float dt=f-12.;
    float tower=bell((q.x-75.)/2.3)*S(280.,329.,q.y)*S(531.,499.,q.y);
    float beam=S(309.,533.,q.y);
    vec2 orb=q-vec2(75.,300.);
    float wire=bell((length(orb)-49.)/2.7)*bell((dt-1.83)/2.4);
    float wake=dt-1.4-beam*3.42;
    float pillar=tower*bell(wake/1.47);
    float sweep=bell((q.x-75.)/18.)*S(256.,298.,q.y)*S(554.,521.,q.y)*bell(wake/2.14);
    vec3 color=bg;
    color+=white*(.31*wire+.412*pillar)+gold*.19*sweep;
    float span=clamp(q.x,75.,404.);
    float x=span-75.;
    float height=513.2+.21*x+.00163*x*x-.00000335*x*x*x;
    height+=10.61*bell((x-185.)/79.)-7.1*bell((x-43.)/51.);
    if(v>6.5){
        // Measured centres of the illuminated parapet in the scenery painting.
        vec2 b[7]=vec2[7](vec2(75.,515.),vec2(139.,526.),vec2(215.,565.),
            vec2(273.,595.),vec2(306.,608.),vec2(355.,627.),vec2(404.,640.));
        for(int j=0;j<6;j++){
            float h=sat((span-b[j].x)/(b[j+1].x-b[j].x));
            if(span>=b[j].x)height=mix(b[j].y,b[j+1].y,h);
        }
    }
    float distance=q.y-height;
    float body=S(70.,88.,q.x)*S(427.,398.,q.x);
    float travel=(x/332.)*8.91;
    float watch=dt-4.76-travel;
    float light=bell(watch/1.53)*body;
    float line=bell(distance/2.61);
    float glow=bell(distance/12.86);
    float shine=S(-3.,.0,distance)*S(44.,.0,distance);
    float lane=bell(distance/36.)*body;
    vec3 pale=vec3(.242,.103,.257);
    float roof=0.;
    float ribbon=0.;
    vec2 lamps[10]=vec2[10](vec2(141.,517.),vec2(178.,539.),vec2(213.,561.),
        vec2(242.,577.),vec2(270.,593.),vec2(298.,605.),vec2(325.,614.),
        vec2(357.,625.),vec2(429.,609.),vec2(595.,557.));
    for(int j=0;j<10;j++){
        float s=clamp((lamps[j].x-75.)/333.,.0,1.);
        float age=dt-4.28-s*8.67;
        if(j==9)age-=2.47;
        vec2 ud=q-lamps[j];
        float tail=bell(age/1.66);
        float size=8.+12.*tail;
        roof+=(.61*star(ud/941.,size/941.)+.163*bell(length(ud)/26.))*tail;
        float edge=bell(ud.x/1.77)*S(-8.,.0,ud.y)*S(57.,4.,ud.y);
        ribbon+=edge*bell((age-.8)/2.09);
    }
    vec2 base=q-vec2(594.,592.);
    float cupola=bell((length(base)-38.)/3.26)*S(2.,-10.,base.y)*bell((dt-15.13)/2.);
    float bridge=light*(line*.715+glow*.24+shine*.086);
    float arc=bell(base.y/3.)*bell(base.x/215.);
    float tail=bell((dt-15.1)/1.68);
    vec3 path=white*(roof+.543*ribbon+.429*cupola+.24*tail*arc+bridge);
    color+=path*(v>5.5?1.06:.541);
    color+=gold*(.086*lane*light+.14*tail*bell(length(base)/71.));
    if(v>=6.){
        float city=bell(base.y/98.)*bell(base.x/287.);
        float back=bell((dt-4.)/4.1);
        float turn=bell((q.x-608.-(dt-15.)*194.)/196.);
        float shade=bell(distance/41.)*body*bell((watch+3.)/2.);
        color=mix(color,color*vec3(.893,.76,.92)+.064*pale,shade*.58+city*back*.52);
        float arrival=v>=7.?.031+.067*fg.a:.069+.26*fg.a;
        color+=white*turn*arrival*S(13.,17.,dt);
    }
    return color;
}
