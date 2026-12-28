"""C1 study, working in half-size portrait coordinates. Run from repository root."""
from pathlib import Path
import cv2 as cv, numpy as np, math, json, sys
from concurrent.futures import ThreadPoolExecutor
out=Path('build/c1-motion')
for sub in ('parts','body'): (out/sub).mkdir(parents=True,exist_ok=True)
cv.setNumThreads(1)
import subprocess
from actions import controls,knee_offset
import idle_tail
parts={}
def load_parts():
    subprocess.run(['node',str(Path(__file__).with_name('parts.mjs'))],check=True)
    for name in 'cuff press palm point pinch release panel dress tail hair lining farLeg nearLeg far body near openHand closed half'.split()+['grip'+str(i) for i in range(11)]:
        im=cv.imread(str(out/'parts'/f'{name}.png'),-1)
        im[im[:,:,3]<12]=0
        im[:,:,:3]=cv.multiply(im[:,:,:3],cv.cvtColor(im[:,:,3],cv.COLOR_GRAY2BGR),scale=1/255)
        parts[name]=im
if '--packed-parts' not in sys.argv:load_parts()
J=dict(hip=(309,310),chest=(318,208),neck=(307,150),head=(309,98),ns=(260,188),ne=(232,282),nw=(208,369),fs=(354,193),fe=(393,251),fw=(431,183),nh=(295,325),nk=(309,500),nf=(237,680),fh=(331,325),fk=(330,512),ff=(331,686),tail=(212,458),tip=(76,675))
chains=['head neck chest hip','nw ne ns chest fs fe fw','nf nk nh hip fh fk ff','hip tail tip']
def smooth(x):
    a=np.clip(x,0,1);return a*a*(3-2*a)
def curve(t,*keys):
    for i in range(2,len(keys),2):
        if t<=keys[i]:return float(keys[i-1]+(keys[i+1]-keys[i-1])*smooth((t-keys[i-2])/(keys[i]-keys[i-2])))
    return keys[-1]
def rot(x,y,p,deg):
    u,v=p;r=deg*(math.pi/180);c,s=np.cos(r),np.sin(r)
    return u+(x-u)*c-(y-v)*s,v+(x-u)*s+(y-v)*c
