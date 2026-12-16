"""Hand cels. Coordinates on a half-size 960x540 exposure sheet.
The index is closest to the sleeve. The thumb folds into its shadow.
Keep original forearm, cuff, four fingertips and screen position of contact."""
from desk import *
# Finger tip points continue through the old occlusion. For each drawing the first
# edge follows the outside of the middle finger, the second its inside, and the
# third ends at the first joint of the index. Draw each outline only once.
EDGES={
17:([158,342,143,376,128,400,126,413],[126,413,149,405,164,392,181,357,207,340],[225,332,245,352,251,357,234,373,219,395,197,431]),
19:([186,386,174,416,159,444,155,470],[155,470,178,462,203,441,226,398,245,367],[279,350,298,373,319,392,338,401,321,421,296,456,271,490]),
20:([193,386,180,416,165,445,160,469],[160,469,185,460,207,441,232,398,250,367],[286,350,304,373,326,392,345,401,327,421,301,456,279,490]),
21:([223,400,213,427,199,461,191,520],[191,520,219,506,241,479,263,425,294,393],[305,374,329,398,347,415,377,426,387,436,365,467,323,534]),
23:([220,400,210,427,196,461,188,516],[188,516,214,505,236,478,260,425,289,393],[302,374,326,398,344,415,374,426,384,436,362,467,320,534]),
24:([212,400,204,429,193,468,182,528],[182,528,211,515,235,481,255,434,292,394],[295,377,313,401,336,421,363,432,375,441,348,478,309,541]),
25:([210,400,199,428,192,465,181,538],[181,538,211,521,232,484,254,434,290,394],[289,385,312,412,332,426,358,436,370,447,338,484,305,541]),
27:([212,400,199,430,192,464,179,539],[179,539,216,521,235,487,255,437,294,395],[294,390,323,420,351,434,373,442,377,451,338,489,305,541]),
28:([193,426,186,453,181,482,176,549],[176,549,219,533,230,501,243,451,280,406],[284,395,308,421,331,434,355,443,362,452,331,485,295,541]),
29:([192,426,185,453,180,482,174,549],[174,549,218,533,229,501,243,451,280,406],[284,395,308,421,331,434,355,443,362,452,331,485,295,541])}
# base of thenar plane; folded thumb tip; projected joint radius
POSE={
13:[235,278,215,310,10],14:[236,278,216,311,10],
15:[283,329,255,377,14],16:[284,328,254,379,14],
17:[339,376,298,450,20],18:[340,376,299,452,20],
19:[421,403,382,510,24],20:[426,403,385,513,24],
21:[482,438,443,556,31],22:[482,438,443,556,31],
23:[471,436,433,554,31],24:[469,446,428,568,31],
25:[466,451,424,571,32],26:[466,451,424,571,32],27:[470,457,433,574,32],
28:[464,454,428,578,33],29:[465,454,427,577,33]}
def carve(a,t,trial):
    if t<17:return
    k=6
    er=np.zeros((250*k,450*k),np.uint8)
    def edge(q):
        return np.rint((np.array(q)-[0,300])*k).astype(np.int32)
    def fill(q):cv.fillPoly(er,[edge(q)],255,cv.LINE_AA)
    n={18:17,22:21,26:25}.get(t,t)
    if n<=29:
        outside,inside,web=EDGES[n]
        p=sweep(outside)
        if n>=19 and not trial:
            # Track the old nail contour inside the old, projecting digit.
            p[:,0]+=np.interp(p[:,1],[393,426,454,480,507,532],[0,1,4,5,2,0])
        b=sweep(inside);c=sweep(web)
        # Leave the ring and the index untouched.
        x,y=p[-1];l=105 if n==17 else 109 if n<21 else 117 if n<28 else 120
        fill(np.vstack([p,[x,550],[l,550],[l,395 if n==17 else 420 if n<=23 else 456 if n<28 else 475],[p[0,0]-24,p[0,1]+6]]))
        # Connect the top via already empty space. No new cut across a knuckle.
        if n>=21:
            join= {21:(320,381),23:(316,381),24:(299,390),25:(294,391),27:(297,394),28:(285,402),29:(285,402)}[n]
            # Each web ends on the existing edge between the two knuckles.
            if n in (21,23):web[-4:]=[376-(n-21)*3,466,319-(n-21)*2,534]
            c=sweep([join,*points(web)[1:]])
            b=sweep([*points(inside)[:-1],join])
            if n==21:c[:,0]+=5*np.exp(-((c[:,1]-469)/17)**2)
        if n>=24:c[:,0]+=5*np.exp(-((c[:,1]-482)/13)**2)
        if n>=21 and not trial:
            # Continue beyond the gate; don't end the web at the edge.
            c=np.vstack([c,c[-1]+(c[-1]-c[-4])*(552-c[-1,1])/(c[-1,1]-c[-4,1])])
        fill(np.vstack([b,c,[c[-1,0]-5,550 if trial else 552],[x,550]]))
    else:
        fill([(136,431),(147,403),(182,380),(189,409),(173,437),(170,465),(133,453)])
    if n>=28:er[:, :(113 if n<=29 else 122)*k]=0
    zone=a[600:,:900]
    mask=cv.resize(er,(900,500),interpolation=cv.INTER_AREA)[:480]
    old=zone.copy()
    if t>=28:
        # The handle recedes behind the fingers before the grip closes.
        y,x=np.mgrid[:480,:900]*.5
        ridge=((183+.247*x if trial else 176+.235*x) if t<=29 else 117+.239*x)
        prop=y>ridge
        bright=np.clip(.5+(y-ridge)/20,0,1)
        color=np.array([119,83,155,255])-(bright[:,:,None]*[17,12,16,0])
        covered=(old[:,:,0]>145)|((old[:,:,3]<225)&(not trial))
        back=np.where(prop[:,:,None],np.where(covered[:,:,None],color,old),0).astype(np.uint8)
    else:back=np.zeros_like(old)
    zone[:]=mix(old,back,mask)
    # Tint the new edge with the local line color in premultiplied space.
    border=cv.dilate(mask,np.ones((3,3),np.uint8))-mask
    z=border/255.*.46*(zone[:,:,3]/255.)
    zone[:,:,:3]=np.clip(zone[:,:,:3].astype(float)-z[:,:,None]*[91,121,93],0,255)
    if t<=31:
        # Isolated highlight crumbs from the buried outline
        c,ids,stats,_=cv.connectedComponentsWithStats((zone[:,:,3]>4).astype(np.uint8))
        for i in range(1,c):
            x,y,w,h,num=stats[i]
            if x>160 and x+w<780 and y>70 and num<730:zone[ids==i]=0

