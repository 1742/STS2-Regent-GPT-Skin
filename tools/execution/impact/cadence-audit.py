"""Verify variable-length cuts, their primers and the viewer media.
From repository root, Python with NumPy, PyAV and OpenCV. Read only
project sources. The 30 Hz study films are not required for this test.
"""
import argparse
import csv
from pathlib import Path
import json

import av
import cv2
import numpy as np

from audit import BASE, STUDY, frames, digest, reduced

REPORT = STUDY / "v012" / "review"
CONFIG = {
    "O": ("v010", "glint", (4, 8, 3)),
    "A": ("v011", "snap", (6, 8, 3)),
    "B": ("v011", "tension", (9, 9, 4)),
    "C": ("v011", "portrait", (7, 12, 6)),
    "D": ("v012", "return", (7, 10, 5)),
}
ORIGINAL = {
    "actor": "3d8700043e26849ec52d2f1939f3871da2a9f0df332a5a7e820638f98f9f1755",
    "O": "c7c434b4eeb385a03b0836ad21c98ab9eefe7f341521522a69e58b486a502435",
    "O-soft": "6e92c61aecac03b90557693f268b24c61d1000db3933a29bd621dafd5116a71d",
}
YY, XX = np.mgrid[:360, :640]
R = np.hypot(XX-341, YY-177)


def spec(key):
    version, name, trio = CONFIG[key[0]]
    if key.endswith("-soft"):
        name = ("gilt" if key[0] == "O" else name)+"-soft"
    return STUDY/version/name, trio


def sha(path):
    return digest(path.read_bytes()).hex()


def ts_check(path, offsets):
    """Independent forward and reverse seeks, compared to a linear decode."""
    actual = {}
    with av.open(str(path)) as f:
        s = f.streams.video[0]
        for frame in f.decode(s):
            at = frame.pts*frame.time_base*24
            if at in offsets:
                actual[at] = digest(frame.to_ndarray(format="yuv420p"))
    with av.open(str(path)) as f:
        s = f.streams.video[0]
        for k in offsets:
            f.seek(int(k/s.time_base/24), stream=s, backward=True)
            hit = next(im for im in f.decode(s) if im.pts*im.time_base*24 >= k)
            assert hit.pts*hit.time_base*24 == k
            assert digest(hit.to_ndarray(format="yuv420p")) == actual[k], (path, k)
    return len(offsets)


def exposure(key, f, im, prev):
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    delta = cv2.absdiff(gray, cv2.cvtColor(prev, cv2.COLOR_BGR2GRAY))
    diff = cv2.absdiff(im, prev).mean(axis=2)
    def avg(x):
        return round(float(x.mean()), 2)
    return dict(take=key, frame=f, gray=avg(gray), gray_delta=avg(delta),
                paper_pct=avg(100*(gray > 230)), dark_pct=avg(100*(gray < 32)),
                bgr_delta=avg(diff), core_bgr_delta=avg(diff[R <= 75]),
                edge_bgr_delta=avg(diff[R > 170]))


def validate_take(key, actor, data, samples):
    folder, trio = spec(key)
    extra = sum(trio)-15
    count, white = 284+extra, 195+extra
    film = folder/"astra.mp4"
    info = json.loads((folder/"splice.json").read_text(encoding="utf-8"))
    assert sha(film) == info["master"]
    if key in ORIGINAL:
        assert info["master"] == ORIGINAL[key]
    assert sha(folder/"plates.mp4") == info["replacement"]
    assert info["total"] == count and info["equalNewFrames"] == white-159
    assert info["sourceSHA"] == ORIGINAL["actor"]
    assert info["copied"] == [[0,158], [195,283]]
    assert info.get("outroStart", 195) == white
    with (folder/"exposure.csv").open(encoding="utf-8") as fd:
        sheet = list(csv.DictReader(fd))
    assert [int(row["frame"]) for row in sheet] == list(range(159, white))
    first = lambda s: next(int(r["frame"]) for r in sheet if r["beat"] == s)
    assert first("lift") == 176+trio[0] and first("gaze") == white-4-trio[2]
    if key[0] != "O":
        assert first("negative") == white-4 and first("positive") == white-2
    identical_png = {}
    if "-" not in key:
        for row in sheet:
            old = row.get("v010_drawing")
            name = row["frame"]
            if old:
                assert sha(folder/"stills"/(name+".png")) == sha(spec("O")[0]/"stills"/(old+".png"))
                identical_png[name] = int(old)
        if key != "O":
            assert all(identical_png[str(i)] == i for i in range(159,178))
            assert identical_png[str(first("gaze"))] == 188
            assert [identical_png[str(i)] for i in range(white-4,white)] == [191,192,193,194]
    prev = None
    stamps = []
    small = samples[key] = []
    for n, im in enumerate(frames(film, count)):
        small.append(reduced(im))
        stamps.append(digest(im))
        if 158 <= n <= white:
            bgr = reduced(im,640)
            if prev is not None:
                data.append(exposure(key, n, bgr, prev))
            prev = bgr
    assert stamps[:159] == actor[:159] and stamps[white:] == actor[195:]
    drawn = stamps[159:white]
    assert len(set(drawn)) == len(drawn), ("duplicate frames in impact", key)
    assert drawn == [digest(x) for x in frames(folder/"plates.mp4", white-159)]
    cues = [white+2,176,white-4,white,159,first("gaze"),158,white-1,first("lift"),168,white+3,146,213+extra]
    seeks = ts_check(film,cues)+ts_check(folder/"strike.mp4",[n-146 for n in cues])
    print(key, count, "verified, original drawings",len(identical_png),flush=True)
    return dict(film=film.as_posix(),sha256=info["master"],frames=count,
                trio=trio,lift=first("lift"),eye=first("gaze"),reverse=white-4,
                white=white,actor_returns=white+3,unchanged_actor_frames=248,
                unique_impact_frames=len(set(drawn)),identical_raw_png=identical_png,
                seeks=seeks,peak_gray_delta=max(r["gray_delta"] for r in data if r["take"]==key and r["frame"]>=171))


