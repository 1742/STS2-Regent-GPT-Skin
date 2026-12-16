"""Crop the 95 inspect captures made with GPT_REGENT_ART=1."""
import argparse
from pathlib import Path
import shutil

from PIL import Image
from catalog import ROOT, cards

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("run", type=Path, help="Folder with inspect captures and hand.png")
run = parser.parse_args().run
out = ROOT / 'design/cards/frames'
shots = {p.stem.lower().replace('_', '').removesuffix('regent'): p for p in run.glob('*.png')}
selected = {c['frame']: shots[Path(c['frame']).stem] for c in cards}
for p in [*selected.values(), run / 'hand.png']:
    with Image.open(p) as im:
        if im.size != (1280, 720):
            raise ValueError(f"Unexpected size for {p}: {im.size}")

out.mkdir(parents=True, exist_ok=True)
for name, p in selected.items():
    with Image.open(p) as im:
        im.convert('RGB').crop((390, 48, 870, 654)).save(out / name, quality=96)
shutil.copyfile(run / 'hand.png', out / 'hand.png')
print("Framed examples exported", len(selected))
