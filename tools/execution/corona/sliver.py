"""v305. Keep both foreground passes and the entire cut. Only the aperture changes."""
import os
os.environ.setdefault('CORONA_OUT','assets/character/execution/dawn/v305')
from exposure import *
from study import D
class Sliver(Gate):
    def profile(self,code):
        gravity=Path(shader('gravity.glsl')).read_text('utf8')
        lens=gravity[:gravity.index('Gap sheets')]+Path(script('sliver.glsl')).read_text('utf8')+'\n'+gravity[gravity.index('vec2 curvature'):]
        code=code.replace('vec3 env=mix(cold,black,A);','black+=recess(m); vec3 env=mix(cold,black,A);')
        code=code.replace('float B=S(aa,-aa,m.inner)', '''float spread=aa+.0022*S(180.,215.,realShot)+.012*bell((m.s-nearFront(realShot))/.086)*S(222.,241.,realShot)*S(270.,258.,realShot);
    float B=min(A,S(spread,-spread,m.inner))''')
        return code.replace('uniform float realShot;','').replace('#include "../../rift/shaders/gravity.glsl"','uniform float realShot;\n'+lens)
    def passage(self,f,opts):
        cfg=super().passage(f,opts)
        if f>=229:
            cfg.update(leftEnd=-.61-.13*S(232,263,f),rightEnd=1.34)
        return cfg
def test():
    g=Sliver(896)
    frames=[]
    try:
        with av.open(str(D/'v304/actor.mkv')) as c:
            c.streams.video[0].thread_type='AUTO'
            for i,fr in enumerate(c.decode(video=0)):
                if i in (104,109,114,120):frames.append((i+10,g.entry(i,fr.to_ndarray(format='rgba'))))
        for f in (206,214,223,229,232,235,239,243,247,252,257,262,268,270,276,289):
            frames.append((f-75,g.frameAt(f)))
        board(R/'lens.jpg',frames,432,3)
    finally:g.close()
def assemble():
    from crown import print_film
    rush(1920,gate=Sliver,actor=D/'v304/actor.mkv')
    print_film()

if __name__=='__main__':
    if 'film' in sys.argv:assemble()
    else:test()
