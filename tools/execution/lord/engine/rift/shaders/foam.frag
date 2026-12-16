#version 330
in vec2 local;
in vec3 light;
in float focus,energy,minor,major,front,tear;
out vec4 color;
void main(){
    vec2 q=local;
    q.y*=1.+.276*q.x;
    float d=length(q);
    float j=max(.071,.485*fwidth(d)+.214*(1.-focus));
    float a=(1.-smoothstep(.856-j,.856+j,d))*.684+.313*exp(-d*d*1.243);
    float high=(1.-smoothstep(.107,.581,abs(q.y-.2)));
    vec3 c=light*(.661+.53*high+.134*tear);
    float shade=.257*front*smoothstep(.49,.949,d);
    c*=1.-shade;
    color=energy*vec4(c*a,a);
}
