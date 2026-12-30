"""Compare the scripted 19-plot chain. Run separately for captures and timing runs."""
import csv
import math
from pathlib import Path
from statistics import mean
import sys


def load(folder):
    assert "[test] void passed" in (folder/"game.log").read_text("utf8", errors="replace")
    with (folder/"ink.csv").open() as stream:
        rows = list(csv.DictReader(stream))
    ticks = list(map(int, (folder/"cadence.csv").read_text().splitlines()))
    assert len(ticks) == len(rows)
    for i, row in enumerate(rows):
        assert int(row["frame"]) == i
        row["ms"] = int(row["us"])/1000
        row["wall"] = (ticks[i]-ticks[i-1])/1000
    # End before the extra generated blade and duplicate form check.
    start = next(i for i, r in enumerate(rows) if " Circle0:" in r["clips"])
    disk = next(i for i, r in enumerate(rows) if " Disk:" in r["clips"])
    end = next(i for i, r in enumerate(rows) if i > disk and " Circle1:" in r["clips"])
    return rows[start:end]


def stats(data, column):
    values = sorted(float(r[column]) for r in data)
    return [round(x, 4) for x in (mean(values), values[math.ceil(.95*len(values))-1],
                                 values[math.ceil(.99*len(values))-1], max(values))]


def groups(rows):
    yield "all", rows
    for name in ("Circle", "Chord", "Hull", "Vortex", "Singularity", "Ellipse", "Newton",
                 "Voronoi", "Chladni", "Lorenz", "Mobius", "Inverse", "Bezier",
                 "Envelope", "Potential", "Norm", "Basis", "Symmetry", "Disk"):
        # Include shared costs and overlapping layers. Groups may overlap.
        yield name, [r for r in rows if " "+name in r["clips"]]


def compare(a, b):
    x, y = load(a), load(b)
    assert [r["clips"] for r in x] == [r["clips"] for r in y], "different plate schedules"
    capture = (a/"f00000.jpg").exists()
    assert capture == (b/"f00000.jpg").exists()
    realtime_baseline = any(int(r["triangles"]) for r in x)
    assert all(any(int(r["triangles"]) for r in group) for _, group in groups(y))
    if capture:
        print("Identical schedules", len(x), "frames, starts", x[0]["frame"], y[0]["frame"])
        return
    writer = csv.writer(sys.stdout, lineterminator="\n")
    fields = ("ms", "gpu", "cpu", "wall")
    writer.writerow(["mode", "effect", "n", "managed_MiB", "draws"]+
                    [key+"_"+suffix for key in fields for suffix in ("avg", "p95", "p99", "max")])
    for mode, rows in (("prior_live" if realtime_baseline else "0.2.90", x), ("live", y)):
        print(mode, "first stroke ms", rows[0]["ms"], file=sys.stderr)
        for name, part in groups(rows):
            writer.writerow([mode, name, len(part), round(sum(int(r["alloc"]) for r in part)/2**20, 3),
                             round(mean(float(r["draws"]) for r in part), 2)]+
                            [v for key in fields for v in stats(part, key)])


if __name__ == "__main__":
    compare(Path(sys.argv[1]), Path(sys.argv[2]))
