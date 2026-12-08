#!/usr/bin/env python
"""Bundle one episode into a single self-contained HTML file.

    .venv/bin/python tools/build.py 01-bob-and-al

Reads engine/, the episode's script files (listed under "files" in script.json), its notes.html,
episodes/<ep>/build/data.json (made by voices.py) and build/sfx.json (made by sounds.py),
and writes dist/<slug>.html with every script, style, voice clip and sound inlined. That one file
plays by double-clicking it, with no server and no internet.
If voices have not been generated yet, it builds a silent version with estimated timings.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def silent_data(script):
    """Stand-in timings (about 2.6 words a second) so the pictures can be tested without sound."""
    lines = {}
    for ln in script["lines"]:
        ws = ln["text"].split()
        per = 1 / 2.6
        lines[ln["id"]] = dict(who=ln["who"], text=ln["text"], dur=round(len(ws) * per + 0.2, 2),
                               words=[[w, round(i * per, 2), round((i + 1) * per, 2)] for i, w in enumerate(ws)],
                               env="".join("0369630"[i % 7] for i in range(int((len(ws) * per) * 30))))
        if "pause" in ln:
            lines[ln["id"]]["pause"] = ln["pause"]
    return dict(lines=lines, audio={})


def main():
    ep = sys.argv[1]
    epdir = ROOT / "episodes" / ep
    script = json.loads((epdir / "script.json").read_text())
    data_path = epdir / "build" / "data.json"
    if data_path.exists() and "--silent" not in sys.argv:
        data = json.loads(data_path.read_text())
        missing = [ln["id"] for ln in script["lines"] if ln["id"] not in data["lines"]]
        if missing:
            sys.exit(f"These lines have no voice clip yet (run tools/voices.py): {missing}")
    else:
        data = silent_data(script)
        print("  note: building WITHOUT sound (no voice clips found or --silent given)")

    css = (ROOT / "engine" / "engine.css").read_text()
    engine = (ROOT / "engine" / "engine.js").read_text()
    episode = "\n".join((epdir / f).read_text() for f in script.get("files", ["episode.js"]))
    for name, js in (("engine.js", engine), ("the episode scripts", episode)):
        assert "</script" not in js.lower(), f"{name} contains a closing script tag, which would break the bundle"
    # Notes for grown-ups: plain HTML in notes.html, with sound credits (if any) dropped in at the marker.
    notes_path = epdir / "notes.html"
    notes = notes_path.read_text() if notes_path.exists() else ""
    credits_path = epdir / "build" / "credits.html"
    notes = notes.replace("<!--CREDITS-->", credits_path.read_text() if credits_path.exists() else "")
    sfx_path = epdir / "build" / "sfx.json"
    if sfx_path.exists() and "--silent" not in sys.argv:
        data["sfx"] = json.loads(sfx_path.read_text())
    safe = lambda obj: json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    payload = safe(data)

    html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<title>{script["title"]}</title>
<style>
{css}
</style>
</head>
<body>
<div id="frame"></div>
<script>window.KB_DATA = {payload}; window.EP_NOTES = {safe(notes)};</script>
<script>
{engine}
</script>
<script>
{episode}
</script>
</body>
</html>
"""
    out = ROOT / "dist" / f"{script['slug']}.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html)
    speech = sum(l["dur"] for l in data["lines"].values())
    print(f"  wrote {out.relative_to(ROOT)}  ({out.stat().st_size / 1e6:.2f} MB, {len(data['lines'])} lines, {speech:.0f}s of speech, {len(data.get('sfx', {}))} sounds)")


if __name__ == "__main__":
    main()
