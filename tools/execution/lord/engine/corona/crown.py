"""Alternative running head on the v303 print. Animation timing and audio are locked."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v304')
from coronacut import *
from PIL import Image,ImageDraw,ImageFont
def head(mode):
    K=3
    base=Image.new('RGBA',(1920*K,119*K),(0,0,0,0))
    d=ImageDraw.Draw(base)
    ink='#191330'; shade='#4b3861'; gold='#d69945'; light='#ffce78'; paper='#fff8e9'
    def line(x,y,X,Y,colour,width=2):
        d.line(tuple(round(i*K) for i in [x,y,X,Y]),colour,width=round(width*K))
    def fill(points,col):
        d.polygon([(round(x*K),round(y*K)) for x,y in points],col)
    def circle(x,y,r,col,w=0):
        coords=tuple(round(i*K) for i in [x-r,y-r,x+r,y+r])
        d.ellipse(coords,outline=col,width=round(w*K)) if w else d.ellipse(coords,col)
    def star4(x,y,r,col,sy=1):
        fill([(x+r*i,y+r*j*sy) for i,j in [(0,-1),(.19,-.22),(1,0),(.19,.22),(0,1),(-.19,.22),(-1,0),(-.19,-.22)]],col)
    def typeface(txt,x1,x2,y,h,font,col):
        f=ImageFont.truetype('C:/Windows/Fonts/'+font,round(K*h))
        span=sum(d.textlength(c,f) for c in txt)
        x=x1*K
        for ch in txt:
            d.text((round(x),round(y*K)),ch,col,f,anchor='ls')
            x+=d.textlength(ch,f)+((x2-x1)*K-span)/(len(txt)-1)
    fill([(0,0),(1920,0),(1920,111),(0,111)],ink)
    fill([(0,0),(1920,0),(1920,99),(0,99)],paper)
    line(0,108,1920,108,light,5)
    for x,w,col in [(0,16,ink),(21,4,gold),(32,2,ink)]:line(x,0,x,99,col,w)
    circle(97,49,34,ink)
    circle(97,49,29,gold,1.5)
    for j in [-1,1]:
        line(69,49-28*j,125,49+28*j,paper,3)
    star4(97,49,42,gold)
    star4(97,49,34,ink)
    star4(97,49,20,paper,1.25)
    typeface('LORD',158,345,61,65,'timesbd.ttf',ink)
    typeface('THE REGENT',163,342,87,17,'arialbd.ttf',shade)
    line(364,85,393,11,ink,3)
    x=1454 if mode==1 else 734
    typeface('DAYBREAK',x,x+303,60,51,'timesbd.ttf',ink)
    typeface('FINISHING BLOW',x+9,x+297,86,16,'arialbd.ttf',shade)
    for j in range(6):
        X=1781+29*j
        fill([(X,100),(X+12,100),(X+59,0),(X+47,0)],gold if not j else ink)
    # A tiny image of Shattered Star, three facets and a four-point negative at its base.
    cy=50
    line(426,cy,490,cy,ink,7)
    for k in range(6):line(439+7*k,53,444+7*k,47,gold,1.6)
    star4(425,cy,10,ink,1.18)
    line(503,cy,x-35,cy,gold,1.4)
    end=830 if mode==1 else 684
    unit=(end-490)/194
    def edge(pts,col):fill([(490+a*unit,cy+b) for a,b in pts],col)
    edge([(0,-13),(66,-11),(47,12),(0,13)],ink)
    edge([(71,-11),(131,-9),(117,10),(52,12)],shade)
    edge([(136,-9),(199,0),(122,10)],ink)
    edge([(1,1),(56,1),(47,12),(0,13)],gold)
    edge([(62,1),(124,1),(117,10),(52,12)],gold)
    edge([(129,1),(192,1),(122,10)],light)
    star4(490,cy,28,ink,1.47)
    star4(490,cy,19,light,1.58)
    star4(490,cy,11,ink,1.54)
    star4(490+25*unit,cy,7,paper,1.26)
    if mode==1:
        for j in [889,961,1033]:
            star4(j,cy,8 if j!=961 else 15,ink,1.3)
        star4(961,cy,7,light,1.4)
    else:
        line(1065,cy,1760,cy,gold,1.4)
        star4(1755,cy,12,ink,1.32)
        star4(1755,cy,5,light)
    return np.asarray(base.resize((1920,119),Image.Resampling.LANCZOS))
def costume(mode):
    original=Path(script('plate.frag')).read_text('utf8')
    code=original.replace('uniform float t,phase;', 'uniform float t,phase;\nuniform sampler2D heading;')
    # The lowered plate recedes slightly about the bottom edge as the sunlit sky is wiped away.
    code=code.replace(' vec4 fg=texture(hero,uv);', '''
    vec2 hpos=vec2(uv.x,uv.y*1080./119.);
    vec4 strip=texture(heading,hpos);
    float flashhead=bell((uv.x-(t-23.)*.129)/.049);
    strip.rgb+=vec3(.39,.27,.14)*flashhead;
    c=mix(c,strip.rgb,strip.a*S(19.,23.,t)*S(uv.x,uv.x+.149,(t-19.)*.128));
    float zoom=1.-'''+('.066' if mode==1 else '0.')+'''*S(16.,29.,t);
    vec2 actor=(uv-vec2(1.,1.))/zoom+vec2(1.,1.);
    vec4 fg=texture(hero,actor);
    fg.a*=S(.0,.001,actor.y);''')
    code=code.replace('texture(hero,uv+vec2(.004,-.006)).a*.9','texture(hero,actor+vec2(.004,-.006)).a*.9*S(.0,.001,actor.y)')
    code=code.replace('vec2 pt=rot((uv-','vec2 pt=rot((actor-')
    path=O/('banner%d.frag'%mode)
    path.write_text(code,'utf8')
    return str(path.resolve())
class Crown(Poster):
    def __init__(self,w,mode=2):
        super().__init__(w)
        tex=self.s.update('heading',head(mode))
        program=costume(mode)
        original=self.s.draw
        def draw(path,target,inputs,params):
            return original(program,target,dict(inputs,heading=tex),params)
        self.s.draw=draw
def choose():
    for i in (1,2):
        p=Crown(1216,i)
        for f in (24,36,75):
            still(R/('c%d-%d.jpg'%(i,f)),p.frame(f))
def print_film():
    import coronacut
    coronacut.Poster=Crown
    coronacut.build()
if __name__=='__main__':
    if 'film' in sys.argv:print_film()
    else:choose()