def add(p,x,y):return p[0]+x,p[1]+y
def pose(mode,t,base=None):
    def c(*keys):return curve(t,*keys)
    half=False;hand='';angle=0
    if mode=='idle':
        # Three weight transfers and five breaths share a seamless 24 s loop.
        cycle=math.tau*t/24
        phase=3*cycle+.23*math.sin(cycle)
        breath=math.sin(5*cycle)
        def load(a):
            v=math.sin(a)
            return (1.34*v-.34*v**3)*(1+.10*math.sin(cycle))
        shift=load(phase)
        kneeLead=load(phase+.14)
        # Sink slightly as the free knee bends, then rise onto the supporting leg.
        dx=-13.5*shift-4*shift**2
        dy=3.2*math.sin(2*phase-.32)-3.6*breath+1.0
        # Face screen right. The chest follows the pelvis, with slightly more
        # pitch on the forward transfer and a small delay at the shoulders.
        follow=-load(phase-.075)
        lean=.86*follow+.31*follow**2+.18*breath
        nod=-.42*lean-.42*breath
        wind=.28*math.sin(phase-.33)+.09*math.sin(5*cycle)
        tip=.39*math.sin(phase-.78)+.095*math.sin(6*cycle-.53)
        angles=(1.6*wind-1.9*shift,-2*breath,-1.25*breath-2.2*shift,2.1*breath)
        foot=(0,0);knee=(-11.5*kneeLead-2.6*kneeLead**2,dy*.44+2*shift)
        age=min(abs(t%8-z) for z in [1.91,5.41,5.81])
        blink=age<.044;half=age<.083;op=0
    elif mode=='landing':
        raise_arm=c(0,0,.08,-.09,.30,1,.39,.91,.51,.86)
        hit=c(.26,0,.38,1,.49,.75,.85,0)
        curl=c(.2,0,.30,.28,.36,1)
        lean=4*raise_arm-10*hit;nod=-2*hit
        wind=.35*hit;tip=-.2*raise_arm
        angles=(9*hit,-5*raise_arm,-34*raise_arm,26*raise_arm+33*hit)
        dx,dy=9*hit,6*hit-3*raise_arm
        foot=(0,0);knee=(4*hit,2*hit);blink=False;op=0
        if t>.12:hand='grip'+str(round(10*curl));angle=-17*raise_arm+18*hit
    elif mode=='hurt':
        hit=c(0,0,.105,1,.19,.89,.45,.22,.62,-.06,.82,0)
        sink=c(0,0,.17,1,.25,.92,.57,0,.82,0)
        step=c(.04,0,.21,1,.38,1,.69,0)
        lift=c(.04,0,.12,1,.21,0,.38,0,.53,.7,.69,0)
        wind=c(.035,0,.21,1,.42,-.38,.62,.15,.82,0)
        tip=c(.07,0,.27,1,.51,-.19,.82,0)
        dx,dy=-29*sink,22*sink
        lean=12*hit;nod=6*c(0,0,.065,1,.18,-.8,.45,.3,.73,0)
        angles=(-20*hit,32*hit,-14*hit,-26*hit)
        foot=(-39*step,-16*lift);knee=(-26*sink,11*sink-8*lift)
        blink=.04<=t<.22;op=0
    elif mode=='power':
        fold=c(0,0,.24,1,.52,0)
        op=c(.21,0,.66,1,.84,.97,1.03,.94,1.61,0)
        wind=c(.26,0,.75,1,1.04,.54,1.46,-.17,1.83,0)
        tip=c(.37,0,.84,1,1.17,.48,1.59,-.16,1.95,0)
        dx,dy=6*fold-5*op,10*fold-6*op
        lean=5*op-5*fold;nod=7*c(.06,0,.25,-1,.64,1,.77,.91,1.04,.18,1.52,0)
        angles=(48*op-14*fold,15*op-10*fold,12*fold-46*op,58*op-6*fold)
        foot=(0,0);knee=(5*fold-11*op,4*fold)
        blink=.12<=t<.73
    else:
        dx,dy,lean,nod,wind,tip,angles,foot,knee,blink,half,op,hand,angle=controls(mode,t,c)
    if base:
        if 'motion' in base:
            dx,dy,lean,nod,wind,tip,*angles=base['motion']
            # Follow the blended pelvis through a re-grab, before adding idle.
            knee=knee_offset(dx,dy)
        dx+=base['dx'];dy+=base['dy']
        lean+=base['lean'];nod+=base['nod']
        angles=tuple(a+b for a,b in zip(angles,base['angles']))
        knee=add(knee,*base['knee'])
        phase,cycle,shift=base['phase'],base['cycle'],base['shift']
        impulse=tip
        wind+=base['wind'];tip+=base['tip']
        blink|=base['blink'];half|=base['half']
    hip=J['hip']
    def trunk(p):return add(rot(*p,hip,lean),dx,dy)
    P={n:trunk(J[n]) for n in ('hip','chest','neck','ns','fs')}
    P['head']=trunk(rot(*J['head'],J['neck'],nod))
    P['nf']=add(J['nf'],*foot);P['ff']=J['ff']
    P['nk']=add(J['nk'],*knee);P['fk']=add(J['fk'],-dx*.16,dy*.32)
    for side in 'nf':P[side+'h']=add(J[side+'h'],dx,dy)
    P['tail']=add(J['tail'],dx,dy-18*wind);P['tip']=add(J['tip'],dx-16*tip,dy-61*tip)
    for side,(a,b) in zip('nf',[angles[:2],angles[2:]]):
        S,E,W=[J[side+l] for l in 'sew']
        P[side+'e']=trunk(rot(*E,S,a))
        P[side+'w']=trunk(rot(*rot(*W,E,b),S,a))
    if mode=='idle' or base:
        P['fk']=add(J['fk'],-6*shift,dy*.42-1.5*shift)
        P['nh']=add(P['nh'],0,3*shift);P['fh']=add(P['fh'],0,-3*shift)
        P['tail']=add(J['tail'],dx,dy)
        tail_turn=idle_tail.animate(P,phase,cycle)
        if base:
            tail_turn+=np.radians([1,3,5,8,11,13,15])*impulse
            P.update(zip(idle_tail.keys,map(tuple,idle_tail.chain(P['tail'],tail_turn))))
    if mode=='death':
        P['tip']=add(J['tip'],dx+tip*(39+10*math.sin(2.6*t)),dy+wind*(47+11*math.sin(2.6*t-.6)))
        drift=-9*c(.26,0,2.02,1)-4*c(2,0,4.6,1)
        P['nf']=add(J['nf'],drift+16*tip,-9*tip);P['ff']=add(J['ff'],drift-7*tip,5*tip)
        P['nk']=add(J['nk'],(dx+drift)/2+6*tip,dy*.5-5*tip);P['fk']=add(J['fk'],(dx+drift)/2-3*tip,dy*.5+2*tip)
    if mode=='sweep':
        depth=curve(t-.04,.01,1,.065,.79,.12,1,.15,1,.215,.44,.275,1)
        P['nw']=tuple(e+(w-e)*depth for e,w in zip(P['ne'],P['nw']))
    return locals()
