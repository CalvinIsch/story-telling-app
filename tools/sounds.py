#!/usr/bin/env python
"""Prepare an episode's sound effects and music.

    .venv/bin/python tools/sounds.py 01-bob-and-al

Sounds are described once in library/sounds.json and can be reused by any episode:

    "splash":  { "src": "assets/audio-src/splash/splash.ogg", "start": 0.1, "end": 1.8, "peak_db": -4,   (use "mean_db" for music)
                 "credit": { "title": "...", "creator": "...", "license": "CC0", "url": "..." } }
    "aye1":    { "tts": { "voice": "am_adam", "text": "Aye!", "speed": 1.0, "pitch": 0.94 } }

An episode lists what it uses in script.json, as  "sounds": { "name used in scenes.js": "name in the library" }.
Each one is trimmed, faded, levelled and written into episodes/<ep>/build/sfx.json, and the credits for
recorded material go to build/credits.html, which build.py places in the grown-ups' notes.
Only public domain, CC0 or CC BY recordings belong in the library; every recorded entry needs a credit.
"""
import base64, hashlib, html, json, pathlib, re, subprocess, sys, warnings

warnings.filterwarnings("ignore")
ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "library" / "sounds-cache"


def ff(*args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", *args], capture_output=True, text=True)


def level_of(path, pre, which="max"):
    out = ff(*pre, "-i", str(path), "-af", "volumedetect", "-f", "null", "-").stderr
    m = re.search(which + r"_volume:\s*(-?[\d.]+) dB", out)
    return float(m.group(1)) if m else 0.0


def from_file(name, spec, out):
    src = ROOT / spec["src"]
    pre = []
    if "start" in spec:
        pre += ["-ss", str(spec["start"])]
    if "end" in spec:
        pre += ["-to", str(spec["end"])]
    dur = (spec.get("end", 0) - spec.get("start", 0)) if "end" in spec else None
    if "mean_db" in spec:   # music and ambience: match average loudness, then limit the peaks
        gain = spec["mean_db"] - level_of(src, pre, "mean")
        filters = [f"volume={gain:.2f}dB", "alimiter=limit=0.89:level=disabled"]
    else:                   # short effects: match the loudest moment
        gain = spec.get("peak_db", -3.0) - level_of(src, pre, "max")
        filters = [f"volume={gain:.2f}dB"]
    filters.append(f"afade=t=in:d={spec.get('fade_in', 0.01)}")
    if dur:
        fo = spec.get("fade_out", 0.12)
        filters.append(f"afade=t=out:st={max(0, dur - fo):.3f}:d={fo}")
    r = ff("-y", *pre, "-i", str(src), "-af", ",".join(filters), "-ac", "1", "-ar", "44100",
           "-codec:a", "libmp3lame", "-b:a", spec.get("bitrate", "96k"), str(out))
    if r.returncode:
        sys.exit(f"ffmpeg failed on {name}: {r.stderr[-400:]}")


def from_tts(name, spec, out, pipes):
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    t = spec["tts"]
    lang = "b" if t["voice"].startswith("b") else "a"
    if lang not in pipes:
        pipes[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
    audio = np.concatenate([x.audio.numpy() for x in pipes[lang](t["text"], voice=t["voice"], speed=t.get("speed", 1.0))])
    loud = np.nonzero(np.abs(audio) > 0.03 * np.abs(audio).max())[0]
    audio = audio[max(0, loud[0] - 1200): loud[-1] + 3000]
    audio = audio / np.abs(audio).max() * 10 ** (spec.get("peak_db", -4.0) / 20)
    wav = out.with_suffix(".wav")
    sf.write(wav, audio, 24000)
    p = t.get("pitch", 1.0)
    af = "anull" if abs(p - 1) < 1e-3 else f"asetrate={int(24000 * p)},aresample=24000,atempo={1 / p:.5f}"
    ff("-y", "-i", str(wav), "-af", af, "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "56k", str(out))
    wav.unlink()


def main():
    ep = sys.argv[1]
    epdir = ROOT / "episodes" / ep
    script = json.loads((epdir / "script.json").read_text())
    lib_path = ROOT / "library" / "sounds.json"
    lib = json.loads(lib_path.read_text()) if lib_path.exists() else {}
    wanted = script.get("sounds", {})
    if isinstance(wanted, list):
        wanted = {n: n for n in wanted}
    CACHE.mkdir(parents=True, exist_ok=True)
    (epdir / "build").mkdir(exist_ok=True)
    pipes, bundle, credits = {}, {}, []
    for alias, name in wanted.items():
        spec = lib.get(name)
        if not spec:
            print(f"  skipped {alias}: no '{name}' in library/sounds.json (the scene will use its stand-in)")
            continue
        if "src" in spec and not spec.get("credit"):
            sys.exit(f"'{name}' is a recording with no credit/licence in library/sounds.json. Add one before using it.")
        key = hashlib.sha1(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:12]
        out = CACHE / f"{name}-{key}.mp3"
        if not out.exists():
            (from_tts if "tts" in spec else from_file)(name, spec, out, *([pipes] if "tts" in spec else []))
            print(f"  made {name}")
        bundle[alias] = base64.b64encode(out.read_bytes()).decode()
        if spec.get("credit"):
            credits.append(spec["credit"])
    (epdir / "build" / "sfx.json").write_text(json.dumps(bundle))
    seen, rows = set(), []
    for c in credits:
        k = (c.get("title"), c.get("url"))
        if k in seen:
            continue
        seen.add(k)
        link = f' (<a href="{html.escape(c["url"])}" target="_blank" rel="noopener">source</a>)' if c.get("url") else ""
        rows.append(f"<li>{html.escape(c.get('title', ''))}, {html.escape(c.get('creator', 'unknown'))}. {html.escape(c.get('license', ''))}{link}.</li>")
    (epdir / "build" / "credits.html").write_text("<h3>Music and sound</h3><ul>" + "".join(rows) + "</ul>" if rows else "")
    size = sum(len(v) for v in bundle.values()) * 3 / 4 / 1e6
    print(f"  {len(bundle)} sounds bundled ({size:.2f} MB), {len(rows)} credited")


if __name__ == "__main__":
    main()
