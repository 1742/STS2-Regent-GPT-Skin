"""Light projected by the near face of the crystal, measured from the left iris."""
from climax import tracking
from pencil import EYES,INK
from cinema import lin

def roll(s,bg,act,lit,settings,cam,f,n,rev):
    p=EYES['sail'].get(n) or INK['sail'][n][5:9]
    left,right=tracking(cam,p[:2]),tracking(cam,p[2:])
    x=lin(f,[(-12,-.52),(-9,-.34),(-8,-.186),(-7,-.073),(-6,.003),(-5,.078),(-4,.212),(-2,.57)])
    y=lin(f,[(-12,.742),(-10,.54),(-9,.381),(-8,.229),(-7,.105),(-6,.004),(-5,-.046),(-4,-.115),(-2,-.364)])
    return s.draw('silver.frag','crystalBloom',dict(scape=bg,painting=act,screen=lit),
        dict(left=left,right=right,heart=settings['guard'],point=settings['point'],local=(x,y),tick=f,choice=rev),'f2')
