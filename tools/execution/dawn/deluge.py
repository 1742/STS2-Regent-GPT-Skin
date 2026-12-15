"""The sun and its reflection meet. New wave elements are independent of hair and lens."""
from cinema import lin,smooth as S
from plateset import Rushes,matte

def jet(s,world,takes,f,trial):
    inputs={}
    opts=dict(jets=.0)
    if f<82 or trial<58:return inputs,opts
    mode=trial-57 if trial<=66 else 8
    if mode>=3:
        from tidal import Crown
        if not hasattr(world,'crownfx'):world.crownfx=Crown(s)
        inputs.update(spray=world.crownfx.render(f,mode-2))
        opts.update(jets=float(mode),root=(.5,.56),span=(2.,1.),
                    wet=S(84.,89.,f)*S(108.,100.,f))
        if mode>=5:
            opts.update(span=(2./.773,1.))
        if mode>=8:
            opts.update(wet=S(84.,89.,f)*S(106.,99.,f))
        if mode>=7:
            if not hasattr(world,'spray'):world.spray=Rushes(s,.0)
            inputs.update(breaker=matte(s,world.spray.seek('bore',min(21,f-82)),target='deluge'))
            if f==103:world.spray.close()
        return inputs,opts
    name='thunder' if mode==1 else 'bore'
    n=min(21,f-82)
    if not hasattr(world,'spray'):world.spray=Rushes(s,.0)
    fog=world.spray
    tex=matte(s,fog.seek(name,n),target='deluge')
    # The original green negative is not projected directly on the screen.
    # Both banks use the same strike point, with perspective and a second,
    # inverted image in the distant plane of the lake.
    inputs.update(spray=tex)
    opts.update(jets=float(mode),root=(.50,.878),span=(1.14,.323),
                wet=S(83.,88.,f)*S(106.,98.,f))
    if f==103:fog.close()
    return inputs,opts

def aftershock(s,lit,f,sun,horizon,trial):
    if trial<67 or f<88 or f>=102:return lit
    strength=1.49 if trial==68 else .74
    # A single drop and return, on the same beat as the water sound.
    offsets=[(0,0),(.14,-.33),(.51,-.84),(.86,-.061),(.4,.9),
             (-1.69,5.51),(2.67,-3.37),(-2.17,-.27),(1.05,1.94),
             (.56,-.91),(-.62,-.32),(.18,.447),(.07,-.075),(0,0)]
    offset=tuple(q*strength/844. for q in offsets[f-88])
    return s.draw('quiver.frag','freeze',dict(source=lit),
          dict(age=f,sun=sun,horizon=horizon,movement=offset,strength=strength),'f2')
