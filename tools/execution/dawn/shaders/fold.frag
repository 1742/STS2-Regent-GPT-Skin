#version 330
in vec3 triangle;
in vec3 paperTone;
out vec4 color;
void main(){
    vec3 span=triangle/max(fwidth(triangle),vec3(.00001));
    float edge=min(min(span.x,span.y),span.z);
    float line=1.-smoothstep(.25,1.4,edge);
    vec3 col=mix(paperTone,paperTone*vec3(.87,.67,.468),.67*line);
    col+=vec3(.107,.067,.053)*smoothstep(.25,.96,triangle.x);
    color=vec4(col,1.);
}
