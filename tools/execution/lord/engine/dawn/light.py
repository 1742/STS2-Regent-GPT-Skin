"""Character relight pass with optional narrow front light and tracked glints."""
def light(studio,bg,actor,*,raw=False,**opts):
    const=dict(direct=0.,kick=0.,plain=float(raw),backlight=0.,skylight=.042,
               contrast=1.088,relief=1.,under=0.,band=.5,blade=0.,warm=0.,
               key=(.71,.25),focus=(.5,.32),guard=(.52,.37),point=(.86,.225),age=0.,
               film=0.,glimmer=0.,eyetilt=0.,eyeSize=.062,shade=0.,clarity=0.,cue=0.,penumbra=0.,veil=0.)
    return studio.draw('lantern.frag','lit',dict(BG=bg,cel=actor),{**const,**opts},'f2')
