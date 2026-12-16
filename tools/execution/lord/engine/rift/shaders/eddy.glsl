// Off-axis gravitational focus on each shore. The apparent edge itself is never displaced.
vec2 deflect(Gap g,float u,float side,int path){
    float j=slashTime;
    float open=S(.021,.223,aRadius);
    float slide=.21*open+.058*S(224.,264.,j);
    float down=step(.0,side);
    float station=g.s+mix(.117-.12*open,-.121-slide,down);
    float local=bell(station/(down>.5?.371:.43));
    float height=max(.0,g.dark);
    float extent=.074+.132*lip+.034*open;
    float v=height/extent;
    float spread=.18+.095*lip;
    float near=exp(-v*3.74);
    float wide=exp(-v*1.619);
    float knee=bell((v-.195-.226*local)/(.217+.057*local));
    float pull=.268*open+.1;
    float under=mix(.631,.561,down);
    float left=bell((g.s+.381)/.254);
    float rack=1.+.318*down-.384*left;
    float N=-side*(.168*wide-.038*knee);
    float T=side*.18*local*(near-.447*knee);
    if(path==13){
        // One wide pull with a counter-turn near the lower lip only.
        float k=bell((station-.066)/.31);
        float echo=bell((v-.317-.218*local-.129*station)/(.225+.211*k));
        float tension=bell((v-.286)/.335);
        N=-side*((.184-.083*local)*wide+.018*near-(.024+.073*local)*echo);
        T=down>.5?.224*local*(.858*near-.476*echo)-.074*left*wide:
                      -.131*local*wide+.127*station*local*tension;
        T+=.071*station*local*near;
    }else if(path==14){
        // Image of a distant star through the two curved walls of a plunging slit.
        float radius=.096+.16*local;
        float w=.236+.21*open;
        vec2 d=vec2(.562*station,height+.116);
        vec2 bent=d*(.038/(.024+dot(d,d)));
        float diff=bell((v-.195-.276*local-.198*station)/(.192+.066*local));
        N=-side*(bent.y*wide+.062*near-.087*diff*local);
        T=-(bent.x+.157*left)*wide +side*.175*local*(1.28*near-.447*diff);
        T+=.047*local*wide;
    }else if(path==15){
        // Tangential stretching in the lower, deeper part and a quiet upper bank.
        float x=station+.046;
        float kt=bell(x/.317);
        float returnLine=.194+.264*kt+.128*x;
        float wrap=bell((v-returnLine)/(.191+.091*kt));
        float fall=exp(-v*1.224);
        float reach=.746+.278*down;
        N=-side*mix(.156*wide-.054*local*knee,.13*fall+.037*near-.081*wrap*kt,down);
        T=mix(-.161*local*wide+.095*station*near,
              .284*kt*(1.064*near-.344*wrap)-.158*left*wide,down);
        T+=station*kt*wide*.256;
    }else{
        // Project a mantle of motion that runs parallel to the dark axis at contact.
        float x=station+.007;
        float D=.193+.249*local+.041*x;
        float returnWave=bell((v-D)/(.236+.119*open));
        float tight=exp(-v*4.63);
        float broad=exp(-v*1.8);
        N=-side*mix((.132+.036*left)*broad+.034*tight-.051*local*returnWave,
                      (.172-.091*local)*broad+.016*tight-.067*local*returnWave,down);
        T=mix(-.128*local*broad-.074*left*tight,
               .282*local*(1.048*tight-.319*returnWave)-.072*left*wide,down);
        T+=.154*x*local*returnWave;
    }
    return vec2(T,N);
}
