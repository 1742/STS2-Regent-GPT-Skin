// Coordinates are pixels in the original 1672 x 941 illustration.
vec3 street_lantern(vec3 scene, vec2 p, float cycle) {
    float t = clamp((cycle - .06) / .67, 0., 1.);
    // Follow the cobbles towards the market, then turn uphill behind the stalls.
    vec2 a = mix(vec2(812.,534.), vec2(850.,518.), t);
    vec2 b = mix(vec2(850.,518.), vec2(958.,503.), t);
    vec2 c = mix(vec2(958.,503.), vec2(882.,439.), t);
    vec2 lamp = mix(mix(a,b,t), mix(b,c,t), t);
    float near_stall = smoothstep(.60,.625,t) * (1. - smoothstep(.70,.735,t));
    float visible = smoothstep(0.,.07,t) * (1. - smoothstep(.93,1.,t)) * (1. - near_stall);
    vec2 d = (p - lamp) / mix(1.,.78,t);
    float wick = exp(-dot(d,d) / 5.5);
    float halo = exp(-dot(d,d) / 78.);
    vec2 ground = (d - vec2(0.,4.5)) / vec2(8.,2.6);
    float spill = exp(-dot(ground,ground));
    return scene + visible * (vec3(1.,.81,.35)*wick + vec3(.68,.27,.055)*halo + vec3(.25,.095,.015)*spill);
}

float terrace_cloud_noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}

vec3 moon_wisp(vec3 scene, vec2 p, float cycle) {
    float t = clamp((cycle - .32) / .66, 0., 1.);
    vec2 d = p - vec2(mix(423.,670.,t), mix(69.,39.,t));
    float fringe = terrace_cloud_noise(d / vec2(29.,7.));
    float detail = terrace_cloud_noise(d / vec2(12.,4.));
    float line = d.y + .09*d.x + 3.3*sin(d.x*.045) + 5.*(fringe-.5);
    float width = 3.5 + 6.*fringe;
    float shape = exp(-line*line/(width*width)) * (1.-smoothstep(34.,82.,abs(d.x)));
    float mist = shape*(.32+.47*fringe+.16*detail) * smoothstep(0.,.14,t)*(1.-smoothstep(.85,1.,t));
    return mix(scene,vec3(.30,.32,.49),mist);
}

vec4 terrace_night(vec4 scene, vec2 uv, float phase) {
    vec2 p = uv * vec2(1672.,941.);
    float cycle = phase / TAU;
    if (p.x > 789. && p.x < 938. && p.y > 419. && p.y < 553.)
        scene.rgb = street_lantern(scene.rgb,p,cycle);
    if (p.x > 337. && p.x < 756. && p.y < 110.)
        scene.rgb = moon_wisp(scene.rgb,p,cycle);
    return scene;
}
