"""Small editorial projections. A reel per look or a single side by side from the same gate."""
from north import *
def rush(Rig,folder,variations,start,end,frames=(),width=928,refine=0.,cols=3,small=368,
         style=3,route='horizon',contact=False):
    folder=new(SCRATCH/folder if '/' not in folder else folder)
    r=Rig(size(width),refine,style,route)
    pairs=[]
    try:
        with ExitStack() as ctx:
            puts=[]
            if contact:
                put=ctx.enter_context(writer(folder/'projection.mp4',(width*len(variations),r.s.size[1])))
            else:
                for name,_ in variations:
                    puts.append(ctx.enter_context(writer(folder/(name+'.mp4'),r.s.size)))
            for f in range(start,end):
                row=[]
                for i,(name,setup) in enumerate(variations):
                    for k,v in setup.items():setattr(r,k,v)
                    img=r.scene(f)
                    if contact:row.append(img)
                    else:puts[i](img)
                    if f in frames:pairs.append((str(f)+'/'+str(i),img))
                if contact:put(np.hstack(row))
        if pairs:board(folder/'strip.jpg',pairs,small,cols)
        return folder
    finally:r.close()

if __name__=='__main__':
    rush(North,'v184/abyss',[(label,dict(case=k)) for label,k in [('clouds',2),('tower',5),('kingdom',7)]],
        224,294,[229,243,256,269,281,286,291],width=928)
    rush(North,'v184/wind',[(k,dict(cue=k)) for k in ('tide','leeward','east','north')],
        264,294,[271,277,280,284,287,289,293],width=608,cols=4,small=276)
