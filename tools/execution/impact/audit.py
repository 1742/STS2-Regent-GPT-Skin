"""Recheck presentation times, the two sides of each proof and exposure.
Run from project root. Only visual differences, no physiological safety test.
"""
import argparse
import csv
import hashlib
import json
from fractions import Fraction
from pathlib import Path

import av
import cv2
import numpy as np

BASE = Path("assets/character/execution/eclipse/v015/astra.mp4")
STUDY = Path("assets/character/execution/impact")
FILM = STUDY / "v009"
REVIEW = FILM / "review"
TAKES = {"v015": BASE, "glint": FILM/"glint/astra.mp4", "gold": FILM/"gilt-soft/astra.mp4"}
FPS = 24


def frames(path, length, shape=(1920, 1080)):
    with av.open(str(path)) as f:
        assert len(f.streams) == 1 and len(f.streams.video) == 1, path
        s = f.streams.video[0]
        assert (s.width, s.height) == shape and s.average_rate == FPS, path
        assert s.frames == length and s.codec_context.name == "h264", path
        s.thread_type = "AUTO"
        total = 0
        for i, image in enumerate(f.decode(s)):
            assert image.pts * image.time_base == Fraction(i, FPS), (path, i, image.pts)
            yield image.to_ndarray(format="bgr24")
            total += 1
        assert total == length, (path, total)


