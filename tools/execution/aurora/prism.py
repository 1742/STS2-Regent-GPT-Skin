"""Crystal pass. Pigment and open spaces are part of the actor. No lighting here.
Field measurements are attached to unique drawings, not to screen pixels.
"""
from ink import *
# Time: star center, rib slope and radius; edges at field X 600, slopes;
# two diagonal cleaves on the upper edge, their foreshortening, width.
TRACK={
 32:((488,514,.318,42),(484.,.197,796.,1.33),(778.,952.,1.58,7.5)),
 34:((457,489,.296,39),(466.,.158,766.,1.26),(773.,926.,1.66,7.1)),
 36:((437,470,.264,36),(451.,.140,773.,1.27),(770.,923.,1.70,6.6)),
 38:((418,451,.239,32),(440.,.116,838.,1.42),(771.,917.,1.78,6.1)),
 46:((413,424,.212,36),(400.,.062,675.,.80),(805.,1016.,1.86,6.6)),
 48:((409,399,.179,38),(370.,.048,585.,.55),(866.,1090.,1.81,7.1)),
 51:((404,373,.137,40),(329.,0.,524.,.36),(833.,1080.,1.57,8.0)),
 54:((410,343,.087,46),(289.,-.033,465.,.236),(775.,1010.,1.38,8.4)),
 57:((364,298,-.164,30),(206.,-.218,318.,-.124),(750.,951.,.96,6.7)),
 59:((330,231,-.411,21),(82.,-.461,135.,-.411),(485.,692.,.91,3.3)),
}
def sheet_hd():
    rows=ink()
    for t in (81,82,83):
        rows[t].update(drawing='v273/zenith',under='curl')
    return rows

def facet_args(r):
    n=max(x for x in TRACK if x<=r['t'])
    jewel,edges,cleave=r.get('surface',TRACK[n])
    return dict(beat=float(n),camera=r['camera'],jewel=jewel,edges=edges,cleave=cleave)
def shine(s,art,r,style=1.):
    if not (32<=r['t']<=60):return art
    s.draw(str(HERE/'prism.frag'),'glass',dict(cel=s.update('plate',art)),dict(style=style,**facet_args(r)))
    return s.pixels('glass',4).copy()

def hand(s,lib,r,sharp=.88,style=1.):
    art=figure(s,lib,r,sharp)
    if r.get('under')=='curl':
        # The new hands are sharper. Keep C's small arc of hair between horns.
        base=actor(s,lib,r,sharp,True)
        q=[(458,65),(495,60),(517,71),(532,97),(518,137),(488,137),(477,105),(456,94)]
        alpha=matte(q,s.size,affine(r,s.size),.75)
        art=mix(art,base,alpha)
    return shine(s,art,r,style)