def cel(t):
    x,y,X,Y,w=POSE[t]
    h=Y-y
    # Local x has positive direction towards cuff. Foreshortening changes
    # independently of the four outstretched fingers.
    k=6
    origin=np.array([int(x-w*5),int(y-w*2)])
    m=np.zeros((int(w*9*k),int(w*9*k),4),np.uint8)
    def draw(q,c,line=0):
        p=points(q)
        p=np.column_stack([x+w*p[:,0]+(X-x)*p[:,1],y+h*p[:,1]])
        v=np.rint((sweep(p)-origin)*k).astype(np.int32)
        if line:cv.polylines(m,[v],False,(*c,255),max(1,round(line*k)),16)
        else:cv.fillPoly(m,[v],(*c,255),16)
    shape=[-2.14,-.34,-1.74,.10,-1.19,.33,-.96,.62,-.69,.86,0,1,.54,.95,1.01,.76,1.16,.55,1.42,.33,1.52,.10,1.38,-.29]
    draw(shape,(218,175,198))
    draw([-.85,.70,-.66,.88,-.02,.988,.56,.92,1,.72,1.14,.55,.88,.62,.22,.80,-.54,.84],(253,221,228))
    draw([.67,.58,.45,.59,.22,.63],(177,117,153),.39)
    draw(shape,(134,83,114),.54)
    return origin*2,cv.resize(m,None,fx=2/k,fy=2/k,interpolation=cv.INTER_AREA)
def repair(a,t,trial=False):
    if not 13<=t<=31:return a
    a=a.copy()
    carve(a,t,trial)
    if t in POSE:
        (x,y),p=cel(t)
        z=a[y:y+p.shape[0],x:x+p.shape[1]]
        # Allow the tip to overlap the sleeve lining, not the top of the hand.
        v,u=np.mgrid[:z.shape[0],:z.shape[1]]
        cx,cy,X,Y,w=POSE[t]
        behind=over(p[:len(z)],z)
        top=over(z,p[:len(z)])
        # Arc where thumb rolls out of the palm, above the cuff.
        fall=cy+w*1.2-.16*(u*.5+x*.5-cx)
        mask=((v*.5+y*.5>fall)&(u+x>2*(cx-w*3.5))).astype('uint8')*255
        z[:]=mix(behind,top,cv.GaussianBlur(mask,(0,0),w*.21))
    return a
if __name__=='__main__':
    proof('hand',[(t,flatten(repair(a,t))[400:,:1200])for t,a in reel(12,32) if t not in (14,16,18,22,26,31)],3,458)
