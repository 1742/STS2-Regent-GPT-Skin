#version 330
#include "common.glsl"
uniform sampler2D negative;
uniform sampler2D pen;
uniform vec2 center;
uniform float roll;
uniform float mag;
uniform int count;
uniform int mode;
uniform int cell;
// Ordered occlusion, tip shading and a line that tapers away at the knuckle.
vec4 brush(vec2 p,vec4 base,int i,float aa){
    vec3 pt=texelFetch(pen,ivec2(0,i),0).xyz;
    float distance=100.;
    float index=0.;
    float side=0.;
    float radius=0.;
    int steps=textureSize(pen,0).x;
    for(int j=1;j<steps;j++){
        vec3 other=texelFetch(pen,ivec2(j,i),0).xyz;
        vec2 axis=other.xy-pt.xy;
        float w=sat(dot(p-pt.xy,axis)/max(.001,dot(axis,axis)));
        vec3 at=mix(pt,other,w);
        float d=length(p-at.xy)-at.z;
        if(d<distance){
            distance=d;
            index=w+float(j-1);
            side=dot(normalize(vec2(-axis.y,axis.x)),p-at.xy);
            radius=at.z;
        }
        pt=other;
    }
    if(distance>2.3)return base;
    float t=index/float(steps-1);
    float adjust=cell<=10?.84:1.;
    if(cell>=16)adjust=.711;
    float coverage=S(.026,.361,t)*adjust;
    if(mode>=3){
        if(cell==18&&i!=2)return base;
        if(cell==16&&i==0)return base;
        if(cell==6&&i>=(mode>=4?2:1))return base;
        coverage=S(.15,.371,t);
        if(cell>=16&&i!=2)coverage*=.91;
        if(mode>=4&&cell>=14)coverage=S(.125,.293,t);
    }
    vec3 fill=vec3(.969,.830,.826);
    vec3 warm=vec3(.921,.714,.726);
    vec3 line=vec3(.456,.204,.312);
    float shade=S(radius-.93-aa,radius-.93+aa,side);
    float nail=S(.753,.846,t)*S(.986,.898,t)*S(-.44,.44,-side-.05*radius);
    float tint=.22*shade+.113*nail;
    vec3 hue=mix(fill,warm,tint);
    float width=.41+.31*S(.0,1.,side);
    float density=.441+.18*S(.0,1.,side);
    if(mode>=3){
        density=.201+.22*S(-.53,1.,side);
        width=.37+.22*S(-.47,1.,side);
        float blend=S(.82,1.,t);
        density*=1.-.041*blend;
        hue=mix(hue,vec3(1.,.893,.872),S(.61,.83,t)*S(.94,.86,t)*.146*S(.52,-.42,side));
        if(distance>-.9&&distance<2.28&&t>.41&&base.a>.021){
            float skin=S(.04,.093,base.r-base.g)*S(.042,.13,base.r-base.b);
            float outer=S(-.9,.313,distance)*S(2.27,1.51,distance);
            if(cell<=12||cell==14&&i<2){
                base=mix(base,vec4(.843,.758,.872,1.),.51*outer*skin);
            }
        }
    }
    float silhouette=S(.26+aa,.26-aa,distance);
    float linework=S(-width-aa,-width+aa,distance);
    hue=mix(hue,line,linework*density);
    float alpha=silhouette*coverage;
    return mix(base,vec4(hue,1.),alpha);
}
void main(){
    color=texture(negative,uv);
    vec2 p=rot((uv-center)*ASP,-roll)/mag*576.+vec2(512.,288.);
    float aa=clamp(length(fwidth(p))*.73,.51,1.09);
    if(mode>=3){
        // Retrace the part of the bangs behind the hand during two cels.
        if(cell==12&&mode<5){
            float a=S(344.,354.,p.x)*S(403.,395.,p.x)*S(281.,296.,p.y)*S(355.,347.,p.y);
            vec3 pearl=mix(vec3(.867,.803,.884),vec3(.624,.543,.69),S(.0,6.,p.x+.86*p.y-662.));
            color=mix(color,vec4(pearl,1.),a);
        }
        if(cell==10&&mode<5){
            float a=S(369.,382.,p.x)*S(405.,398.,p.x)*S(285.,309.,p.y)*S(362.,346.,p.y);
            color=mix(color,vec4(.861,.803,.884,1.),a);
        }
        if(mode==4&&cell==12){
            // The C-shaped lock turns behind her hand before catching the
            // light at the front of the ear. Its top edge moves with the curl.
            float x=p.x-377.;
            float y=p.y-314.;
            float band=S(-.72,.72,y-11.+.73*x+.017*x*x)*S(393.,386.,p.x);
            band=max(band,S(.32,-.49,57.-y+x*.17));
            vec3 under=mix(vec3(.854,.792,.879),vec3(.633,.533,.691),band);
            float b=S(336.,348.,p.x)*S(409.,398.,p.x)*S(274.,288.,p.y)*S(362.,348.,p.y);
            color=mix(color,vec4(under,1.),b);
        }
        if(mode>=5&&cell==12){
            // Arc underneath the index and middle fingertips, tangent
            // to the original edge at y=296 and again at y=350.
            float x=p.x-376.;
            float y=p.y-318.;
            float e=15.1-.018*y*y+.17*y;
            float edge=x-e;
            vec3 tone=mix(vec3(.856,.797,.887),vec3(.612,.536,.696),S(-.64,.61,edge));
            float r=length(vec2(x*.745,y*.788));
            float patch=S(24.,15.,r)*S(344.,359.,p.x)*S(280.,300.,p.y);
            float delam=S(379.,396.,p.x)*S(402.,397.,p.x)*S(317.,323.,p.y)*S(339.,332.,p.y);
            color=mix(color,vec4(tone,1.),max(patch,delam));
        }
        if(mode>=5&&cell==10){
            float x=p.x-379.;
            float y=p.y-333.;
            float line=S(-.66,.64,x-16.+.022*y*y-.54*y);
            vec3 tone=mix(vec3(.86,.794,.877),vec3(.612,.534,.696),line);
            float patch=S(22.,13.,length(vec2(x,y*.717)));
            color=mix(color,vec4(tone,1.),patch);
        }
        if(mode>=4&&cell==14){
            float y=p.y-(272.+.38*(p.x-350.));
            float clean=S(334.,342.,p.x)*S(381.,378.,p.x)*S(1.,3.,y)*S(328.,323.,p.y);
            float avoid=S(316.,309.,p.y)*S(346.,340.,p.x);
            clean*=1.-avoid;
            if(mode>=5){
                float y=p.y-(274.+.286*(p.x-354.));
                float outer=S(335.,351.,p.x)*S(374.,370.,p.x)*S(2.1,4.2,y)*S(325.,323.,p.y);
                float tip=S(356.,354.,p.x)*S(308.9,313.,p.y+.7*(p.x-351.));
                clean=max(outer,S(344.,351.,p.x)*S(365.,361.,p.x)*S(302.,305.,p.y)*S(324.,321.,p.y));
                clean*=1.-tip;
            }
            color*=1.-clean;
        }
        if(mode>=4&&cell==16){
            float clean=S(321.,331.,p.x)*S(349.,347.,p.x)*S(267.,272.,p.y)*S(304.,301.,p.y);
            float first=S(290.,286.,p.y)*S(335.,331.,p.x);
            color*=1.-clean*(1.-first);
        }
        if(mode>=5&&cell==16)color*=1.-S(343.,348.,p.x)*S(351.,349.,p.x)*S(276.,281.,p.y)*S(303.,300.,p.y);
        if(mode>=6&&cell==12){
            float x=p.x-402.;
            float y=p.y-329.;
            float a=S(7.,3.4,length(vec2(x,y-2.7)*vec2(1.3,.716)));
            vec3 edge=mix(vec3(.861,.798,.888),vec3(.627,.551,.694),S(.12,1.22,x-.42*y));
            color=mix(color,vec4(edge,1.),a);
        }
        if(mode>=6&&cell==14){
            float x=p.x-360.;
            float y=p.y-278.;
            float a=S(-16.,-11.,x)*S(31.,27.,x)*S(-2.1,-1.3,y-x*.124)*S(17.,12.,y);
            float low=1.37+.361*x;
            float edge=S(-.62,.48,low-y);
            float high=S(-.69,.44,y+3.2+.4*x);
            vec3 coral=mix(vec3(.815,.615,.671),vec3(.648,.444,.518),S(-4.,26.,x));
            color=mix(color,vec4(coral,1.)*edge*high,a);
            float dark=S(338.,342.,p.x)*S(353.,350.,p.x)*S(269.,273.,p.y)*S(289.,285.,p.y);
            color*=1.-dark;
        }
        if(mode>=6&&cell==16){
            float y=p.y-269.;
            float x=p.x-343.;
            float edge=x-.467*y-.013*y*y;
            float visible=S(-.72,.638,edge);
            float weight=S(-5.,-2.,y)*S(15.,8.,y)*S(-13.,-2.,x)*S(13.,10.,x);
            vec3 pearl=mix(vec3(.881,.818,.887),vec3(.632,.542,.697),S(5.,6.,edge));
            color=mix(color,vec4(pearl,1.)*visible,weight);
        }
    }
    if(p.y>163.&&p.y<418.&&p.x>193.&&p.x<442.){
        for(int i=0;i<count;i++)color=brush(p,color,i,aa);
    }
}
