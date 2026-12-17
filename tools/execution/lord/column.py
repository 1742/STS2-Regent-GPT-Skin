"""Lord v333: reprint the two white-column GOPs from the v332 layers."""
import os
from pathlib import Path
import shutil
import subprocess
import sys

from workspace import ROOT, stage

BASE = ROOT / 'assets/execution/lord/v332/final/film.mp4'


def render(project):
    os.chdir(project)
    shaders = Path('tools/execution/rift/shaders')
    # Change only the private shader copies. Keep v332 reproducible.
    def replace(name, start, end, body):
        path = shaders / (name + '.frag')
        code = path.read_text('utf8')
        i = code.index(start)
        j = code.index(end, i)
        path.write_text(code[:i] + body + code[j:], 'utf8')

    # Keep intake/touch for the light, sample sky and aperture at the same UV.
    replace('flare', 'vec2 bent=st;', 'float skyY',
            'Gap rim=sheets(st);\n    vec3 image=texture(background,st).rgb;\n    ')
    # Keep the camera kick and exposure wave, drop radial displacement and smear.
    replace('lash', 'st+=.012*force*d;', 'float l=lum(c);',
            'st=.5+st/ASP;\n    vec3 c=texture(plate,st).rgb;\n    ')
    # Reflected waves belong below the waterline.
    replace('price', 'vec2 q=p+', 'vec3 c=texture(lake,q)',
            'vec2 q=p+S(0.,.025,h)*(age*broken+.13*age*near)*distort*(.431+.57*near);\n    ')

    os.environ['CORONA_OUT'] = 'assets/character/execution/dawn/v333'
    sys.path[:0] = [str(project / 'tools/execution' / m) for m in ('corona', 'imprint')]
    import crescendo
    import skycut
    from fixedsky import Local
    tx = crescendo.tx
    film = tx.film
    tx.base = BASE
    # The wide shot runs three frames ahead of the final edit.
    for first, stop, rig, target in (
        (255, 278, crescendo.Zenith, tx.O / 'column.mp4'),
        (278, 291, Local, film),
    ):
        g = rig(1920)
        try:
            patch = tx.O / f'patch-{first}.mp4'
            with tx.writer(patch, g.s.size, crf=12) as put:
                for n in range(first, stop):
                    put(g.frameAt(n + 3))
        finally:
            g.close()
        skycut.first, skycut.stop = first, stop
        skycut.old, skycut.patch, skycut.film = tx.base, patch, target
        skycut.join()
        tx.base = target
    tx.base = BASE
    tx.first, tx.stop = 255, 291
    tx.proofs()
    tx.check()
    return film.resolve()


def export(work, film):
    game = stage(work / 'game', cut=False)
    shutil.copyfile(film, game / 'assets/character/execution/dawn/v332/final/film.mp4')
    subprocess.run([sys.executable, '-B', 'tools/game/lord.py'], cwd=game, check=True)


if __name__ == '__main__':
    work = ROOT / 'build' / (sys.argv[1] if len(sys.argv) > 1 else 'lord-v333')
    if work.resolve().parent != ROOT / 'build':
        raise ValueError('Use a new directory name under build/')
    film = render(stage(work / 'project'))
    export(work, film)
