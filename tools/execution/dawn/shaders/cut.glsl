// Parameters in camera space. Positive displacement opens the lower bank.
// Both lips begin straight. Once the initial cut travels across screen the sky is elastic.
void banks(vec2 q,out float d,out float span,out float side,out float bend,out float grain,out float dy){
    float x=q.x;
    float flex=S(8.,69.,age);
    float sharp=S(1.,18.,age);
    float root=(x+.81)/2.31;
    float leaf=sqrt(max(.0003,1.-sq((root-.5)*2.)));
    leaf*=S(-.015,.112,root)*S(1.09,.91,root);
    float shell=leaf*(.89+.36*x-.083*x*x);
    float slide=flex*(.036-.067*x+.038*sin(x*3.25+1.06));
    slide=mix(slide,flex*(.053-.048*x+.008*cos(2.*x+.3)),opal);
    float cy=opening*(.105-.073*x)+slide;
    side=q.y>cy?1.:-1.;
    float billow=.081*side*flex*sin(4.3*x+side*.35+1.76);
    grain=wisps(vec2(x*5.+.182*time,side*.6+9.))-.5;
    float roll=.53*cos(13.*x+2.2*side-.66*time)+.47*sin(17.*x-.76*time);
    float wf=opening*(.437*sail*shell+billow+.015*grain-.0095*roll);
    wf=mix(wf,opening*(.413*sail*shell+.033*sin(4.2*x+.86)*side*flex+.004*grain-.002*roll),opal);
    wf+=day*flex*opening*(.024*sin(x*3.-.44+side*.35)+.008*grain-.003*roll);
    float hairline=(.0041+.0036*S(2.,14.,age))*(1.-.17*x)*crack;
    hairline*=1.-speed*.246*S(21.,3.,age);
    span=max(.00001,hairline+max(wf,.0)+sharp*(.0016+.006*flex)*grain);
    if(depthPass>5.5){
        // Give the two halves separate inertia. The far edge sees the shear first.
        float surge=S(22.,53.,age)*S(94.,73.,age);
        float flap=S(-.809,.73,x)*surge;
        float wave=.64*sin(3.82*x+.031*age)+.37*sin(7.7*x-.063*age+.8*side);
        span+=flap*(.022+.025*wave-.009*side)*(.69+.31*sharp);
        span+=.026*surge*bell((x+.039)/.384)*S(-.22,-.74,side);
    }
    dy=q.y-cy;
    d=abs(dy)-span;
    bend=sharp*(1.-exp(-opening*5.1));
}

vec2 bendPlane(vec2 q,float d,float size,float side,float bend,float grain,float dy){
    float r=max(d,0.);
    float field=exp(-r*(3.2+2.7*abs(q.x)));
    float lip=exp(-r*(13.-2.*q.x));
    float pull=.33*opening+(.061+.13*scenario+.057*day)*bend;
    float wake=.57+.43*sin(q.x*4.+side*1.55+r*7.+time*.82);
    vec2 st=q;
    st.x-=side*(crack*.011+pull*(.5+.61*wake))*(.28*field+.72*lip);
    st.y=dy-side*size*(.53+.47*field);
    st.y+=side*(.018*S(3.,29.,age)+(.033+.066*scenario)*bend*wake)*sin(5.3*q.x+side*1.76+time*.4)*field;
    st.y+=side*bend*grain*.019*lip;
    float angle=(.28+.12*scenario)*bend*field*side;
    angle+=day*side*field*bend*(.036+.071*wake);
    st=rot(st-vec2(.221,.02),angle)+vec2(.221,.02);
    if(swell>.0){
        if(depthPass>5.5){
            float arch=S(12.,54.,age)*S(97.,79.,age);
            float fold=bell((r-.094)/.16);
            float pin=bell((q.x-.551)/.437);
            float change=sin(6.43*q.x+.047*age+.88*side);
            st.x+=side*arch*fold*.067*pin*change;
            st.y+=side*arch*pin*.076*fold;
        }
        float rolling=S(3.,57.,age)*swell;
        st.x-=side*(.073+.031*sin(q.x*9.+side*2.41))*rolling*exp(-r*6.1);
        st.y+=side*.057*sin(4.43*q.x+1.2*side+.63*time)*field*rolling;
        st=rot(st-vec2(.147,.04),side*rolling*(.153*lip+.11*field))+vec2(.147,.04);
        if(tempest>=5.){
            // Change tangent on approach to the fault, without dislodging the pole.
            float roll=S(12.,53.,age)*S(99.,68.,age);
            float whirl=S(.0,.33,q.x+.19)*S(1.22,.86,q.x);
            float offset=side*roll*(.33+.67*whirl);
            float slip=bell((r-.051)/.092);
            float shear=sin(6.17*q.x+side*2.3-.023*age);
            st.x+=offset*(.071*shear*slip-.063*field);
            st.y+=offset*(.025+.024*shear)*slip;
        }
    }
    return st;
}
