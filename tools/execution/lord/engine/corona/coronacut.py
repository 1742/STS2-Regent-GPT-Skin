"""All timecodes in the EDL are zero-based. No interpolation of the performance."""
from poster import *
import json
from study import D
INTRO=10
def timeline():
    e=[('field',i) for i in range(INTRO)]+[('sky',i) for i in range(209)]
    # Hold selected cut paper poses, passing through the two white shocks on ones.
    holds={280,282,283,284,286,288,290,292,294,295,297,300,301,304,306,308,310,311,314,319,322,325,328,331,334,338,342,345,348,351,354}
    for i in range(280,357):
        e+=[('ink',i)]*(1+(i in holds))
    for i in range(16,36):
        e+=[('turn',i)]*(1+(i in (17,20,22,25,27,29,31,33,35)))
    return e+[('hold',i) for i in range(106)]
E=timeline()
def at(k,i=0):return E.index((k,i))
def src(p):
    with av.open(str(p)) as c:
        c.streams.video[0].thread_type='AUTO'
        for f in c.decode(video=0):yield f
def field(first):
    # Shards exit in the same radial rush as the original field. No second entrance.
    for i,f in enumerate(src(files['rift'])):
        a=f.to_ndarray(format='rgb24')
        if i>6:
            s=1.+.086*(i-6)**2
            a=cv.warpAffine(a,np.float32([[s,0,(1-s)*566],[0,s,(1-s)*548]]),(1920,1080))
            a=cv.addWeighted(a,1.-S(6.,10.,i),first,S(6.,10.,i),0)
        yield a
        if i==INTRO-1:return
def build():
    (O/'edit.json').write_text(json.dumps([dict(n=n,source=k,frame=i) for n,(k,i) in enumerate(E)],indent=1),'utf8')
    print(len(E),[(k,i,n) for n,(k,i) in enumerate(E) if n==0 or k!=E[n-1][0]])
    s=Poster(1920)
    frames=src(O/'sky.mkv')
    with writer(O/'locked.mp4',(1920,1080),crf=12) as put:
        for i,frame in enumerate(frames):
            a=frame.to_ndarray(format='rgb24')
            if not i:
                for p in field(a):put(p)
            put(a)
        assert i==208
        tail=[i for k,i in E if k=='ink']
        ref={}
        for i,fr in enumerate(src(D/'shared/masters/lord.mkv')):
            if i<280:continue
            a=fr.to_ndarray(format='rgb24')
            if i>356:ref[i-341]=a
            for j in range(tail.count(i)):put(a)
            if i>=365:break
        for j in range(16,36):
            a=s.frame(j,ref.get(j))
            for _ in range(E.count(('turn',j))):put(a)
        with writer(O/'stillwind.mp4',(1920,1080),crf=14) as hold:
            for j in range(168):
                a=s.frame(j+36)
                hold(a)
                if ('hold',j) in E:put(a)
                if j==0:still(O/'poster.png',a)
                if j%42==0:print('loop',j)
if __name__=='__main__':build()
