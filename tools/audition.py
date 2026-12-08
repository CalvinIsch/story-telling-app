#!/usr/bin/env python
"""Make a page of voice samples for a human to listen to and choose from.

    .venv/bin/python tools/audition.py voice-samples/audition.json
    open voice-samples/index.html

The spec lists each role, a test line in that character's style, and the candidate voices:

    { "roles": [ { "key": "grandpa", "title": "Grandpa Joe", "about": "Gentle, slow, amused.",
                   "line": "Well now. Did I ever tell you about the goat?",
                   "voices": [ { "voice": "am_santa", "speed": 0.95, "label": "Jolly older man" },
                               { "voice": "am_onyx,am_santa", "speed": 0.92, "pitch": 0.96 } ] } ] }

Voice ids are in library/cast.json. Every clip gets a tag (A1, A2, B1 ...) the human can quote back.
Nobody on the machine side can hear these, so the human's pick is the only judgement that counts.
"""
import html, json, pathlib, subprocess, sys, warnings

warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    spec_path = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "voice-samples" / "audition.json").resolve()
    spec = json.loads(spec_path.read_text())
    out = spec_path.parent
    clips = out / "clips"
    clips.mkdir(parents=True, exist_ok=True)
    for old in clips.glob("*.mp3"):
        old.unlink()

    from kokoro import KPipeline
    pipes = {}
    page = ["""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Voice auditions</title><style>
 :root{color-scheme:light dark;--bg:#fbf6ec;--ink:#22303c;--mut:#5c6b78;--card:#fff;--line:#e3d9c6;--acc:#1f6f8b}
 @media (prefers-color-scheme:dark){:root{--bg:#15202b;--ink:#eef2f5;--mut:#9fb0be;--card:#1d2b38;--line:#2f4152;--acc:#7cc7e0}}
 body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 ui-rounded,"SF Pro Rounded",system-ui,sans-serif}
 main{max-width:860px;margin:0 auto;padding:28px 20px 60px} h1{font-size:28px;margin:0 0 6px} h2{font-size:21px;margin:34px 0 2px}
 p{margin:6px 0;color:var(--mut)} .line{color:var(--ink);font-style:italic;border-left:4px solid var(--acc);padding:4px 12px;margin:10px 0 14px}
 .clip{display:grid;grid-template-columns:38px 1fr minmax(220px,300px);gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin:8px 0}
 .tag{font-weight:700;font-size:18px;color:var(--acc);text-align:center} .lab{font-weight:600} .sub{font-size:13px;color:var(--mut)}
 audio{width:100%;height:36px} @media (max-width:640px){.clip{grid-template-columns:38px 1fr} audio{grid-column:1/-1}}
</style></head><body><main><h1>Voice auditions</h1>
<p>Each character reads the same test line in several voices. Tell Claude the tags you like, for example A2 and B1.</p>"""]
    for r, role in enumerate(spec["roles"]):
        letter = chr(ord("A") + r)
        page.append(f"<h2>{html.escape(role['title'])}</h2><p>{html.escape(role.get('about', ''))}</p><div class='line'>“{html.escape(role['line'])}”</div>")
        for i, v in enumerate(role["voices"], 1):
            voice, speed, pitch = v["voice"], v.get("speed", 1.0), v.get("pitch", 1.0)
            lang = "b" if voice.startswith("b") else "a"
            if lang not in pipes:
                pipes[lang] = KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
            audio = np.concatenate([x.audio.numpy() for x in pipes[lang](role["line"], voice=voice, speed=speed)])
            tag = f"{letter}{i}"
            name = f"{role['key']}-{tag}.mp3"
            wav = clips / "tmp.wav"
            sf.write(wav, audio, 24000)
            af = "anull" if abs(pitch - 1) < 1e-3 else f"asetrate={int(24000 * pitch)},aresample=24000,atempo={1 / pitch:.5f}"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", af, "-ac", "1", "-b:a", "64k", str(clips / name)], check=True)
            wav.unlink()
            detail = f"voice “{voice}”, speed {speed}" + ("" if pitch == 1.0 else f", pitch {pitch}")
            page.append(f"<div class='clip'><div class='tag'>{tag}</div><div><div class='lab'>{html.escape(v.get('label', voice))}</div>"
                        f"<div class='sub'>{html.escape(detail)}</div></div><audio controls preload='none' src='clips/{name}'></audio></div>")
            print(f"  {tag}  {role['title']:<20} {voice:<22} speed {speed} pitch {pitch}")
    page.append("</main></body></html>")
    (out / "index.html").write_text("\n".join(page))
    print(f"  wrote {(out / 'index.html').relative_to(ROOT)}")


if __name__ == "__main__":
    main()
