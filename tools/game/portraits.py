"""Build the selected portraits with Pillow. Run from the repository root."""
from pathlib import Path
import re
from PIL import Image, ImageOps, ImageFilter, ImageEnhance
src=Path('assets/cards/selected')
dst=Path('assets/cards/game')
dst.mkdir(exist_ok=True)
aliases=dict(strike='strike_regent',defend='defend_regent',decisionsdecisions='decisions_decisions',foregoneconclusion='foregone_conclusion',knowthyplace='know_thy_place',monarchsgaze='monarchs_gaze',royalgamble='royal_gamble',thesealedthrone='the_sealed_throne')
files=re.findall(r'\]\((\.\./[^)]+\.png)\)',(src/'README.md').read_text(encoding='utf8'))
assert len(files)==95
ids=[]
# Extra headroom in the 1000x760 detail texture, measured against the curved
# title ribbon in the inspect screen. Keep the same framing in the small atlas.
top=dict(bundle_of_joy=75,hammer_time=72,plot=38,foregone_conclusion=57,
         begone=45,child_of_the_stars=40,alignment=32,monologue=48,
         know_thy_place=39,kingly_kick=50,manifest_authority=32,
         spoils_of_battle=45,tutor=40,the_smith=46,tyranny=35,
         wrought_in_war=42,shining_strike=30,glow=34,royalties=32,
         largesse=36,royal_gamble=34,solar_strike=34,conqueror=28)
for file in files:
    p=src/file
    key=aliases.get(p.stem,p.stem)
    ids.append(key)
    im=Image.open(p).convert('RGB')
    if key in ('meteor_shower','the_sealed_throne'):
        # Ancient cards fill the entire vertical frame. Keep the scene above the text.
        big=ImageEnhance.Brightness(ImageOps.fit(im,(606,852)).filter(ImageFilter.GaussianBlur(28))).enhance(.46)
        art=ImageOps.fit(im,(606,460))
        mask=Image.new('L',art.size,255)
        for y in range(460):
            alpha=min(1,y/44,(459-y)/58)
            mask.paste(round(255*alpha),(0,y,606,y+1))
        big.paste(art,(0,75),mask)
        small=(303,426)
    else:
        big=ImageOps.fit(im,(1000,760))
        if key in top:
            # The outer 20 pixels are under the bevel. Extend the boundary
            # under the ribbon without cloning faces or adding a black bar.
            y=top[key]
            art=big.resize((960,730),Image.Resampling.LANCZOS)
            big.paste(art,(20,y))
            big.paste(art.crop((0,0,960,1)).resize((960,y)),(20,0))
            if y<30:
                big.paste(art.crop((0,729,960,730)).resize((960,30-y)),(20,y+730))
            for x,edge in ((0,20),(980,979)):
                big.paste(big.crop((edge,0,edge+1,760)).resize((20,760)),(x,0))
        small=(250,190)
    big.save(dst/(key+'.big.webp'),quality=94)
    big.resize(small,Image.Resampling.LANCZOS).save(dst/(key+'.small.webp'),quality=96)
assert len(set(ids))==95
assert {p.name for p in dst.glob('*.webp')}=={k+'.'+s+'.webp' for k in ids for s in ('big','small')}
