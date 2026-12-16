// Cut marks live in each block's material space. A fresh nick remains in that
// block when it turns over. All marks erode the coverage of the live impression.
float splinterEdge(vec2 xy, float seed, float size){
    float pitch=.036;
    float cell=floor(xy.x/pitch);
    float u=fract(xy.x/pitch);
    vec3 rnd=h3(cell+seed);
    float span=(.013+.112*sq(rnd.z))*size;
    float lean=.21+rnd.x*.58;
    float notch=abs(u-lean)*2.75;
    return (span*(1.-S(.0,.471+.36*rnd.y,notch))+.008*noise(vec2(xy.x*107.,seed)))*size;
}
float chisel(vec2 p,float phase,float lean){
    float u=p.x+.49*lean*p.y;
    float q=floor(u/.031);
    float crosscut=fract(u/.031);
    vec3 r=h3(q+phase);
    float length0=.007+.27*pow(r.x,3.);
    float d=abs(crosscut-.26-.37*r.y);
    float tip=length0*(1.-S(.02,.16+.24*r.z,d));
    return tip;
}
void gouge(vec2 pos,float size,float spacing,float kick,float spin,int key,float fade,float t,float dusk){
    // First two frames keep the pure silhouette. The broken edge only appears
    // when the four arms of the white aperture reach the join.
    vec2 p=pos/size;
    float onset=S(.87,3.5,t);
    for(int i=-1;i<=1;i++){
        float section=float(i);
        vec2 offset=section*vec2(-.188*spacing-kick,.637*spacing);
        vec2 b=rot(p-offset,section*spin);
        b.y+=spacing*.124*(1.-abs(section));
        float partition=b.y+.338*b.x;
        float top=partition+.098;
        float bottom=.127-partition;
        float d=i==-1?-top:(i==1?-bottom:min(top,bottom));
        float sgn=i==0?sign(.014-partition):section;
        vec2 g=vec2(b.x+sgn*.94*d,partition);
        float nick=splinterEdge(g,511.+section*13.,1.)*.59;
        float loss=nick*onset;
        if(take==23.){
            loss=.31*loss+onset*chisel(vec2(b.x,d),262.+sgn*47.,-sgn)*.38;
        }
        if(take>=24.){
            // Keep the long edges of the crystal. Expose the inside grain only
            // where a splinter travels in the direction of the passing sword.
            float rolled=chisel(vec2(b.x+1.973*sgn*d,d),190.+13.*sgn,sgn);
            loss=onset*(.061*nick+rolled*(take==25.?.092:.116));
            if(take==26.)loss=0.;
        }
        float painted=S(-.0012,.0012,d-loss);
        if(painted<.001)continue;
        float strength=fade;
        if(t>=3.){
            vec2 lens=rot(pos,-.133);
            float extent=abs(lens.x-.071*lens.y);
            float side=sign(lens.x);
            float wedge=abs(lens.y+.312*lens.x);
            if(take==22.){
                float wipe=extent-.308*dusk;
                float hollow=chisel(vec2(lens.y-.14*side*lens.x,wipe),761.+42.*side,side);
                painted*=S(-px,px,wipe+.052*abs(lens.y)-hollow*dusk*.876);
            }else if(take==23.){
                float r=.003+.532*dusk;
                float star0=sqrt(extent)+.783*sqrt(wedge);
                float k=sqrt(r*1.43);
                float cut=max(.38*extent+.56*abs(lens.y)-.424*dusk,star0-k);
                float knife=chisel(vec2(lens.y,wedge),92.+28.*side,.82*side);
                painted*=S(-px,px,min(cut,.43*star0-.45*k)+.011*(1.-dusk)-knife*.29*dusk);
            }else{
                float s0=take==25.?.94:(take==26.?.781:1.082);
                float gap=(.003+.145*dusk+.514*dusk*dusk)*s0;
                float width=1.22-.4*dusk;
                vec2 c=rot(pos+vec2(.023*dusk,spacing*.124*size),.326);
                float y=abs(c.y);
                float x=abs(c.x+.221*c.y);
                float arc=sqrt(x/width)+sqrt(y*1.3)-sqrt(2.13*gap);
                float spike=x+.29*y-.65*gap;
                float cut=min(arc*.56,spike);
                if(take==24.)cut=min(cut,extent-.398*dusk+.045*abs(lens.y));
                painted*=S(-px,px,cut);
            }
        }
        if(painted>.001)printTarget(b,strength*painted,key);
    }
}
vec3 splint(vec3 col,vec2 s,float t,float rise,float dusk){
    if(take<22.){
        col=lay(col,ink,stroke(abs(s.y)-.068-.247*rise,.0017)*step(.13,fract(s.x*6.)));
        return lay(col,honey,stroke(abs(s.y)-.08-.247*rise,.0027)*step(.53,fract(s.x*5.)));
    }
    vec2 p=s*sign(s.y);
    float size=.069+.247*rise;
    vec2 local=rot(p-vec2(.017,size),.337);
    float u=local.x/(.062+.34*dusk);
    float beam=fill((abs(u)+abs(local.y/.018)-1.)*.016);
    float strip=sliver(local,.051,-.047,.179,.008,.002);
    float lean=sliver(local,-.09,-.194,.041,-.011,.0024);
    if(take==22.||take==24.){
        col=lay(col,honey,beam+strip+lean);
        col=lay(col,ink,sliver(local,-.017,-.036,.145,.0,.003));
    }else if(take==25.){
        float far=sliver(local,.034,-.159,.092,.0,.0027);
        float near=sliver(local,-.074,-.127,.073,.0,.0042);
        col=lay(col,honey,(far+near)*S(5.,3.,t));
    }else if(take==23.){
        float point=cusp(local,vec2(.042,.068));
        col=lay(col,ink,point);
        col=lay(col,honey,glint(local,vec2(.121,.052),.158));
    }
    return col;
}