# Inverse skinning per slot. Joint angles blend across elbows, neck and waist.
Y,X=np.mgrid[-96:800,-160:672].astype('f')
def render(task,base=None,*,writing=None):
    mode,i=task;t=i/(50 if mode in ('landing','sweep') else 30);d=writing or pose(mode,base.get('sample',t) if base else t,base);P=d['P']
    queued=base and 'motion' in base
    source=out/'queue' if queued else out
    def attach(im,side,x,y):
        # Carry the authored hand and sleeve pass with the moving trunk.
        origin=pose(mode,t)['P'][side+'s']
        m=cv.getRotationMatrix2D(add(origin,-x,-y),-base['lean'],1)
        m[:,2]+=np.subtract(P[side+'s'],origin)
        return cv.warpAffine(im,m,(im.shape[1],im.shape[0]))
    dx,dy,lean,nod,wind,tip=[d[k] for k in ('dx','dy','lean','nod','wind','tip')]
    canvas=np.zeros((*X.shape,4),np.uint8)
    dress=np.zeros_like(canvas)
    def layer(name,x,y,roi,target=canvas):
        if writing and name=='dress':return
        if writing and name in ('hair','body','closed','half'):
            w=smooth((178-y)/35)*smooth((175-np.abs(x-307))/95)*(1/1.05-1)
            x,y=x+(x-307)*w,y+(y-150)*w
        source_part=writing['near'] if writing and name=='near' else parts[name]
        r=target[roi];im=cv.remap(source_part,(2*x+.5).astype('f'),(2*y+.5).astype('f'),cv.INTER_LINEAR,borderMode=cv.BORDER_CONSTANT)
        if writing and name=='near':r=dress[roi]
        if name=='cuff':
            # A tight elbow fold can sample the shoulder twice across the bisector.
            n,labels,stats,_=cv.connectedComponentsWithStats((im[:,:,3]>40).astype('uint8'))
            if n>2:
                im[(labels!=0)&(labels!=1+stats[1:,4].argmax())]=0
        r[:]=cv.add(im,cv.multiply(r,cv.merge([255-im[:,:,3]]*4),scale=1/255))
    def grid(left,top,right,bottom):
        sl=np.s_[top+96:bottom+96,left+160:right+160]
        return sl,X[sl]-np.float32(dx),Y[sl]-np.float32(dy)
    for name in ('tail','hair','far','lining','farLeg','nearLeg','body','panel','near'):
        if (mode in ('skill','dispatch') and name in ('near','far') and not (base and base['rest'])) or (mode in ('command','sweep') and name=='near'):
            prefix={'sweep':'sweep','command':'snap','skill':f'wheel-{name}','dispatch':f'dispatch-{name}'}[mode]
            file=f'{prefix}{i}.png'
            im=cv.imread(str(source/'parts'/file),-1)
            im[:,:,:3]=cv.multiply(im[:,:,:3],cv.cvtColor(im[:,:,3],cv.COLOR_GRAY2BGR),scale=1/255)
            left={'sweep':110,'command':160}.get(mode,260)
            if base and not queued:im=attach(im,name[0],left-160,0)
            r=canvas[96:576,left:left+500]
            r[:]=cv.add(im,cv.multiply(r,cv.merge([255-im[:,:,3]]*4),scale=1/255))
            continue
        if mode=='death' and name=='far':
            im=cv.imread(str(out/'parts'/f'drift{i}.png'),-1)
            im[:,:,:3]=cv.multiply(im[:,:,:3],cv.cvtColor(im[:,:,3],cv.COLOR_GRAY2BGR),scale=1/255)
            r=canvas[96:576,460:780]
            r[:]=cv.add(im,cv.multiply(r,cv.merge([255-im[:,:,3]]*4),scale=1/255))
            continue
        if mode=='attack' and name=='far' and not (base and base['rest']):
            im=cv.imread(str(source/'parts'/f'decree{i}.png'),-1)
            im[:,:,:3]=cv.multiply(im[:,:,:3],cv.cvtColor(im[:,:,3],cv.COLOR_GRAY2BGR),scale=1/255)
            if base and not queued:im=attach(im,'f',250,-96)
            r=canvas[:440,410:810]
            r[:]=cv.add(im,cv.multiply(r,cv.merge([255-im[:,:,3]]*4),scale=1/255))
            continue
        if name=='tail':
            sl,x,y=grid(-130,290,300,755)
            w=smooth((y-407)/246)
            if mode=='death':
                x=x-w*tip*(39+10*math.sin(2.6*t));y=y-w*wind*(47+11*math.sin(2.6*t-.6))
            elif mode=='idle' or base:
                x,y=idle_tail.inverse(x,y,d['tail_turn'])
            else:x=x+16*tip*w;y=y+18*wind*smooth((y-400)/80)+43*tip*w
        elif name.endswith('Leg'):
            side=name[0];sl,x,y=grid(120,350,410,797)
            k,f=J[side+'k'],J[side+'f']
            if mode=='death':
                x,y=rot(x,y,add(P[side+'f'],-dx,-dy),-(17 if side=='n' else 12)*tip*smooth((y-640)/54))
            # Solve inverse vertical displacement before interpolating lateral offsets.
            z=y
            for _ in range(3):
                u=smooth((z-352)/(k[1]-352));v=smooth((z-k[1])/(f[1]-k[1]-22))
                z=y+u*(dy+k[1]-P[side+'k'][1])+v*(P[side+'k'][1]-k[1]+f[1]-P[side+'f'][1])
            x=x+u*(dx+k[0]-P[side+'k'][0])+v*(P[side+'k'][0]-k[0]+f[0]-P[side+'f'][0]);y=z
        elif name in ('near','far'):
            s=name[0];sl,x,y=grid(*((-80,4,565,490) if s=='n' else (215,-50,650,425)))
            if mode=='death':
                wrist=add(P['nw'],-dx,-dy)
                x,y=rot(x,y,wrist,18*tip*smooth((y-wrist[1]+3)/17))
            a,b=d['angles'][:2] if s=='n' else d['angles'][2:]
            x,y=rot(x,y,J['hip'],-lean);x,y=rot(x,y,J[s+'s'],-a)
            ex,ey=J[s+'e']
            # Elbow bisector splits sleeve and forearm.
            r=math.radians(b/2+12 if s=='n' else b/2-100)
            q=-(x-ex)*math.sin(r)+(y-ey)*math.cos(r)
            x,y=rot(x,y,(ex,ey),-b*smooth((q+29)/58))
        elif name=='hair':
            sl,x,y=grid(-153,-83,400,525)
            x,y=rot(x,y,J['hip'],-lean);x,y=rot(x,y,J['neck'],-nod)
            w=smooth((270-x)/220)
            if mode=='death':
                # Back locks trail the tilted head, then settle toward gravity.
                fall=curve(t,.15,0,1.95,1)
                phase=2.6*(t-1.4)-w*1.7-y*.011
                y=y-w*(13*fall+14*wind+18*wind*np.sin(phase))
                x=x+w*(45*fall+21*wind*np.sin(phase+.7))
            else:x=x+20*wind*w;y=y+34*wind*w
        else:
            sl,x,y=grid(-100,-95,620,796)
            x,y=rot(x,y,J['hip'],-lean*smooth((340-y)/104))
            x,y=rot(x,y,J['neck'],-nod*smooth((177-y)/45))
            w=smooth((y-328)/385)
            if mode=='idle' or base:
                # Keep the waist attached. Swing the skirt fronts out of phase
                # with the lining and keep the centre opening above the knees.
                side=np.clip((x-306)/133,-1,1)
                edge=side*side
                lag=d['phase']-(.97 if name=='lining' else .68)
                sway=-14*math.sin(lag)-4*math.sin(2*lag-.43)
                flare=10*math.sin(lag-.68)+5*math.sin(5*d['cycle']-.24)
                x=x+w*(dx-(sway+side*flare)*(.56+.44*edge))
                y=y+w*dy+side*(1-w)*smooth((y-300)/95)*6*d['shift']
                y=y+w*edge*(9+8*math.sin(lag)*side+6*math.cos(2*lag))
            elif mode=='death':
                phase=2.6*(t-1.4)-w*1.3+(x-310)*.009
                x=x+w*wind*((x-310)*.095-11*np.sin(phase))
                y=y-w*tip*(10+7*np.cos(phase))*smooth((abs(x-310)-34)/100)
            else:x=x-(x-310)*.092*wind*w+dx*w*.78;y=y+24*tip*w*smooth((abs(x-315)-40)/125)+dy*w
            if name=='lining':
                # Let the rear hem trail the outer skirt, keeping the waist fixed.
                hem=smooth((y-510)/205)
                x=x+hem*(6*tip-3*wind)
                y=y+hem*(5*tip+3*(tip-wind)*np.cos((x-280)/25))
            if name=='panel':
                # Match the main skirt at the buckle, increase sway below the waist.
                free=smooth((y-308)/147)
                x=x+free*(8*wind+3*tip)
                y=y+free*4*tip
            if name=='body':
                layer('dress',x,y,sl,dress)
                if d['blink']:name='closed'
                elif d['half'] or (mode=='hurt' and i in (1,7)) or (mode=='power' and i in (3,22)):name='half'
        if name=='near' and d['op']>.23:
            name='openHand'
        if not writing and name in ('lining','nearLeg','farLeg','panel'):
            layer(name,x,y,sl,dress)
        if name=='far' and writing and d['hold']:
            layer('cuff',x,y,sl)
        elif name=='far' and d['hand']:
            layer('cuff',x,y,sl)
            if mode!='guard':
                u,v=rot(X[sl],Y[sl],P['fw'],-d['angle'])
                layer(d['hand'],u-P['fw'][0]+48,v-P['fw'][1]+48,sl)
        else:
            layer(name,x,y,sl)
    dress[:,:,:3]=cv.divide(dress[:,:,:3],cv.cvtColor(dress[:,:,3],cv.COLOR_GRAY2BGR),scale=255)
    if not base and not writing:cv.imwrite(str(out/'body'/f'dress{mode}{i}.png'),dress,[cv.IMWRITE_PNG_COMPRESSION,2])
    a=canvas[:,:,3]
    canvas[:,:,:3]=cv.divide(canvas[:,:,:3],cv.cvtColor(a,cv.COLOR_GRAY2BGR),scale=255)
    if writing:return canvas,dress
    folder=source/'body' if queued or not base else out/'flow'/'body'
    cv.imwrite(str(folder/f'{mode}{i}.png'),canvas,[cv.IMWRITE_PNG_COMPRESSION,2])
    frame=dict(mode=mode,i=i,t=t,j=P,open=d['op'])
    if mode=='guard':frame['turn']=d['angle']
    return frame
