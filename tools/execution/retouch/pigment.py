"""Exposure ink & paint. RGB premultiplied plates in display space.
No spatial filtering of the actual image. Morphology only estimates line coverage.
"""
from desk import *
# ink floor correction, narrow-line density, violet dye, hair highlight balance
grades={}
def cue(start,end,black,line,violet=0,pearl=0):
    for t in range(start,end+1):grades[t]=(black,line,violet,pearl)
cue(7,8,1,.14)
cue(9,10,2,.20,.28,2)
cue(11,12,0,.13,.22,-2)
cue(13,16,3,.24,.16)
cue(17,18,7,.81,.22)
cue(19,20,0,0,.48,4)
cue(21,22,0,.13,.40,-1)
cue(23,31,0,0,.45,4)
cue(32,33,0,.14,.36)
cue(34,35,8,.74,.25,-1)
cue(36,37,5,.42,.27)
cue(38,45,2,.25,.29,1)
cue(46,47,5,.60,.31)
cue(48,48,32,1,.93,-4)
cue(49,50,30,.82,.86,1)
cue(51,51,11,.55,.72,-1)
cue(52,53,14,.35,.67,1)
cue(54,55,10,.47,.40,-2)
cue(56,56,10,.32,.39,1)
cue(57,57,8,.66,.34,-2)
cue(58,58,17,.51,.42,1)
cue(59,60,12,.73,.81,-1)
cue(61,61,1,.18,.34)
cue(62,67,3,.21,.24,-1)
cue(68,68,2,.15,.3)
cue(69,70,1,.18,.38,5)
cue(71,71,2,.38,.18)
cue(72,73,0,.19,.18,-2)
cue(74,74,0,.21,.36,-1)
cue(75,75,3,.56,.26,2)
cue(76,79,0,.26,.3)
cue(80,81,0,.14,.65,-3)
cue(82,83,2,.35,.84,-2)
cue(84,86,0,.12,.14,1)
cue(87,87,0,.12,.16,-4)
cue(88,88,0,.12,.36,2)
cue(89,89,7,.48,.43,-3)
cue(90,90,3,.34,.60,-2)
cue(91,91,4,.36,.70,-5)
cue(92,95,2,.18,.18)
cue(96,99,3,.21,.34,-2)
cue(100,100,4,.34,.54)
cue(101,102,9,.53,.55,2)
cue(103,103,6,.28,.33,-2)
cue(104,106,5,.42,.51,1)
cue(107,107,5,.38,.43,-3)
cue(108,108,6,.33,.42,1)
cue(109,109,6,.34,.44,-3)
cue(110,110,3,.35,.27)
cue(111,111,8,.44,.33,-2)
cue(112,114,4,.22,.32,1)
cue(115,116,1,.16,.14)
# Image coordinates at actual film gate. Keep the sword out of iris dye.
EYES={32:(1120,350,228,73),34:(1060,377,190,72),38:(965,408,174,61),
 45:(1003,409,185,64),46:(1024,422,185,63),48:(1037,466,191,64),
 51:(1080,492,197,65),54:(1104,532,205,65),56:(1111,522,189,51),
 59:(1002,364,145,45),61:(949,356,144,40)}
def weight(q):return np.clip(q,0,1)
def grade(im,t):
    if t not in grades:return im
    black,line,violet,pearl=grades[t]
    out=im.copy()
    # A dark stroke between two lighter fills. Low response at cel boundaries
    # and within a uniform patch of clothing. Read from the unmodified plate.
    l=cv.cvtColor(im,cv.COLOR_RGBA2GRAY)
    broad=cv.morphologyEx(l,cv.MORPH_CLOSE,cv.getStructuringElement(2,(7,7)))
    thin=cv.subtract(broad,l)
    surround=cv.dilate(im[:,:,:3],cv.getStructuringElement(2,(9,9)))
    yy,xx=np.nonzero((im[:,:,3]>=238)&((l<116)|(thin>40)))
    col=im[yy,xx,:3].astype('float32')
    val=l[yy,xx].astype('float32')
    shadow=weight((116-val)/111)**1.7
    local=surround[yy,xx].astype('float32')
    pigment=weight((thin[yy,xx].astype('float32')-38)/125)*weight((205-val)/115)
    eye=np.zeros_like(val)
    face=32<=t<=56 or 59<=t<=61
    if face:
        cx,cy,rx,ry=map(float,table(EYES,t))
        eye=weight(2.5-((xx-cx)/rx)**2*2-((yy-cy)/ry)**2*2)
    tint=weight((local[:,0]-local[:,2]+3)/36)
    amount=pigment*(1.-eye*.82)*line
    # Warm rose-brown at skin, muted violet elsewhere. No change of stroke footprint.
    col+=(shadow*black)[:,None]*np.array([1.12,.83,1.39],np.float32)
    col+=amount[:,None]*(np.array([30,23,37])+tint[:,None]*[10,1,-6])
    out[yy,xx,:3]=np.minimum(np.rint(col),im[yy,xx,3,None])
    if not violet and not pearl:return out
    r,g,b,a=cv.split(im)
    # Avoid green screen fringes, white cel paint, opaque blacks and skin.
    yy,xx=np.nonzero((a==255)&(b>=cv.subtract(r,4))&(r>g)&(b>95)&(cv.subtract(b,g)>6))
    c=out[yy,xx,:3].astype('float32')
    r,g,b=c.T
    spread=b-g
    lavender=weight((b-r+4)/10)
    dye=lavender*weight((spread-25)/32)*weight((g-42)/63)*weight((r-g-3)/13)
    # Do not cool the amethyst prop. Use only the stronger violet in the gaze.
    if 32<=t<=68:
        if face:
            iris=weight(2.4-((xx-cx)/rx)**2*2-((yy-cy)/ry)**2*2)*weight((spread-43)/32)
        else:iris=np.zeros_like(g)
        dye*=weight((yy-695)/-100)*weight((xx-520)/180)*weight((1420-xx)/140)
        if t>=54:dye*=weight((235-b)/30)
        c+=((spread-25)*iris*violet)[:,None]*[.028,.136,-.15]
    dy=(dye*np.minimum(46,spread-22)*violet)[:,None]
    c+=dy*[.024,.178,-.155]
    # Balance outlying hair basetones by exposure, no neutral/global contrast shift.
    high=lavender*weight((g-170)/35)*weight((44-spread)/15)*weight((r-g-1)/6)
    c+=(high*pearl)[:,None]*[.85,1.,.58]
    out[yy,xx,:3]=np.clip(np.rint(c),0,255)
    return out
