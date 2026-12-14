"""Decode D, the six controlled lengths, E/F/G and the F drawing control.
Run from the repository root. Needs PyAV, OpenCV and NumPy. This measures
editing and signal changes, not physiological safety or subjective acuity.
"""
import argparse
import csv
import json
from pathlib import Path
from runpy import run_path

import cv2
import numpy as np

from audit import BASE, STUDY, digest, frames, reduced

prior = run_path(str(Path(__file__).with_name("cadence-audit.py")))
sha, seek, change = (prior[k] for k in ("sha", "ts_check", "exposure"))
review = STUDY/"v014"/"review"
edits = {"D": ("v012/return", [5, 2, 2]), "E": ("v014/short", [5, 4, 3]),
         "F": ("v014/total", [6, 6, 3]), "G": ("v014/long", [7, 7, 4]),
         "P": ("v014/plain", [6, 6, 3]), "L": ("v014/late", [6, 6, 3]),
         **{str(i): ("v013/b"+str(i), [5, i, 2]) for i in range(3, 9)}}
locks = {"D": "cb2b1b879302f2d4c9fe6ba8de7a787d4b731eea7cdd88e894fa2ad1ab778c54",
         "D-soft": "b5d6b606de361affdf91c98c4cbc4de5fde1681e63a21f8cf8c04254d9554515"}


def decode(key, base, actor, detail, samples, strips):
    code, suffix = key[0], key[1:]
    sub, trio = edits[code]
    folder = STUDY/(sub+suffix)
    neg, pos, out = 193+trio[0], 193+sum(trio[:2]), 193+sum(trio)
    film, plates, strike = (folder/(s+".mp4") for s in ("astra", "plates", "strike"))
    rec = json.loads((folder/"splice.json").read_text(encoding="utf8"))
    total = out+89
    assert sha(film) == rec["master"] and sha(plates) == rec["replacement"]
    assert rec["total"] == total and rec["outroStart"] == out
    assert rec["sourceSHA"] == prior["ORIGINAL"]["actor"]
    assert rec["equalNewFrames"] == out-159 and rec["equalDecodedFrames"] == 248
    reg = {193: 193}
    if code != "D":
        assert rec["baseSHA"] == locks["D"+suffix] and rec["trio"] == trio
        assert rec["equalDFrames"] == 282 and (rec["reversalStart"], rec["returnStart"]) == (neg, pos)
        with (folder/"exposure.csv").open(encoding="utf8") as fd:
            rows = list(csv.DictReader(fd))
        assert [int(r["frame"]) for r in rows] == list(range(193, out))
        assert [r["beat"] for r in rows] == ["gaze"]*trio[0]+["black"]*trio[1]+["back"]*trio[2]
        assert len(set(r["layer_keys"] for r in rows)) == len(rows)
        if code.isdigit():
            reg.update({i:i for i in range(194, 199)})
            reg.update({pos-1:199, pos:200, pos+1:201})
        if not suffix:
            art = folder/"stills"
            assert len(list(art.glob("*.png"))) == out-193
            assert len(set(sha(f) for f in art.glob("*.png"))) == out-193
            for a,b in reg.items():
                assert sha(art/f"{a}.png") == sha(STUDY/"v012/return/stills"/f"{b}.png"), (key,a,b)
    else:
        assert sha(film) == locks[key]
    pictures, previous = [], None
    catalog = samples[key] = {}
    for f,im in enumerate(frames(film, total)):
        pictures.append(digest(im))
        if 145 <= f <= 234:
            catalog[f] = reduced(im)
        if 191 <= f <= out:
            view = reduced(im, 640)
            if previous is not None:
                row = change(key, f, view, previous)
                row["stage"] = ("rays" if f < 193 else "eye" if f < neg else
                                ("gold" if suffix else "negative") if f < pos else
                                "return" if f < out else "white")
                detail.append(row)
            previous = view
    if code == "D":
        base[suffix] = pictures
    ref = base[suffix]
    assert pictures[:193] == ref[:193] and pictures[out:] == ref[202:], key
    assert pictures[:159] == actor[:159] and pictures[out:] == actor[195:], key
    assert len(set(pictures[159:out])) == out-159, ("Duplicate frame", key)
    assert pictures[159:out] == [digest(im) for im in frames(plates, out-159)], key
    short = strips[key] = []
    errors = []
    for k,im in enumerate(frames(strike, out+19-146)):
        short.append(digest(im))
        errors.append(delta(reduced(im), catalog, 146+k))
    assert max(errors) < 5, (key, max(errors))
    cues = [pos, out-1, 193, 192, out, 146, neg+1, neg, 183, 159, out+3, out+18, 198]
    seeks = seek(film,cues)+seek(strike,[n-146 for n in cues])
    at = [r for r in detail if r["take"] == key]
    high = max(r["gray_delta"] for r in at if neg <= r["frame"] <= out)
    print(key, total, "verified, eye", *trio, "flash delta", high, flush=True)
    return dict(path=film.as_posix(), hash=rec["master"], frames=total, trio=trio,
                first_negative_or_gold=neg, first_return=pos, white=out, figure=out+3,
                first_poster=out+35, equal_to_D_outside_eye=282, equal_actor=248,
                distinct_impact=out-159, matching_D_keys=reg if not suffix else {},
                flip_to_white_peak_gray_delta=high, max_strike_delta=round(max(errors),3),seeks=seeks)


