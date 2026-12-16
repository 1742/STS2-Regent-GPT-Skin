"""Re-ink the foreshortened plates at the turn, into the original spline.
Y is down. A and D bound the rising plate. The skirt is a separate cel.
The arc beyond station .226 uses the exposure from aurora/plume.py.
"""
from saddle import *

def unit(v):
    return v/np.linalg.norm(v)
def pt(c,t):
    return along(c,np.asarray(t))
def walk(c,a=0,b=1,n=54):
    return pt(c,np.linspace(a,b,n))

class Joint:
    def __init__(self,g):
        self.g=g
        self.stop=.226
        self.fall=fall=np.clip(g.lag/2.65,0.,1.)
        a=g.arc
        T=a(self.stop,1);B=a(self.stop,-1)
        ti=unit(a(.228,1)-a(.224,1))
        bi=unit(a(.228,-1)-a(.224,-1))
        self.lift=lift=np.clip(1.15-T[1],0.,1.)
        self.dive=dive=np.clip((T[1]-1.12)/1.58,0.,1.2)
        self.L=L=np.array([-.836+.09*fall,1.356+.08*dive-.10*lift])
        self.N=N=np.array([.083,.334-.069*lift])
        self.n=np.array([L,L+[-.01,-.65],[-.41,N[1]-.04],N])
        self.t=np.array([N,[1.027-.199*dive,.483+.089*dive-.079*lift],T-ti*(1.236-.061*lift)+[0,.135-.04*lift],T])
        self.b=np.array([L,L+[.017,1.618+.111*dive-.235*lift],
                         B-bi*(1.27-.137*dive)+[-.055,.056],B])
        self.neck=walk(self.n)
        self.top=walk(self.t)
        self.bot=walk(self.b)
        self.run=np.linspace(self.stop,.95,171)
        self.upr=np.vstack([self.neck,self.top,a(self.run,1)])
        self.lwr=np.vstack([self.bot,a(self.run,-1)])
    def fins(self):
        g=self.g
        for i,u in enumerate([.148,.274,.408,.545,.68,.80]):
            if u>.42 and g.cut:break
            s=min(.113,g.ru/g.tail.length*(1.82 if i<4 else 1.52))
            def spot(t,z):
                v=u+t*s
                if v>=self.stop:return g.arc(v,z)
                # Grow the leading fin out of the ridge, not the old artwork.
                w=1-(self.stop-v)*4.04
                return pt(self.t,w)+(g.arc(v,z)-g.arc(v,1))*.84
            A,B,C,D=spot(.0,.72),spot(.15,1.49),spot(.82,1.91),spot(1.1,1.894)
            E,F,G=spot(.84,1.55),spot(.79,1.13),spot(.85,.72)
            lead=line(A,B,C,D)
            wing=np.vstack([lead,line(D,E,F,G)])
            g.fill(wing,(103,75,116))
            g.fill(np.vstack([lead,line(D,.9*C+.1*F,.46*B+.54*F,A)]),(141,112,152))
            g.draw(wing,(68,47,88),.029 if i==0 else .037)
    def far(self):
        g=self.g
        a=g.arc
        k=[.226,.345,.464,.581,.691,.794,.887,.946]
        for i,j in enumerate(k):
            if j>.445 and g.cut:break
            e=min(.037,.72*g.ru/g.tail.length*g.tail.size(j))
            A,B,C,D=a(j,-.998),a(j+e*.87,-.37),a(j+e,.11),a(j-.02*e,.99)
            g.fill([A,B,C,D,a(j+e*1.38,.11),a(j+e*1.29,-.31)],(169,145,189))
            g.draw([A,B,C,D],(143,120,169),.024)
            if i+1<len(k):
                step=k[i+1]-j
                g.fill([C,a(j+step*.051,.975),a(j+step*.48,.46)],(240,228,247))
    def facing(self):
        g=self.g
        # Three seams curl around the foreshortened heel. The first two
        # nearly meet at the bottom in this projection. The upper rim catches
        # a narrow crescent of skylight; the shadows turn with the seams.
        for i,(p,q,dx) in enumerate([(.286,.317,-.136),(.527,.489,-.374),(.746,.685,-.164)]):
            T=pt(self.t,p)
            B=pt(self.b,q)
            h=(B-T)[1]
            crown=np.array([B[0]+dx,T[1]+(.485-i*.027)*h])
            tip=T-np.array([.512,.044+.164*self.dive-.182*self.lift])
            cap=crown+[.027+i*.127,-.278]
            one=line(T,tip,cap,crown)
            two=line(crown,crown+[-.081,.306],B+[-.195,-h*.144],B)
            p1=crown+[.163+i*.018,.136]
            mid=crown+[.214+i*.058,-.131]
            if i==2:
                # The rotating apex lies halfway between the conventional
                # chevron and the more frontal, round first and second plate.
                crown=np.array([T[0]-.456-.156*self.dive,T[1]+h*.411])
                cap=crown+[.262,-.193]
                one=line(T,T+[-.095,.179],cap,crown)
                two=line(crown,crown+[-.219,.235],B+[.123,-.174],B)
                p1=crown+[.129,.128]
                mid=crown+[.174,-.073]
            if i>0:
                g.fill(np.vstack([one,two,line(B,B+([-.171,-.155] if i==1 else [.173,-.232]),p1+[-.072,.182],p1),
                            line(p1,mid,T+[-.113,.192],T)]),(169,145,189))
                g.fill(np.vstack([one,line(crown,mid,one[10]+[.12,.051],T)]),(208,186,219))
                g.fill([one[21],one[5],T+[.064,.078],T+[.301,.257],one[21]+[.144,.083]],
                       (235,224,244))
            g.draw(np.vstack([one,two]),(128,102,154) if not i else (140,116,166),.017)
    def paint(self):
        g=self.g
        g.begin()
        self.fins()
        shell=np.vstack([self.upr,self.lwr[::-1]])
        g.fill(shell,(224,211,234))
        u=self.run
        edge=.27+.215*np.cos(u*6.5)
        E=g.arc(u,-edge)
        start=pt(self.n,.114)
        shade=np.vstack([walk(self.n,.114,0),self.lwr,E[::-1],
             line(E[0],E[0]-unit(E[1]-E[0])*1.46,[-.372,2.18+self.dive*.684-.164*self.lift],start)])
        g.fill(shade,(184,163,202))
        crown=g.arc(u,.68)
        sun=line(crown[0],crown[0]-unit(crown[1]-crown[0])*1.55,
                 [.158,.608],pt(self.n,.347))
        g.fill(np.vstack([walk(self.n,.347),self.top,g.arc(u,1),crown[::-1],sun]),(204,186,220))
        self.facing()
        # Soft mauve reflected from the skirt turns under the first scale.
        g.fill(np.vstack([walk(self.n,.0,.49),line(pt(self.n,.49),[-.82,1.35],[-.62,1.99],pt(self.b,.315)),walk(self.b,.315,.0)]),(160,138,186))
        self.far()
        g.draw(self.upr,(89,64,111),.033)
        g.draw(self.lwr,(89,64,111),.035)
        return g.pg.read()
