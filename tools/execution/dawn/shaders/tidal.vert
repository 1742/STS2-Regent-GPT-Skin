#version 330
in vec2 grid;
uniform float clock;
uniform float cut;
out vec3 position;
out vec4 info;
out vec2 coord;
out float weight;
out float mirror;
float s(float x){return clamp(x,0.,1.);}
float pos(float x){return max(x,0.);}
const float TAU=6.2831853;
void main(){
    mirror=float(gl_InstanceID%2);
    float pass=float(gl_InstanceID/2);
    float u=grid.x*TAU;
    float v=grid.y;
    coord=grid;
    float a=u+pass*.319;
    float sym=abs(cos(a));
    float drift=.481*sin(a*3.+.79)+.216*sin(a*9.+2.71)+.12*sin(a*26.);
    float time=s((clock-84.8-2.42*pass-drift*1.06)/18.2);
    float t=.12*time+time*time*1.68-.8*time*time*time;
    weight=s(time*6.);
    float depth=sin(a);
    float k=1.-pass*.276;
    float flash=sin(7.*a+.9)+.51*cos(16.*a)+.4*sin(27.*a+.71);
    float phi=a+.039*v*(1.-v*.63)*flash+.054*v*v*sin(8.*a+.31*t)+.131*pass*t;
    float wake=cos(8.*a+drift*.77-1.54*t);
    float lip=.31+.69*pow(.5+.5*wake,2.2);
    float fin=.5+.5*sin(23.*a-.21*flash+.86);
    float fibre=sin(53.*a+.41*flash+v)+.43*sin(121.*a+.19*flash+v*2.);
    float size=.114+.843*sym*sym+.08*cos(a)*sym;
    float spires=lip+.287*fin+.058*fibre+.08*drift;
    float speed=.62+.26*lip+.19*fin+.049*fibre;
    float tilt=pow(v,1.64);
    float reach=k*(.22+7.61*t+drift*.54*t);
    float shape=v*(1.14+.52*speed)-.49*tilt;
    float lipTime=s((v-.72)*3.571);
    float curl=lipTime*lipTime*(.41+.72*t);
    float radius=reach*(.73+size*.31);
    float r=radius*(.544+.42*shape+.142*tilt*speed-.094*curl);
    float born=s((t-.18)*1.22);
    float jet=.29+.71*spires;
    float h=k*(.07+2.28*time*jet)*size;
    float eye=s((.91+depth)*.72);
    float height=h*(pow(v,1.53)-.24*curl+.23*lipTime*(1.-lipTime))*cos(.47*pass);
    height+=.13*time*v*(.48+.42*fibre);
    if(cut>=2.){
        r=radius*(.542+.51*shape+.083*tilt*speed-.184*curl);
        height=h*(pow(v,1.92)-.41*curl+.41*lipTime*(1.-lipTime))+.08*time*v*fibre;
    }
    height*=.74+.34*eye;
    if(cut>=3.){
        float whirl=1.-smoothstep(.0,.67,sym);
        float delay=.262*cos(a)*sym;
        float side=.72+.32*cos(a)*sym;
        float sidewind=sin(a*5.+v*1.17-.56*t);
        float shaft=.49+.47*pow(.5+.5*sin(a*5.+v+flash*.29),4.)+.19*fin+.05*fibre;
        float bow=1.76*pow(v,4.)+.94*v+sidewind*.47;
        float curls=smoothstep(.61,.96,v)*(.64+1.39*t+.13*drift);
        float cup=sin(bow*.91)*shaft*(.18+.26*v);
        float curvature=(.16+.43*v-.093*tilt+.27*cup+.23*tilt*shaft);
        float front=1.-smoothstep(-.71,.73,depth);
        r=radius*(.347+curvature+.047*flash*v-.11*curls);
        float shell=v*v*(.69+.062*flash)+cup*v+.086*v*cos(phi*11.);
        height=h*shell*(1.22+.51*side-.11*pass);
        float waterfall=smoothstep(.73,.98,v)*.27*sin(curls+.41);
        height*=1.-waterfall+.23*sidewind;
        height*=.34+.66*sym;
        float lift=smoothstep(.14,.31,v);
        height+=.079*t*lift*(.63+.12*fibre)*sym;
        if(cut>=4.&&cut<6.){
            float top=pow(v,1.38);
            float e=pos((v-.47)*1.886);
            float angle=e*(.58+2.68*born+.43*sidewind+.2*flash);
            float toe=fract(a*.15915494);
            float speedUp=.21*shaft+.89;
            float sweep=.34+.11*side+.06*sidewind;
            r=radius*(.428+.19*v+.42*min(v,.47)+.21*top*shaft-.069*e+.184*e*sin(angle)+.053*flash*top);
            float liftOff=pow(v,1.56)*(.68+.26*shaft)-.14*e;
            float backspin=e*(.26+.11*shaft)*(1.-cos(angle+.41*flash));
            height=h*(liftOff+backspin)*speedUp;
            height*=.45+.67*sym*side-.09*front;
            height+=.07*t*v*sym*fibre;
        }
        if(cut>=5.&&cut<6.){
            // Keep the near, rolled lip and the moving mirror in the hybrid.
            height*=.57+.48*front;
            height*=.19+.81*smoothstep(.38,.79,sym);
            r*=1.066;
        }
        if(cut>=6.){
            float sweep=smoothstep(.43,.98,v);
            float jetHeight=.74+.29*sin(phi*4.+v*.68)+.12*fin;
            float sideBias=smoothstep(-.37,.11,cos(a));
            float retire=smoothstep(.79,1.,t);
            height*=mix(.671,.826,sideBias)*jetHeight;
            float normalised=r*cos(phi)/max(.76,9.56+r*sin(phi));
            float behind=smoothstep(.42,.61,-normalised);
            height*=mix(.61+.39*behind,1.,sideBias);
            height*=1.-.29*retire;
            r*=1.13+.081*retire;
            if(cut>=7.){
                float tube=.16*sweep*smoothstep(.24,1.,t);
                r-=tube*reach*sin(v*4.+sidewind);
                float kicked=(.26*fin+.73*pow(.5+.5*flash*.51,2.))*v;
                height*=1.19+.27*kicked;
            }
        }
    }
    vec2 axis=vec2(cos(phi),sin(phi));
    float z=9.56+r*axis.y;
    float y=(1.-2.*mirror)*height;
    position=vec3(r*axis.x,y,z);
    info=vec4(a,v,lip,time);
    // Perspective interpolation is retained in clip w, including for the mirror.
    vec2 p=vec2(position.x,.92-y)/z-vec2(0.,.074);
    if(cut>=3.)p.x*=.773;
    gl_Position=vec4(p.x*z,(2.*p.y+.12)*z,.73*z-2.54,z);
}