def delta(crop, dataset, i):
    # Distance to its intended frame must beat either neighbour, allowing
    # for two encodes, chroma conversion, and the nearly flat white frames.
    d = float(cv2.absdiff(crop, dataset[i]).mean())
    for k in (i-1,i+1):
        if k in dataset:
            assert d <= float(cv2.absdiff(crop,dataset[k]).mean())+1, (i,k,d)
    return d


def checkproof(samples, name, keys, count=81, factor=1, onset=False):
    file = review/(name+".mp4")
    pair = len(keys) == 2
    size = (1920, 612 if pair else 1080)
    metrics = []
    for n,im in enumerate(frames(file, count*factor, size)):
        for j,key in enumerate(keys):
            f = ([180+n//2,163+n][j] if onset else 146+n//factor)
            box = im[72:,j*960:(j+1)*960] if pair else im
            metrics.append(delta(reduced(box),samples[key],f))
    assert max(metrics) < 9, (file, max(metrics))
    pts = [35,36,38,39,40,41,42,44,71] if onset else [f*factor for f in (53,0,46,57,54,62,61,47,59,80)]
    return dict(file=file.as_posix(),keys=keys,length=count*factor,repeat=factor,align_flip=onset,
                max_delta=round(max(metrics),3),seeks=seek(file,pts))


def chapter(strips, suffix, ver, codes):
    file = STUDY/ver/"review"/("reel"+suffix+".mp4")
    length = sum(26+len(strips[c+suffix]) for c in codes)
    walk = iter(frames(file,length))
    starts, at = [],0
    for c in codes:
        for _ in range(26):
            next(walk)
        starts.append(at+26)
        strip = strips[c+suffix]
        for k,expected in enumerate(strip):
            assert digest(next(walk)) == expected,(c,k)
        at += 26+len(strip)
    assert next(walk,None) is None and length == at
    return dict(file=file.as_posix(),length=length,starts=starts,keys=codes,exact_shots=True,
                seeks=seek(file,starts[::-1]))


def run(dest):
    assert sha(BASE)==prior["ORIGINAL"]["actor"]
    actor = [digest(im) for im in frames(BASE,284)]
    takes, data, samples, strips, ref, proofs = {},[],{},{},{},[]
    for suffix in ("","-soft"):
        for code in edits:
            if code in ("P","L") and suffix:
                continue
            key = code+suffix
            takes[key] = decode(key, ref, actor, data, samples, strips)
        for ver,group in (("v013","D345678"), ("v014","DEFG")):
            proofs.append(chapter(strips,suffix,ver,group))
    # L and F occupy the exact same 15 cells. Only the six negative
    # cells change between them. L borrows these six raw drawings from B6.
    for f in range(193,208):
        src = sha(STUDY/"v014/late/stills"/f"{f}.png")
        target = sha(STUDY/"v014/total/stills"/f"{f}.png")
        if 199 <= f <= 204:
            assert src == sha(STUDY/"v013/b6/stills"/f"{f-1}.png") and src != target
        else:
            assert src == target
    for code in "D345678EFG":
        k = "flip_to_white_peak_gray_delta"
        assert takes[code+"-soft"][k] < takes[code][k]
    for suffix in ("","-soft"):
        for name,factor in (("",1),("-half",2)):
            proofs.append(checkproof(samples,"sync"+suffix+name,["D"+suffix,"F"+suffix],factor=factor))
        proofs.append(checkproof(samples,"strike"+suffix+"-half",["F"+suffix],factor=2))
    proofs.append(checkproof(samples,"half-vs-real",["D","F"],count=72,onset=True))
    proofs.append(checkproof(samples,"retouch",["P","F"]))
    proofs.append(checkproof(samples,"retouch-third",["P","F"],factor=3))
    proofs.append(checkproof(samples,"inks",["F","F-soft"]))
    proofs.append(checkproof(samples,"six",["L","F"]))
    proofs.append(checkproof(samples,"six-half",["L","F"],factor=2))
    report = dict(locks=locks, actor=BASE.as_posix(),fps=24, size=[1920,1080],
                  unchanged_from_D=[[0,192],[202,290]], takes=takes,proofs=proofs,
                  total_seeks=sum(x["seeks"] for x in list(takes.values())+proofs))
    dest.mkdir(parents=True,exist_ok=True)
    with (dest/"measurements.csv").open("x",encoding="utf-8",newline="") as fd:
        writer=csv.DictWriter(fd,fieldnames=data[0]);writer.writeheader();writer.writerows(data)
    with (dest/"audit.json").open("x",encoding="utf-8") as fd:
        fd.write(json.dumps(report,indent=2)+"\n")
    print("Verified",len(takes),"cuts including D,",len(proofs),"proofs,",report["total_seeks"],"seeks")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out",type=Path,nargs="?",default=review)
    run(parser.parse_args().out)