if __name__=='__main__':
    counts=dict(hurt=26,power=60,idle=720,attack=54,skill=69,guard=39,command=35,dispatch=26,sweep=45,death=162,landing=26)
    modes=sys.argv[1:] or list(counts)
    if modes==['new']:modes=list(counts)[3:]
    if 'death' in modes:
        joints=[pose('death',i/30)['P'] for i in range(counts['death'])]
        subprocess.run(['node',str(Path(__file__).with_name('drift.mjs'))],input=json.dumps(joints),text=True,check=True)
    if 'sweep' in modes:
        joints=[pose('sweep',i/50)['P'] for i in range(counts['sweep'])]
        subprocess.run(['node',str(Path(__file__).with_name('sweep.mjs'))],input=json.dumps(joints),text=True,check=True)
    if 'command' in modes:
        joints=[pose('command',i/30)['P'] for i in range(counts['command'])]
        subprocess.run(['node',str(Path(__file__).with_name('snap.mjs'))],input=json.dumps(joints),text=True,check=True)
    for action in ('skill','dispatch'):
        if action in modes:
            joints=[pose(action,i/30)['P'] for i in range(counts[action])]
            subprocess.run(['node',str(Path(__file__).with_name('wheel.mjs')),action],input=json.dumps(joints),text=True,check=True)
    if 'attack' in modes:
        joints=[pose('attack',i/30)['P'] for i in range(counts['attack'])]
        subprocess.run(['node',str(Path(__file__).with_name('decree.mjs'))],input=json.dumps(joints),text=True,check=True)
    tasks=[(m,i) for m in modes for i in range(counts[m])]
    with ThreadPoolExecutor(5) as pool: frames=list(pool.map(render,tasks))
    for m in modes:
        (out/(m+'.json')).write_text(json.dumps([f for f in frames if f['mode']==m]))
    if all((out/(m+'.json')).exists() for m in counts):
        frames=[f for m in counts for f in json.loads((out/(m+'.json')).read_text())]
        (out/'rig.json').write_text(json.dumps(dict(rest=J,chains=chains,frames=frames)))
