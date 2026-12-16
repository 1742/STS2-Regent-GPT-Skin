"""Export the chosen original of each card with the production crop and WebP settings."""
from PIL import Image, ImageOps, ImageFilter, ImageEnhance
from catalog import ROOT, cards

dst = ROOT / 'assets/cards/game'
dst.mkdir(parents=True, exist_ok=True)
for card in cards:
    key = card['id']
    with Image.open(ROOT / card['source']) as original:
        im = original.convert('RGB')
    if card.get('ancient'):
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
        if 'inset' in card:
            # The outer 20 pixels are under the bevel. Extend the boundary
            # under the ribbon without cloning faces or adding a black bar.
            y=card['inset']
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
expected = {card["id"] + "." + size + ".webp" for card in cards for size in ("big", "small")}
if {p.name for p in dst.glob("*.webp")} != expected:
    raise ValueError("Export contains unexpected WebP files")
print(f"{len(cards)} cards, {len(expected)} WebP files")
