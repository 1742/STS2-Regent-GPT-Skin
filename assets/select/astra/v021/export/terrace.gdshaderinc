// The two halves of the texture hold the empty terrace and transparent Astra.
uniform bool alternate = false;
uniform sampler2D regalia : source_color, filter_linear, repeat_disable;

vec4 terrace_scene(vec2 uv, float phase) {
    vec2 size = vec2(1672., 941.);
    vec2 p = uv * size;
    vec2 margin = 0.5 / size;
    vec2 plate_uv = clamp(uv, margin, 1. - margin);
    vec3 city = texture(regalia, vec2(plate_uv.x * 0.5, plate_uv.y)).rgb;

    // Distant windows twinkle in groups, leaving stone and moonlight steady.
    float lit = smoothstep(0.12, 0.48, city.r - city.b) * smoothstep(0.32, 0.8, city.r);
    float district = (1. - smoothstep(1040., 1180., p.x)) * (1. - smoothstep(480., 600., p.y));
    city *= 1. + district * lit * 0.13 * sin(2. * phase + p.x * .046 + .015 * p.y);

    // The roots are still. The wave gains amplitude and lags towards the hair tips.
    float ends = smoothstep(1310., 1630., p.x) * smoothstep(180., 345., p.y);
    float wave = 2. * phase - 1.8 * ends + p.y * .005;
    vec2 shift = ends * vec2(5.4 * sin(wave), 10. * sin(wave + .6));
    // The wrist and fingers stay planted. Only the hanging fabric catches the wind.
    float sleeve = (1. - smoothstep(1160., 1260., p.x)) * smoothstep(592., 826., p.y);
    shift += sleeve * vec2(4.4 * sin(2. * phase - p.y * .003), 1.8 * sin(2. * phase + .4));
    float breath = (1. - smoothstep(0., 185., length((p - vec2(1285., 386.)) * vec2(.95, 1.2))));
    shift.y -= 2.0 * breath * sin(3. * phase);
    vec2 actor_uv = clamp((p - shift) / size, margin, 1. - margin);
    vec4 actor = texture(regalia, vec2(.5 + .5 * actor_uv.x, actor_uv.y));
    return vec4(mix(city, actor.rgb, actor.a), 1.);
}
