"""Verify the previous local release and assemble the selected four-pack."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import shutil
import sys

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / "build/compat085/GPTRegent-0.2.85.zip"
BASE_SHA = "1de579562ede8704b23007dd3c1e2cb32215622f56b3d1964d234aca24e2160f"
OUT = ROOT / "build/compat086"
PACKS = ["GPTRegent", "GPTRegentCards", "GPTRegentUI", "GPTRegentText"]
DLL = "GPTRegent/GPTRegent.dll"
PCK = "GPTRegent/GPTRegent.pck"
ACTORS = OUT / "actors"
VOID = "--void" in sys.argv
VERSION = "0.2.94" if VOID else "0.2.86"
if VOID:
    INPUT = ROOT / "assets/character/lord/void/v093/base"
    BASE = INPUT / "GPTRegent-0.2.86.zip"
    BASE_SHA = "ec7d846aefe1a3e3461eddc2e719f9914a4e3995dc84e62be2d7d8cf0ce774cd"
    OUT = ROOT / "build/void-094"


def digest(path):
    with path.open("rb") as stream:
        h = sha256()
        for chunk in iter(lambda: stream.read(1024**2), b""):
            h.update(chunk)
        return h.hexdigest()


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def verify_character(path):
    data = path.read_bytes()
    for name in ["WardrobeAtlas", "PrepareSecond", "CanSwap", "AppearanceSettings", "get_Outfit"]:
        require((name.encode() in data) != VOID, name)
    for name in ["CombatTest", "CombatPerf", "InkTimer", "GPT_REGENT_REALTIME", "GPT_REGENT_DRAFTS", "GPT_REGENT_LONG_HITS", "GPT_REGENT_CAPTURE", "[look]", "[perf]",
                 "[load]", "[probe]", "[lab]", "PROBE_OUT", "HajimiRegentCode"]:
        require(all(name.encode(enc) not in data for enc in ("ascii", "utf-16le")), name)
    if VOID:
        for removed in ("GPTRegent.Lord.bin", "GPTRegent.Rig.lord", "GPTRegent.Wardrobe.bin",
                        "VoidWings", "GPTAppearance", "LordRig", "GPTRegent.Void.ink.bin"):
            require(all(removed.encode(enc) not in data for enc in ("ascii", "utf-16le")), removed)
        for token in ("Genesis", "SwordSage", "TheSealedThrone", "VoidScene", "TryForm", "InkBook", "LivePlot", "PrepareDisk", "DraftLayer", "NextDraft", "ShapeBag", "SpinVortex", "Tangent", "GPTRegent.Void.ink.gdshader", "GPTRegent.Void.actor.gdshader", "GPTRegent.Void.spread.gdshader"):
            require(token.encode() in data, token)
        require("res://gpt_regent/ink/index.bin".encode("utf-16le") in data, "Expected PCK ink index")
        for name in ("e2.png", "proof.png", "paper.png", "field.bin"):
            require((OUT / "assets" / name).read_bytes() in data, name)
        for src in ("c1.bin", "rig.json.gz"):
            require((INPUT / src).read_bytes() in data, src)
        return
    for src in [ACTORS / name for name in ("A.bin", "L.bin", "wardrobe.bin")] + [
            ROOT / "build/c1-local/rig.json.gz", ROOT / "build/lord-081/rig.json.gz"]:
        require(src.read_bytes() in data, src.name)


def package():
    content = OUT / "content"
    archive = OUT / f"GPTRegent-{VERSION}.zip"
    dll = OUT / "art/bin/GPTRegent/release/GPTRegent.dll"
    require(digest(BASE) == BASE_SHA, f"Unexpected rollback ZIP {BASE}")
    verify_character(dll)
    manifests = {f"{m}/{m}.json" for m in PACKS}
    with ZipFile(BASE) as old:
        names = old.namelist()
        require(len(names) == len(set(names)) == 20, "Rollback file count")
        for name in names:
            target = content / name
            target.parent.mkdir(parents=True, exist_ok=True)
            if name in manifests:
                src = ROOT / "src" / name
                info = json.loads(src.read_text(encoding="utf8"))
                require(info["id"] == target.parent.name and info["version"] == VERSION
                        and not info["affects_gameplay"], name)
                shutil.copyfile(src, target)
            elif VOID and name == PCK:
                shutil.copyfile(OUT / "GPTRegent.pck", target)
            elif name == DLL:
                shutil.copyfile(dll, target)
            elif not target.is_file() or digest(target) != sha256(old.read(name)).hexdigest():
                with old.open(name) as f, target.open("wb") as dst:
                    shutil.copyfileobj(f, dst)
        hashes = {p.relative_to(content).as_posix(): digest(p)
                  for p in sorted(content.rglob("*")) if p.is_file()}
        require(set(hashes) == set(names), "Unexpected release files")
        changed = {k for k in hashes if hashes[k] != sha256(old.read(k)).hexdigest()}
        require(changed == manifests | ({DLL, PCK} if VOID else {DLL}), changed)
    with ZipFile(archive, "w", compression=ZIP_DEFLATED, compresslevel=1) as z:
        for name in hashes:
            z.write(content / name, name)
    with ZipFile(archive) as z:
        require({k: sha256(z.read(k)).hexdigest() for k in z.namelist()} == hashes, "ZIP readback")
    (OUT / "SHA256SUMS.txt").write_text("".join(f"{v}  {k}\n" for k, v in hashes.items()), newline="\n")
    (OUT / "zip.sha256").write_text(f"{digest(archive)}  {archive.name}\n", newline="\n")
    print("Checked 20 files, changed", len(changed), "ZIP bytes", archive.stat().st_size)


if __name__ == "__main__":
    package()
