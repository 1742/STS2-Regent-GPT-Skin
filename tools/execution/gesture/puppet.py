"""Lord rehearsal puppet. Run in Blender through stage.py. All distances in metres."""
from mathutils import Vector as V, Matrix as M, Quaternion as Q
from math import sin,cos,radians,pi,sqrt,atan2
from collections import OrderedDict
from takes import sample

X,Y,Z=map(V,[(1,0,0),(0,1,0),(0,0,1)])
def spin(deg,axis=Z): return M.Rotation(radians(deg),3,axis)
def ori(y,p,l): return spin(y)@spin(l,Y)@spin(p,X)
def space(o,rot=None): return M.Translation(o)@(rot.to_4x4() if rot is not None else M.Identity(4))
def point(m,*xyz): return m@V(xyz)
def unit(v): return v.normalized() if v.length>.00001 else Z.copy()
def along(z,x):
    z=unit(z)
    if abs(unit(x).dot(z))>.998: x=Y if abs(z.dot(Y))<.97 else X
    y=unit(z.cross(x))
    return M((y.cross(z),y,z)).transposed()
def polar(b,e):
    b,e=map(radians,(b,e))
    return V((sin(b)*cos(e),-cos(b)*cos(e),sin(e)))
def ik(s,g,p,L=.279,l=.261):
    d=g-s
    h=max(.042,min(L+l-.0003,d.length))
    a=unit(d)
    b=(L*L-l*l+h*h)/(2*h)
    bend=unit(p-a*a.dot(p))
    return s+b*a+sqrt(max(.00001,L*L-b*b))*bend,s+h*a

def pose(take,t):
    mat=OrderedDict()
    def add(k,parent,m,h):
        mat[k]=(parent,m,h)
        return m
    def c(k,off=0): return sample(take[k],t-off)
    q=c('body')
    centre=V(q[:3])
    hip,body,head=[ori(*q[i:i+3]) for i in (3,6,9)]
    pelvis=add('Pelvis',None,space(centre,hip),.14)
    low=hip.to_quaternion().slerp(body.to_quaternion(),.59).to_matrix()
    waist=centre+low@(Z*.147)
    chest=add('Ribs','Pelvis',space(waist,body),.294)
    neck=point(chest,0,0,.322)
    face=add('Head','Ribs',space(neck+head@(Z*.146),head),.155)
    # swing angles are torso-relative. Right and left anatomical sides follow the wearer.
    az,el,bank,scale=c('swing')
    z=polar(az,el)
    rot=body@along(z,V((-z.z,0,z.x)))@spin(bank)
    feet=c('feet')
    for i,(side,u) in enumerate((('R',-1),('L',1))):
        thumb='.'+side
        g=c(('right','left')[i])
        s=point(chest,u*.168,0,.275)
        goal=point(chest,g[0],g[1],.275+g[2])
        pole=body@V(g[3:6])
        e,w=ik(s,goal,pole)
        ax=unit((e-s).cross(w-e))
        add('Upper'+thumb,'Ribs',space(s,along(e-s,ax)),.279)
        add('Lower'+thumb,'Upper'+thumb,space(e,along(w-e,ax)),.261)
        if i==0:
            grip=add('Grip.R','Lower.R',space(w,rot),.104)
            add('Shard','Grip.R',grip.copy(),1.464)
        else:
            add('Hand.L','Lower.L',space(w,along(w-e,ax)@spin(-12,X)),.104)
        b,d,n,k=feet[4*i:4*i+4]
        anchor=point(pelvis,u*.093,0,-.037)
        thigh=hip@spin(-u*d,Y)@spin(-b,X)
        calf=thigh@spin(n,X)
        shin=anchor-thigh@Z*.429
        ankle=shin-calf@Z*.422
        add('Thigh'+thumb,'Pelvis',space(anchor,thigh@spin(180,X)),.429)
        add('Shin'+thumb,'Thigh'+thumb,space(shin,calf@spin(180,X)),.422)
        ft=calf@spin(k+.32*(b-n),X)@spin(7*u)
        add('Boot'+thumb,'Shin'+thumb,space(ankle,ft),.134)
    return mat

