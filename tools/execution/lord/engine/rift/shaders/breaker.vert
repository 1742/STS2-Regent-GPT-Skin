#version 330
// Crown of the returning horizon. Positive z points away. Coordinates in water-height units.
in vec2 st;
uniform float clock,horizon,launch;
uniform int form;
out vec3 point,gate;
out vec4 trace;
out vec3 launchsite;
flat out int reflected;
flat out int family;
const float PI=3.141592654;
float bell(float x){return exp(-x*x);}
void main(){
    int pass=gl_InstanceID/2;
    family=pass;
    float j=float(pass);
    float reverse=float(gl_InstanceID%2);
    reflected=gl_InstanceID%2;
    float u=st.x*PI*2.;
    float v=st.y;
    float a=u+.714*j;
    float asym=.64*sin(a*5.+.9)+.229*sin(a*9.-1.1)+.132*sin(a*32.1+.7)+.061*sin(a*81.);
    float dt=clock-launch-j*1.746+.4*asym;
    float t=clamp(dt/18.,0.,1.2);
    float rate=max(0.,dt);
    float age=rate/16.;
    float body=.131*rate;
    float curl=smoothstep(.55,1.,v);
    float flank=smoothstep(.23,.93,abs(cos(a)));
    float shoulder=smoothstep(-.4,.6,cos(a));
    float face=smoothstep(-.74,.1,sin(a));
    float chip=.51+.49*cos(21.*a+.43*sin(7.*a)+1.041*j);
    float bank=.51+.49*sin(a*9.+1.733+j*2.7);
    float crest=pow(.81*bank+.19*chip,3.72);
    float brush=sin(37.*a+asym*.71+.63*j)+.4*sin(73.*a+.72)+.131*sin(153.*a+1.62);
    float feather=.24+.73*crest+.24*chip+.109*brush;
    float wing=mix(.67,1.18,shoulder)*mix(.167,1.,flank)*mix(.91,1.,face);
    float height=mix(1.075,.62,clamp(j*.51,.0,1.));
    float angle=a+.085*asym*v*v+.067*t*v*(sin(17.*a)+.54*sin(3.*a));
    float speed=.742- .096*j;
    float launchSpeed=.341+.196*feather;
    float grav=.033;
    float mass=1.;
    if(form==2||form>=4){
        // Steep black basins and a serrated leading edge.
        wing=mix(.83,1.176,shoulder)*mix(.224,1.,flank);
        launchSpeed=.37+.338*feather;
        speed=.853-.132*j;
        grav=.048;
        angle+=.016*asym*v;
    }
    if(form==3){
        // Long outward-reaching fountains. Different exit velocities along the lip.
        float vent=pow(.5+.5*cos(7.*a+asym+.11),2.41);
        launchSpeed=.189+.432*vent+.257*chip+.092*brush;
        angle+=.038*v*sin(a*5.15+.33*t);
        wing=(.61+.43*shoulder)*(.164+.827*flank);
        speed=.932-.201*j;
        grav=.039;
    }
    if(form>=4){
        float knee=sin(5.*a+asym-.37*j);
        wing*=.932+.113*knee;
        angle+=.026*asym*v*v;
        launchSpeed*=.958;
        if(form==5)wing*=.87;
    }
    if(pass==2){
        speed=.391;
        launchSpeed=1.406*launchSpeed;
        grav*=1.61;
        wing*=.72;
    }
    float energy=smoothstep(.0,.052,age);
    vec2 unit=vec2(cos(angle),sin(angle));
    float z0=14.741;
    float focus=1.282;
    float x0=.084*1.77777*z0/focus;
    float H0=1.0;
    float nearBias=1.-smoothstep(-1.,-.1,unit.y);
    float width=max(.081,.201+speed*rate);
    float acceleration=(.0043+.004*nearBias)*rate*rate;
    float slope=.56+.443*v+.092*feather*v;
    float blade=sin(3.7*v+3.37*t+.26*asym)*curl;
    float S=width*(slope+.069*blade+.047*asym+.059*t*feather*curl)+acceleration;
    float z=z0+S*unit.y;
    float phase=max(.0,rate-.376*(1.-v));
    float ballistic=max(.0,phase*launchSpeed-.5*grav*phase*phase);
    float falloff=smoothstep(.27,.99,age);
    float coat=pow(v,1.43)*(.88+.28*v-.164*curl)+.09*curl*sin(1.873*PI*v+1.17*t+.47*asym);
    if(form==1)coat=pow(v,1.776)*(.871+.27*sin(5.*v+1.73*age));
    if(form==3)coat=pow(v,1.734)*(.96+.212*sin(7.*v-.87*t));
    float floaters=.062*(.3*asym+brush)*v*smoothstep(.0,.37,t);
    float rise=(ballistic*height*wing*coat+floaters)*energy;
    // Front part of the wave is a low running trough. It can pass under the camera.
    rise*=mix(1.,.33,smoothstep(.67,.976,nearBias)*smoothstep(.204,.714,t));
    rise=max(.0,rise);
    launchsite=vec3(x0,0.,z0);
    point=launchsite+vec3(S*unit.x,rise*(1.-2.*reverse),S*unit.y);
    vec2 xy=vec2(point.x,(H0-point.y))*focus;
    gate=vec3(xy.x/1.77777778,xy.y,z);
    trace=vec4(a,v,t,energy);
    gl_Position=vec4(2.*gate.x,2.*xy.y+(2.*horizon-1.)*z,.946*z-1.535,z);
}