def reduced(arr, w=320):
    return cv2.resize(arr, (w, w*9//16), interpolation=cv2.INTER_AREA)


def digest(data):
    return hashlib.sha256(data).digest()


def masters():
    records, samples, digests = [], {}, {}
    for name, path in TAKES.items():
        prev = None
        small = samples[name] = []
        checksums = digests[name] = []
        for i, im in enumerate(frames(path, 284)):
            small.append(reduced(im))
            checksums.append(digest(im))
            if 158 <= i <= 195:
                view = reduced(im, 640)
                gray = cv2.cvtColor(view, cv2.COLOR_BGR2GRAY)
                if prev is not None:
                    delta = cv2.absdiff(gray, prev[1])
                    records.append(dict(take=name, frame=i, gray=round(float(gray.mean()), 2),
                        pct_under_32=round(float((gray < 32).mean()*100), 2),
                        pct_over_230=round(float((gray > 230).mean()*100), 2),
                        avg_gray_delta=round(float(delta.mean()), 2),
                        pct_gray_delta_over_100=round(float((delta > 100).mean()*100), 2),
                        avg_bgr_delta=round(float(cv2.absdiff(view,prev[0]).mean()), 2)))
                prev = (view, gray)
        if name != "v015":
            changed = [i for i,(a,b) in enumerate(zip(digests["v015"],checksums)) if a != b]
            assert changed == list(range(159,195)), (name, changed)
        print(name, "284 timestamps", flush=True)
    return records, samples


def proof(samples, name, variant, lo, hi, repeat=1, pair=True):
    path = REVIEW/(name+".mp4") if pair else TAKES[variant].parent/"strike.mp4"
    size = (1920,620) if pair else (1920,1080)
    total = (hi-lo)*repeat
    error, labels, incorrect = [], [], []
    for k, im in enumerate(frames(path, total, size)):
        f = lo+k//repeat
        views = [("v015",im[80:,:960]),(variant,im[80:,960:])] if pair else [(variant,im)]
        for who, view in views:
            pic = reduced(view)
            expected = samples[who]
            distance = float(cv2.absdiff(pic, expected[f]).mean())
            error.append(distance)
            # Tiny differences in nearly stationary shots can be smaller
            # than a single compression step. Require a clear timing error.
            if 159 <= f <= 194:
                best = min((float(cv2.absdiff(pic, expected[j]).mean()), j) for j in (f-1,f,f+1))
                if best[0]+1.0 < distance:
                    incorrect.append((k, f, who, best[1]))
        if pair:
            # The gold bar under the header is a linear counter through
            # every original frame of its clip, including the held triplets.
            b, _, r = cv2.split(im[77:79])
            width = int(np.sum(((r.astype(float)-b) > 39).mean(axis=0) > .49))
            labels.append(abs(width-1920*(f-lo+1)/(hi-lo)))
    info = dict(path=str(path).replace("\\","/"), frames=total, master_frames=[lo,hi-1],
                repeats=repeat, fps=FPS, resolution=size, max_mean_abs_bgr=round(max(error),3),
                wrong_neighbor=incorrect, max_bar_error_px=round(max(labels,default=0),2))
    print(name, info, flush=True)
    assert max(error) < 9 and not incorrect and max(labels, default=0) < 5, name
    return info


def check_weight():
    """The close section is an exact 960x540 crop of each 1080p image."""
    shots = {}
    for version in ("v009", "v010"):
        media = STUDY / version / "glint/astra.mp4"
        shots[version] = {}
        for n, pix in enumerate(frames(media, 284)):
            if 153 <= n <= 170:
                shots[version][n] = (reduced(pix), reduced(pix[261:801,543:1503]))
    worst = 0
    for i, im in enumerate(frames(REVIEW / "weight.mp4", 84, (1920, 620))):
        zoom = int(i >= 24)
        n = min(170, 153+i if not zoom else 159+(i-24)//4)
        for j, v in enumerate(("v009","v010")):
            got = reduced(im[80:,960*j:960*(j+1)])
            error = float(cv2.absdiff(shots[v][n][zoom], got).mean())
            worst = max(worst, error)
            assert error < 7, (i, v, n, error)
    print("weight.mp4: 84 frames / both scales matched, worst mean difference", round(worst,3))


def inventory():
    count = 0
    for record in sorted(STUDY.glob("v*/*/splice.json")):
        if record.parent.parent.name > FILM.name:
            continue
        info = json.loads(record.read_text(encoding="utf-8"))
        assert info["equalDecodedFrames"] == 248
        assert info["equalNewFrames"] + 248 == info["total"]
        assert info["copied"] == [[0,158],[195,283]]
        for item,key in (("astra","master"),("plates","replacement")):
            assert digest((record.parent/(item+".mp4")).read_bytes()).hex() == info[key], record
        assert (record.parent/"strike.mp4").stat().st_size
        count += 1
    return count


def check(out):
    takes = inventory()
    if FILM.name == 'v010':
        check_weight()
    data, samples = masters()
    proofs = []
    for variant, stem in (("glint","sync"),("gold","sync-soft")):
        proofs.append(proof(samples,variant+"-excerpt",variant,146,214,pair=False))
        proofs.append(proof(samples,stem,variant,146,214))
        proofs.append(proof(samples,stem+"-slow",variant,146,214,3))
    proofs.append(proof(samples,"full-sync","glint",0,284))
    report = dict(source=BASE.as_posix(), source_sha256=digest(BASE.read_bytes()).hex(),
                  takes_with_matching_hashes=takes, identical_frames=[[0,158],[195,283]],
                  replaced=[159,194], proofs=proofs, peaks={})
    for take in TAKES:
        rows = [r for r in data if r["take"] == take]
        report["peaks"][take] = {k:max(r[k] for r in rows)
            for k in ("avg_bgr_delta","avg_gray_delta","pct_gray_delta_over_100")}
    print(report["peaks"])
    assert report["peaks"]["gold"]["avg_gray_delta"] < report["peaks"]["glint"]["avg_gray_delta"]
    out.mkdir(exist_ok=True, parents=True)
    with (out/"exposure.csv").open("x", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=data[0])
        w.writeheader()
        w.writerows(data)
    with (out/"audit.json").open("x", encoding="utf8") as f:
        f.write(json.dumps(report, indent=2)+"\n")


def verify_jumps():
    """The player jumps backwards from the coda across both splice points."""
    pairs = [(path, 0) for path in TAKES.values()]
    pairs += [(TAKES[key].parent/"strike.mp4", 146) for key in ("glint", "gold")]
    pairs += [(REVIEW/(name+".mp4"), 146) for name in ("sync", "sync-soft")]
    for path, start in pairs:
        cue = [197, 176, 191, 195, 159, 185, 158, 194, 180, 168, 198, 146, 213]
        refs = {}
        with av.open(str(path)) as f:
            stream = f.streams.video[0]
            for frame in f.decode(stream):
                number = int(frame.pts * frame.time_base * FPS) + start
                if number in cue:
                    refs[number] = digest(frame.to_ndarray(format="yuv420p"))
        with av.open(str(path)) as f:
            stream = f.streams.video[0]
            for n in cue:
                at = n - start
                f.seek(int(at / FPS / stream.time_base), stream=stream, backward=True)
                pic = next(im for im in f.decode(stream) if im.pts * im.time_base * FPS >= at)
                assert pic.pts * pic.time_base * FPS == at
                assert digest(pic.to_ndarray(format="yuv420p")) == refs[n], (path,n)
        print(path, len(cue), "reverse and forward seeks matched sequential decode", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("out", nargs="?", type=Path)
    p.add_argument("--v010", action="store_true")
    p.add_argument("--seek", action="store_true", help="check random access only, write no files")
    args = p.parse_args()
    if args.v010:
        FILM = STUDY / 'v010'
        REVIEW = FILM / 'review'
        TAKES = {'v015': BASE, 'glint': FILM/'glint/astra.mp4', 'gold': FILM/'gilt-soft/astra.mp4'}
    if args.seek:
        verify_jumps()
    else:
        check(args.out or REVIEW)