# Indexed geometry. Stock pieces stay rigid. The ribbon cages are sampled in world space.
class Mesh:
    def __init__(self): self.v,self.f,self.m=[],[],[]
    def face(self,ix,c):
        self.f.append(tuple(ix))
        self.m.append(c)
    def vert(self,p):
        self.v.append(V(p))
        return len(self.v)-1
    def quad(self,vs,c):
        self.face([self.vert(p) for p in vs],c)
    def stack(self,rings,c,n=20,rot=None,base=(0,0,0),closed=True):
        last=None
        for j,row in enumerate(rings):
            h,xr,yr,*off=row
            dx,dy=off if off else (0,0)
            z=[]
            for i in range(n):
                a=2*pi*i/n
                v=V((dx+xr*sin(a),dy-yr*cos(a),h))
                z.append(self.vert(V(base)+(rot@v if rot else v)))
            if last is not None:
                for i in range(n):
                    self.face((last[i-1],last[i],z[i],z[i-1]),c(i,j) if callable(c) else c)
            elif closed: self.face(z[::-1],c(0,j) if callable(c) else c)
            last=z
        if closed: self.face(z,c(0,j) if callable(c) else c)
    def ball(self,p,r,c,rot=None,n=14):
        a,b,d=r
        self.stack([(d*sin(pi*j/8),max(.0001,a*cos(pi*j/8)),max(.0001,b*cos(pi*j/8))) for j in range(-4,5)],c,n,rot,p)
    def tube(self,path,r,c,n=9):
        last=None
        for j,(p,rad) in enumerate(zip(path,r)):
            z=unit(V(path[min(j+1,len(path)-1)])-V(path[max(j-1,0)]))
            x=unit(z.cross(Y if abs(z.y)<.95 else Z)) if not last else unit(e-z*e.dot(z))
            e=x
            if isinstance(rad,tuple): ra,rb=rad
            else: ra=rb=rad
            row=[self.vert(V(p)+x*ra*cos(2*pi*i/n)+z.cross(x)*rb*sin(2*pi*i/n)) for i in range(n)]
            if last:
                for i in range(n): self.face((last[i-1],last[i],row[i],row[i-1]),c(i,j) if callable(c) else c)
            else: self.face(row[::-1],c(0,0) if callable(c) else c)
            last=row
        self.face(row,c(0,j) if callable(c) else c)
    def ribbon(self,rows,colors):
        last=None
        for j,row in enumerate(rows):
            ids=[self.vert(p) for p in row]
            if last:
                for i in range(1,len(ids)):
                    self.face((last[i-1],last[i],ids[i],ids[i-1]),colors(i,j) if callable(colors) else colors)
            last=ids
    def badge(self,p,a,b,c):
        self.quad([V(p)+V(q) for q in [(a,0,0),(0,0,b),(-a,0,0),(0,0,-b)]],c)

