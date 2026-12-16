// Dawn's horizontal architecture occupies a plane independently of the slanted lip.
vec3 capital(Gap g){
    float n=realShot;
    float u=S(191.,269.,n);
    float scale=.76-.18*S(204.,244.,n)+.14*S(257.,290.,n);
    vec2 p=(uv-epicenter)*ASP;
    float bank=.32-.26*u;
    vec2 ray=rot(p,bank);
    ray.y+=.025*ray.x*ray.x;
    vec2 q=ray/(ASP*scale);
    q.x=-q.x;
    // The viaduct recedes to the sun. Keep parallax out of the clock tower.
    vec2 texel=vec2(.626,.452)+q;
    float clouds=S(.57,.75,texel.y);
    float vel=(n-221.)*.002;
    texel.x+=clouds*(vel+.005*wisps(q*6.-vel));
    texel.y+=clouds*(.017*wisps(9.*q+vel)-.041*u);
    vec2 openSky=texel;
    vec2 edge=texel-.5;
    texel=.5+sign(edge)*(min(abs(edge),vec2(.39))+.108*tanh(max(vec2(0.),abs(edge)-.39)/.108));
    vec3 city0=texture(gilded,texel).rgb;
    // Foreground cloud bank crosses the near abutment at a shallower angle.
    // Reuse the cloud-only margin from the opposite side, never repeat the tower.
    vec2 bankUV=vec2(.176-.39*(openSky.x-.95)-.023*u,
                     .43+.66*(openSky.y-.52)+.058*u+.08*(openSky.x-1.));
    float scallop=wisps(bankUV*24.);
    float cover=S(.937,1.028,openSky.x+.061*(scallop-.48)+.134*(openSky.y-.52));
    bankUV.x=.019+abs(bankUV.x-.019);
    vec3 cumulus=texture(gilded,clamp(bankUV,vec2(.012),vec2(.185,.986))).rgb;
    city0=mix(city0,mix(cumulus,vec3(1.,.766,.478),.155),cover);
    float beam0=bell(ray.y/.004)*bell(ray.x/.451);
    float glint=bell(length(ray)/.087)+.4*bell(length(ray)/.21);
    float rim=S(-.002,-.04,g.inner);
    float hot0=S(180.,213.,n);
    vec3 gold=mix(vec3(.88,.49,.21),vec3(1.03,.964,.89),.37+.63*hot0);
    vec3 scene=pow(city0,vec3(1.98,2.01,2.1)) *gold;
    scene+=vec3(.53,.235,.074)*pow(lum(city0),7.)*(1.-hot0);
    scene+=vec3(1.,.781,.361)*(.42*beam0+.271*glint+.297*dotstars(ray+vec2(vel*.61,vel),28.,18.));
    return scene*(.77+.23*rim)*gainDusk;
}