def compare(path, keys, samples, repeat=1, full=False):
    """Compare each encoded picture to the right source at the given timestamp.
    Labeled strips have a gold progress rule for each of the four positions.
    """
    start = 0 if full else 146
    length = max(len(samples[k]) for k in keys)-(0 if full else 70)-start
    size = (1920, {1:1080, 2:612, 4:1224}[len(keys)])
    errors, markers = [],[]
    for n,im in enumerate(frames(path, length*repeat, size)):
        f = start+n//repeat
        for j,key in enumerate(keys):
            if len(keys)>1:
                y, x = j//2*612+72, j%2*960
                crop = im[y:y+540, x:x+960]
                rule = im[y-3:y-1,x:x+960]
                on = ((rule[:,:,2].astype(float)-rule[:,:,0]) > 39).mean(axis=0) > .49
                markers.append(abs(float(on.sum())-960*(f-start+1)/length))
            else:
                crop = im
            got = reduced(crop)
            refs = samples[key]
            if f>=len(refs):
                assert full and crop.std() < 12 and crop.mean() < 35
                continue
            distance = float(cv2.absdiff(got,refs[f]).mean())
            errors.append(distance)
            if 159 <= f < len(refs)-89:
                neighbor = min(float(cv2.absdiff(got,refs[k]).mean()) for k in (f-1,f+1))
                assert neighbor+1 >= distance, (path, n, key, f, neighbor, distance)
    assert max(errors) < 9 and max(markers,default=0) < 5, (path,max(errors),max(markers,default=0))
    seeks = 0
    if repeat == 1 and len(keys)>1:
        seeks = ts_check(path,[n-start for n in [197,176,191,195,159,185,158,194,180,168,198,146,213]])
    print(path.name, length*repeat, "verified", flush=True)
    return dict(file=path.as_posix(),keys=keys,frames=length*repeat,repeat=repeat,
                range=[start,start+length-1],size=size,seeks=seeks,
                max_bgr_error=round(max(errors),3),max_rule_error=round(max(markers,default=0),2))


def run(out):
    assert sha(BASE)==ORIGINAL["actor"]
    actor = [digest(im) for im in frames(BASE,284)]
    data,samples,takes,proofs=[],{},{},[]
    for suffix in ("","-soft"):
        for code in CONFIG:
            key = code+suffix
            takes[key] = validate_take(key,actor,data,samples)
            proofs.append(compare(spec(key)[0]/"strike.mp4",[key],samples))
    for key in CONFIG:
        assert takes[key+"-soft"]["peak_gray_delta"] < takes[key]["peak_gray_delta"]
    for s in ("","-soft"):
        for name,ver,group in (("cuts","v011","OABC"),("sync","v012","OD")):
            for suffix,factor in (("",1),("-slow",3)):
                path = STUDY/ver/"review"/(name+s+suffix+".mp4")
                proofs.append(compare(path,[k+s for k in group],samples,factor))
        proofs.append(compare(REPORT/("strike"+s+"-slow.mp4"),["D"+s],samples,3))
    proofs.append(compare(REPORT/"full-sync.mp4",["O","D"],samples,full=True))
    proofs.append(compare(REPORT/"inks.mp4",["D","D-soft"],samples))
    report = dict(actor=BASE.as_posix(),sha256=ORIGINAL["actor"],fps=24,size=[1920,1080],
                  actor_source_ranges=[[0,158],[195,283]],takes=takes,proofs=proofs,
                  total_seeks=sum(row["seeks"] for row in list(takes.values())+proofs))
    out.mkdir(parents=True,exist_ok=True)
    with (out/"exposure.csv").open("x",encoding="utf-8",newline="") as fd:
        writer=csv.DictWriter(fd,fieldnames=data[0]);writer.writeheader();writer.writerows(data)
    with (out/"audit.json").open("x",encoding="utf-8") as fd:
        fd.write(json.dumps(report,indent=2)+"\n")
    print("Completed",report["total_seeks"],"seeks")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("out", type=Path, nargs="?",default=REPORT)
    run(p.parse_args().out)