def parts(name):
    m=Mesh()
    kind=name.split('.')[0]
    if kind=='Pelvis':
        m.stack([(-.138,.195,.14),(-.064,.166,.118),(.02,.151,.114),(.086,.123,.09),(.167,.115,.085),(.199,.121,.091)],
                lambda i,j:'ink' if j<3 else ('lilac' if j==3 else 'jet'))
        m.badge((0,-.118,.06),.066,.061,'jet')
        m.badge((0,-.12,.06),.042,.038,'ivory')
        m.badge((0,-.122,.06),.021,.021,'jet')
    if kind=='Ribs':
        m.stack([(-.055,.112,.084),(.035,.123,.091),(.151,.153,.115,0,-.013),(.21,.158,.115,0,-.013),(.274,.18,.078),(.313,.078,.051),(.331,.057,.052),(.367,.055,.05)],lambda i,j: ('plum' if 5<i<16 else 'jet') if j<6 else 'ink')
        m.stack([(.33,.046,.045),(.405,.048,.048)],'skin')
        for u in [-1,1]:
            m.tube([(u*.118,-.085,.287),(0,-.099,.23),(-u*.111,-.102,.16)], [.006,.006,.003],'ivory')
        m.badge((0,-.111,.231),.025,.041,'ivory')
        m.badge((0,-.114,.231),.014,.027,'ink')
    if kind=='Head': head(m)
    if kind=='Upper':
        m.stack([(-.047,.007,.007),(-.018,.049,.05),(.022,.058,.057),(.127,.049,.048),(.237,.04,.04),(.286,.043,.04)],'jet',14)
        m.ball((0,0,.269),(.044,.043,.042),'jet')
    if kind=='Lower':
        m.stack([(-.005,.043,.041),(.081,.045,.045),(.187,.05,.047),(.202,.071,.067),(.246,.078,.069),(.25,.037,.031)],
                lambda i,j:'jet' if j<3 else 'ivory',14)
    if kind=='Hand':
        m.ball((0,0,.014),(.034,.02,.064),'skin')
        for i in range(4):
            dx=.017*(i-1.5)
            m.tube([(dx,0,.04),(dx*1.15,.002,.08),(dx*1.6,-.01,.114-.008*abs(i-1))],[.011,.01,.006],'skin',6)
        m.tube([(.016,.007,.013),(.041,.017,.04),(.052,.018,.064)],[.017,.014,.009],'skin',7)
    if kind=='Grip':
        m.ball((0,0,0),(.045,.046,.064),'skin')
        for i in range(4): m.ball((.019,-.015,.028*i-.041),(.03,.031,.014),'blush',n=8)
        m.ball((.005,-.043,.022),(.037,.012,.015),'skin',n=8)
    if kind=='Thigh':
        m.stack([(-.023,.089,.09),(.159,.084,.093),(.29,.063,.073),(.42,.054,.051),(.446,.05,.048)],'skin')
        if name=='Thigh.L': m.stack([(.142,.088,.097),(.169,.088,.096)],'ink')
    if kind=='Shin':
        m.stack([(-.021,.053,.049),(.111,.058,.063),(.218,.05,.056),(.248,.051,.051),(.328,.037,.039),(.443,.042,.045)],lambda i,j:'skin' if j<3 else ('ivory' if j==3 else 'ink'))
    if kind=='Boot':
        m.stack([(-.081,.047,.098,0,-.047),(-.067,.049,.101,0,-.049),(-.023,.045,.088,0,-.044),(.016,.039,.049),(.063,.039,.04)],lambda i,j:'ink' if j!=1 else 'lilac')
        m.badge((0,-.055,.027),.028,.056,'ivory')
    if kind=='Shard': sword(m)
    return m

def sword(m):
    m.stack([(-.155,.015,.016),(-.116,.018,.017),(.141,.019,.02)],'plum',10)
    m.stack([(-.213,.001,.001),(-.158,.036,.035),(-.112,.001,.001)],'glint',6)
    for i,(a,b,x0,x1) in enumerate([(.137,.665,.044,.045),(.693,1.025,.045,.041),(1.053,1.44,.039,.001)]):
        # faceted blade, both faces carry the bevel
        for v in [-1,1]:
            for u in [-1,1]:
                m.quad([(0,v*.024,a),(u*x0,0,a+u*.031*(i>0)),(u*x1,0,b+u*.031*(i<2)),(0,v*.024 if i<2 else 0,b)],'glint' if u*v<0 else 'crystal')
    for v in [-1,1]:
        for j,k in enumerate(['gold','plum']):
            y=v*(.031+j*.003)
            m.badge((0,y,.141),.163-j*.039,.043-j*.009,k)
            m.badge((0,y,.141),.046-j*.012,.127-j*.035,k)
        m.badge((0,v*.037,.141),.027,.036,'gold')
        m.badge((0,v*.027,.293),.051,.02,'ink')
        m.badge((0,v*.029,.293),.022,.056,'ink')

