"""Assess the pull-back at speed including the preceding C wind-up. t is v258 C time."""
from exposure import *
PULLBACK=[
    (111,1.03,-.003,.004,0),
    # already in the new shot here
    (112,1.33,-.024,.165,-1.2),
    (113,1.21,-.028,.123,-1),
    (114,1.123,-.039,.090,-.74),
    (115,1.015,-.034,.035,-.38),
    (116,.998,-.035,.026,-.2),
    (118,.950,-.037,.016,-.1),
    (122,.864,-.042,.012,0),
    (128,.803,-.044,.02,0)
]
def outgoing(t,how='tuck'):
    if how=='edit':
        a,b,_,_=row('follow',min(t,124))
        return (*a,b)
    if how=='ebb':
        if t<=108:return at('C',t)
        return 'ebb',t-108,sample([(109,1.31,-.05,.125,-.82),(110,1.33,-.025,.175,-.55),
                            (111,1.36,-.019,.168,-.2),(114,1.02,-.035,.039,0),
                            (118,.925,-.038,.011,0),(128,.803,-.044,.02,0)],t)
    if t<=111:return at('C',t)
    if t<116:return 'tuck',t-111,sample(PULLBACK,t)
    return (*B['shots'][min(108,t-20)],sample(PULLBACK,t))

def proof():
    out=SRC/'v264/return'
    s=film.studio((960,540))
    with Library() as lib,ExitStack() as stack:
        modes=('edit','ebb','tuck')
        writers={k:stack.enter_context(writer(out/(k+'.mp4'),s.size)) for k in modes}
        show=stack.enter_context(writer(out/'at-speed.mp4',(1920,360)))
        tiles=[]
        for t in range(91,129):
            imgs=[]
            for k in modes:
                frame=outgoing(t,k)
                rgb=roll(t,paint(s,lib,frame))
                imgs.append(rgb)
                writers[k](rgb)
            show(strip(imgs,modes,1920))
            if t in [109,110,111,112,113,114,115,116,118,124,128]:tiles.append((t,imgs[-1]))
        board(out/'tuck.jpg',tiles,420,3)
if __name__=='__main__':proof()
