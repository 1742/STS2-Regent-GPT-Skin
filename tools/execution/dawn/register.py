"""Generate the final monochrome key directly from the first exposure of the colour shoot."""
from cinema import Studio,SRC,still,read
from coda import Colophon
from pathlib import Path
from argparse import ArgumentParser

if __name__=='__main__':
    p=ArgumentParser()
    p.add_argument('dest',type=Path)
    a=p.parse_args()
    if a.dest.exists():raise FileExistsError(a.dest)
    # The lens is baked into this guide. End the corresponding animated print at native scale.
    projection=Colophon(Studio(1920,1080),1,'daylight',.865,3)
    still(a.dest,projection.frame(-projection.turn))
    projection.cels.close()