def head(m):
    m.stack([(-.135,.009,.017,0,-.079),(-.119,.054,.063,0,-.046),(-.088,.091,.093,0,-.031),
             (-.052,.114,.111,0,-.019),(.001,.12,.125,0,-.009),(.062,.114,.109),(.098,.084,.086)],'skin',32)
    # ears and pale horns
    for u in [-1,1]:
        m.tube([(u*.086,.008,-.057),(u*.139,.009,-.042),(u*.202,.031,-.017)],[.028,.028,.001],'skin',7)
        m.tube([(u*.118,-.016,-.054),(u*.145,-.014,-.042),(u*.181,.011,-.026)],[.013,.016,.001],'blush',6)
        m.tube([(u*.093,0,.07),(u*.151,-.003,.12),(u*.17,0,.176),(u*.162,.009,.22),(u*.126,.012,.263)],
               [.052,.056,.038,.022,.001],lambda i,j:'lilac' if j%2==0 else 'plum',8)
    # hair cap over the forehead, tapered cheek wisps
    m.stack([(-.059,.113,.092,0,.055),(.001,.135,.119,0,.03),(.058,.146,.151,0,.011),
             (.107,.12,.126,0,.016),(.14,.086,.084,0,.019),(.157,.011,.015,0,.011)],
             lambda i,j:'mist' if j>2 or 2<i<7 else 'strand',24)
    for u in [-1,1]:
        m.tube([(u*.023,-.075,.129),(u*.073,-.116,.073),(u*.101,-.119,.031),(u*.117,-.132,-.059)],
               [(.044,.023),(.041,.024),(.028,.016),.001],'silver',10)
        m.tube([(u*.11,-.029,.083),(u*.133,-.067,-.003),(u*.117,-.064,-.077),(u*.083,-.122,-.173)],
               [.032,.025,.021,.001],'mist',9)
        m.tube([(u*.108,-.025,.079),(u*.152,.01,.019),(u*.196,.073,.066)],
               [.039,.028,.001],'mist',8)
    m.tube([(-.019,-.052,.136),(-.047,-.127,.085),(-.043,-.14,.052),(-.075,-.142,-.012)],
           [(.041,.037),(.029,.02),(.018,.015),.001],'silver',12)
    m.tube([(-.034,-.066,.139),(-.011,-.138,.082),(.009,-.15,.044),(.051,-.148,-.018)],
           [(.044,.031),(.046,.014),(.029,.012),.001],'mist',12)
    m.tube([(-.017,-.054,.123),(-.031,-.021,.189),(-.017,-.008,.223),(.029,-.019,.227),(.049,-.043,.194)],
           [.013,.009,.007,.004,.0008],'silver')
    # rosette, tassel
    for k in range(6):
        a=k*pi/3
        m.ball((.131+.024*sin(a),-.107,.056+.024*cos(a)),(.022,.014,.022),'ink',n=8)
        m.ball((.131+.024*sin(a-.4),-.12,.056+.024*cos(a-.4)),(.011,.005,.011),'ivory',n=8)
    m.ball((.131,-.118,.056),(.015,.012,.015),'ivory',n=8)
    m.tube([(.153,-.102,.036),(.169,-.098,-.075),(.171,-.092,-.135)],[.005,.009,.016],lambda i,j:'jet' if j==1 else 'ivory')
    m.tube([(-.018,-.122,-.086),(.001,-.126,-.084),(.018,-.122,-.085)],[.0007,.0018,.0006],'rose',6)
    m.ball((0,-.132,-.057),(.003,.006,.003),'blush',n=7)

