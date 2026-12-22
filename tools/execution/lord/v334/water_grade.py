"""Build the timeline of FFmpeg colour LUTs for the G take only.
Frame indices refer to the full, forward shot before the short edit.
"""
from pathlib import Path
import numpy as np


def smooth(t):
    a = np.clip(t, 0., 1.)
    return a * a * (3 - 2 * a)


# Each row indicates an RGB adjustment for a colour in the costume / hair.
# Higher keys denote the brighter areas of the ivory overskirt.
KEYS = [0, 72, 110, 143, 170, 193, 211, 232, 255]
BASE = [[0,0,0], [2,3,30], [1,0,28], [0,-4,26], [-3,-6,23],
        [-7,-10,19], [-17,-18,12], [-35,-35,11], [-36,-36,10]]
END = {
    35: [[0,0,0], [5,2,24], [3,0,23], [-1,-3,22], [-2,-5,19],
         [-4,-9,14], [-14,-16,6], [-30,-31,8], [-32,-32,8]],
    36: [[0,0,0], [4,1,20], [2,-2,18], [0,-3,16], [0,-4,14],
         [-2,-6,9], [-11,-13,4], [-22,-23,5], [-24,-24,5]],
    37: [[0,0,0], [4,0,5], [3,-1,4], [2,-1,4], [1,-2,2],
         [0,-3,2], [-1,-3,2], [-1,-3,2], [-1,-3,2]]
}
# Compensate for the two-frame dip immediately before the v333 hold.
SKY = {9: (0,0,0), 22: (1,-1,-2), 29: (1,-2,-5), 32: (2,-2,-4),
       33: (3,-2,-3), 34: (3,-2,-2), 35: (5,-1,10),
       36: (6,1,14), 37: (4,1,2)}


def make_grade(directory):
    # .cube uses R as its fastest axis. Avoid painting the golden shards blue.
    n = 29
    lattice = np.linspace(0, 255, n)
    b,g,r = np.meshgrid(lattice, lattice, lattice, indexing='ij')
    rgb = np.stack([r,g,b], axis=-1)
    level = .34*r + .48*g + .18*b
    actor = smooth((r-.49*b+11)/38)
    gold = smooth((g-b-14)/36) * smooth((r-b-28)/55)
    actor_weight = (actor * (1-gold))[...,None]
    sky_weight = ((1-actor) * (1-smooth((b-142)/83)))[...,None]
    filters = ['format=gbrp']
    for f in range(10,38):
        table = np.array(END.get(f,BASE))
        shift = np.stack([np.interp(level,KEYS,c) for c in table.T],axis=-1)
        if f not in END:
            shift *= smooth((f-9)/27)
        background = [np.interp(f, list(SKY), c) for c in np.array(list(SKY.values())).T]
        value = np.clip((rgb + actor_weight*shift + sky_weight*background)/255,0,1)
        path = Path(directory)/f'g{f:02d}.cube'
        np.savetxt(path,value.reshape(-1,3),header=f'LUT_3D_SIZE {n}',comments='',fmt='%.6f')
        # F000 is replaced by the actual still. The reversed move starts on F001.
        filters.append(f"lut3d=file={path.parent.name}/{path.name}:enable='eq(n,{f-1})'")
    filters.append('format=rgb24')
    return ','.join(filters)+','