def flowing(m,take,t,mat):
    """Cloth blocking with different propagation delays, authored wind and pose transport.
    Absolute shape keys keep fast changes independent of play rate and solver cache."""
    def channel(k,off=0): return sample(take[k],t-off)
    def sub(k): return mat[k][1]
    head,ribs,hip=sub('Head'),sub('Ribs'),sub('Pelvis')
    ht=head.translation
    hr=head.to_3x3()
    ph=hip.to_3x3()
    open_=channel('eyes')[0]
    # Lid poses stay in head space.
    def facep(x,y,z): return point(head,x,y,z)
    for u in (-1,1):
        s=u*.054
        r=hr@spin(u*24)
        def at(a,b,c):return facep(s,-.122,-.035)+r@V((u*a,b,c))
        p=-.012*(1-open_)
        e=.0001+.021*open_
        m.ball(at(0,-.003,p),(.036,.005,e),'paper',r)
        m.ball(at(-.003,-.009,p),(.018*open_,.004,e*.97),'iris',r)
        m.ball(at(-.002,-.012,p+.004*open_),(.004*open_,.003,e*.71),'ink',r,n=8)
        m.ball(at(-.011,-.015,p+.008*open_),(.004*open_,.003,.004*open_),'paper',r,n=8)
        m.tube([at(a,-.016,p+b) for a,b in [(-.036,0),(-.018,e*.8),(.006,e),(.029,e*.82),(.047,e*.99+.007)]],
               [.0008,.0029,.0041,.005,.0004],'ink',6)
        m.tube([at(-.031,-.005,.038),at(0,-.01,.046),at(.032,-.007,.041)],[.001,.0023,.0008],'plum',6)
    # A lock trails its root through the turn. Folds of the train share the wind,
    # with progressively less angular travel toward the hip.
    for k in range(9):
        x=(k-4)/4
        length=1.127-.27*abs(x)+.132*cos(k*2.1)
        rows=[]
        q=ht+hr@V((x*.109,.07+.035*cos(x*pi*.5),.053-.028*abs(x)))
        old=None
        for j in range(14):
            a=j/13
            lag=(4.5+1.7*cos(k))*a
            wind=channel('fan',lag)
            prev=channel('body',lag*1.45)
            root=ori(*prev[9:12])
            w=V(wind[:3])
            if take.get('pin_delay') and t<29: w*=.5
            # Taper toward a compact nape and separate the tips into arcs.
            tr=spin(wind[3]*a*.52)
            ca=cos(1.42*pi*a+x*1.8+t*.117+cos(k)*.37)
            dx=(.67*x+ca*.33+.18*sin(k*4+t*.19))*(.6+.7*a)
            dy=.38-.05*abs(x)+.35*sin(3*pi*a+x*2.5-t*.09)
            flow=root@V((dx,dy,-.93))
            if j:
                d=unit(flow*(1-.66*a)+w*(a**.8)*1.8+tr@root@Y*.19*a)
                q+=d*length/13
            sx=tr@root@X
            sy=tr@root@Y
            width=(.068+.029*sin(a*pi*2)**2)*(.72+.7*a)*(1-a**4)*(.89+.2*cos(k*1.6))
            if j==0: width=.047
            rows.append([q-sx*width,q-sx*width*.45+sy*width*.43,q+sx*width*.42+sy*width*.34,q+sx*width])
        m.ribbon(rows,lambda i,j:'silver' if (i==2 and k%3!=0) else ('lilac' if i==3 else ('mist' if k%2 else 'strand')))
    # Mantle attached across one shoulder and the outer upper arm.
    for u in range(7):
        angle=(u-2)*.405
        rows=[]
        for j in range(6):
            a=j/5
            w=channel('fan',a*1.5)
            row=[]
            for h in [0,1]:
                q=angle+h*.405
                rx=(.11+.235*a)
                b=point(ribs,.13+rx*cos(q),rx*sin(q),.319-.246*a+.019*cos(q*9)*a)
                b+=V(w[:3])*.106*a*a
                if q>0: b+=ribs.to_3x3()@Y*.075*a
                row.append(b)
            rows.append(row)
        m.ribbon(rows,lambda i,j:'lilac' if j==5 else ('ivory' if u%3 else 'paper'))
    # Split skirt. One tip is carried up by the free hand in the bow.
    for k in range(16):
        rows=[]
        for j in range(9):
            a=j/8
            prev=channel('body',a*3)
            w=channel('fan',a*4)
            old=ori(*prev[3:6])
            rot=spin(w[3]*a*a*.39)@old
            row=[]
            for i in range(3):
                g=k+i/2-.5
                b=g*pi/8
                back=(1-cos(b))*.5
                long=.23+.61*back**.59+.11*(1-abs(i-1))*(.6+back*.4)
                out=w[4]*(.27+back*.4)
                rad=.145+a*(.159+.11*back)+out*a*a*.53+.025*(1-abs(i-1))*a
                q=hip.translation+rot@V((sin(b)*rad,-cos(b)*rad*.86,.029-long*a*(1-.29*w[4]*a)))
                q+=V(w[:3])*long*(.334*a*a)
                if take.get('hem') and 1<=g<=7:
                    hold=channel('hem')[0]*max(0,1-abs(g-4)*.335)*min(1,a*1.35)**1.7
                    q=q.lerp(sub('Hand.L').translation+sub('Hand.L').to_3x3()@Z*.061+rot@Z*min(0,.21-a*.36),hold)
                row.append(q)
            rows.append(row)
        m.ribbon(rows,lambda i,j: ('ivory' if j>6 or k in (1,2,3,5,7,11,13,14,15) else ('jet' if i==1 else 'plum'))
                 if (i==1 or j%4) else 'lilac')
    # Pale ribbon-like dragon tail visible below the back drape.
    q=hip.translation+ph@Y*.081
    path=[q]
    for j in range(1,13):
        a=j/12
        prev=channel('body',a*7)
        wind=channel('fan',a*6)
        q=q+unit(ori(*prev[3:6])@V((-.44*sin(5*a+t*.113),.8-.27*a,-.4-1.4*sin(pi*a)))+V(wind[:3])*a*1.4)*.099
        path.append(q)
    m.tube(path,[.079*(1-(j/12)**1.46) for j in range(13)],lambda i,j:'lilac' if (j%2 or i<2) else 'mist',7)
    return m
