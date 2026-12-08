#!/usr/bin/env python
"""Turn an episode's script.json into voice clips.

    .venv/bin/python tools/voices.py 01-bob-and-al            # generate what changed
    .venv/bin/python tools/voices.py 01-bob-and-al --check    # also transcribe every clip and compare
    .venv/bin/python tools/voices.py 01-bob-and-al --force    # regenerate everything

Each line is synthesized with the local Kokoro model, trimmed, levelled and saved as MP3 in
episodes/<ep>/build/audio/. Word timings (for captions) and a loudness envelope (for mouths)
go into episodes/<ep>/build/data.json, which tools/build.py bundles into the final page.
Lines are cached by content, so editing one line only re-renders that line.
"""
import argparse, base64, hashlib, json, pathlib, re, subprocess, sys, warnings

warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 24000
FPS = 30            # envelope frames per second
LEAD = 0.06         # seconds of quiet kept before the first sound
TAIL = 0.14         # seconds kept after the last sound
TARGET_RMS = 0.085  # every clip is levelled to this loudness


def load_pipelines(langs):
    from kokoro import KPipeline
    return {l: KPipeline(lang_code=l, repo_id="hexgrad/Kokoro-82M") for l in langs}


def synth(pipe, text, voice, speed):
    """Returns (audio float32, [(word, start, end)], phonemes)."""
    chunks, words, phon, offset = [], [], [], 0.0
    for r in pipe(text, voice=voice, speed=speed):
        a = r.audio.numpy().astype(np.float32)
        for t in (r.tokens or []):
            if t.start_ts is None or t.end_ts is None:
                continue
            if re.fullmatch(r"\W+", t.text or ""):
                continue  # punctuation carries no caption word
            words.append((t.text, offset + float(t.start_ts), offset + float(t.end_ts)))
        phon.append(r.phonemes)
        offset += len(a) / SR
        chunks.append(a)
    return np.concatenate(chunks), words, " ".join(phon)


def tighten(audio, words, max_quiet):
    """Shorten every stretch of near-silence inside a clip to at most `max_quiet` seconds, and move
    the word timings to match. For a line where the model stops dead in the middle of a phrase
    (the wolf's "hot ... air" in episode 4); a line's "max_quiet" setting turns it on."""
    fr = int(0.01 * SR)
    n = len(audio) // fr
    if n < 3:
        return audio, words
    rms = np.sqrt((audio[: n * fr].reshape(n, fr) ** 2).mean(axis=1))
    quiet = rms < float(rms.max()) * 10 ** (-45 / 20)
    keep = max(1, int(round(max_quiet / 0.01)))
    cuts, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if i > 0 and j < n and j - i > keep:  # inside the clip, not at its ends
                a = i + keep // 2
                cuts.append((a * fr, (a + (j - i - keep)) * fr))
            i = j
        else:
            i += 1
    if not cuts:
        return audio, words
    pieces, last = [], 0
    for a, b in cuts:
        pieces.append(audio[last:a])
        last = b
    pieces.append(audio[last:])

    def shift(t):
        s, gone = t * SR, 0
        for a, b in cuts:
            if s >= b:
                gone += b - a
            elif s > a:
                return (a - gone) / SR
        return (s - gone) / SR

    return np.concatenate(pieces), [(w, shift(s), shift(e)) for w, s, e in words]


def synth_sentences(pipe, text, voice, speed, gap, max_quiet=None):
    """Like synth, but each sentence is rendered on its own and they are joined with `gap` seconds of
    quiet. Kokoro leaves almost no pause after a short "Hi!" or "Well.", which made Freddie and Matteo
    (episode 4) sound rushed; the voice's "sentence_gap" setting turns this on."""
    parts = [p for p in re.split(r"(?<=[.!?])\s+", text.strip()) if p]
    if len(parts) < 2:
        a, w, ph = synth(pipe, text, voice, speed)
        return (*tighten(a, w, max_quiet), ph) if max_quiet else (a, w, ph)
    quiet = np.zeros(int(max(0.0, gap - LEAD - TAIL) * SR), dtype=np.float32)
    chunks, words, phon, offset = [], [], [], 0.0
    for i, p in enumerate(parts):
        a, w, ph = synth(pipe, p, voice, speed)
        a, w = trim(a, w)
        if max_quiet:
            a, w = tighten(a, w, max_quiet)
        if i:
            chunks.append(quiet)
            offset += len(quiet) / SR
        words += [(t, s + offset, e + offset) for t, s, e in w]
        phon.append(ph)
        chunks.append(a)
        offset += len(a) / SR
    return np.concatenate(chunks), words, " ".join(phon)


def trim(audio, words):
    """Cut the dead air Kokoro leaves at both ends; shift word times to match."""
    env = np.abs(audio)
    thresh = max(0.012, 0.03 * float(env.max()))
    loud = np.nonzero(env > thresh)[0]
    if len(loud) == 0:
        return audio, words
    a = max(0, int(loud[0] - LEAD * SR))
    b = min(len(audio), int(loud[-1] + TAIL * SR))
    out = audio[a:b].copy()
    fade = int(0.008 * SR)
    out[:fade] *= np.linspace(0, 1, fade)
    out[-fade:] *= np.linspace(1, 0, fade)
    shift = a / SR
    dur = len(out) / SR
    words = [(w, max(0.0, s - shift), min(dur, e - shift)) for w, s, e in words]
    return out, words


def level(audio):
    """Bring every clip to the same loudness, measured on the voiced parts only."""
    frame = int(0.02 * SR)
    n = len(audio) // frame
    if n == 0:
        return audio
    rms = np.sqrt((audio[: n * frame].reshape(n, frame) ** 2).mean(axis=1))
    voiced = rms[rms > 0.25 * rms.max()]
    g = TARGET_RMS / max(1e-6, float(np.sqrt((voiced ** 2).mean())))
    out = audio * g
    peak = float(np.abs(out).max())
    if peak > 0.97:
        out = np.tanh(out / peak * 1.6) / np.tanh(1.6) * 0.97  # gentle limiter
    return out.astype(np.float32)


def envelope(audio):
    """Loudness per 1/30 s as a string of digits 0-9. Drives the mouth shapes."""
    hop = SR // FPS
    n = max(1, len(audio) // hop)
    rms = np.sqrt((np.pad(audio, (0, n * hop + hop - len(audio)))[: n * hop].reshape(n, hop) ** 2).mean(axis=1))
    ref = np.percentile(rms, 92) or 1.0
    q = np.clip(np.round(rms / ref * 8), 0, 9).astype(int)
    q[rms < 0.08 * ref] = 0
    return "".join(str(int(v)) for v in q)


def caption_words(text, tts_words, dur):
    """Pair the words shown on screen with the times they are spoken."""
    shown = text.split()
    if len(shown) == len(tts_words):
        out = [[w, round(s, 3), round(e, 3)] for w, (_, s, e) in zip(shown, tts_words)]
    else:  # the spoken text was respelled; spread the shown words over the speech evenly by length
        start = tts_words[0][1] if tts_words else 0.0
        end = tts_words[-1][2] if tts_words else dur
        total = sum(len(w) + 1 for w in shown)
        out, t = [], start
        for w in shown:
            d = (end - start) * (len(w) + 1) / total
            out.append([w, round(t, 3), round(t + d, 3)])
            t += d
    for i in range(len(out) - 1):  # no gaps, so the highlight never flickers off between words
        out[i][2] = out[i + 1][1]
    return out


def encode(audio, path, pitch):
    wav = path.with_suffix(".wav")
    sf.write(wav, audio, SR)
    af = "anull" if abs(pitch - 1.0) < 1e-3 else f"asetrate={int(SR * pitch)},aresample={SR},atempo={1 / pitch:.5f}"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", af,
                    "-ac", "1", "-ar", str(SR), "-codec:a", "libmp3lame", "-b:a", "56k", str(path)], check=True)
    wav.unlink()


def norm(s):
    s = s.lower().replace("&", " and ")
    s = re.sub(r"[^a-z0-9' ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--check", action="store_true", help="transcribe each clip and compare with the script")
    ap.add_argument("--only", help="comma-separated line ids")
    args = ap.parse_args()

    epdir = ROOT / "episodes" / args.episode
    script = json.loads((epdir / "script.json").read_text())
    build = epdir / "build"
    adir = build / "audio"
    adir.mkdir(parents=True, exist_ok=True)
    cache_path = build / "cache.json"
    cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
    only = set(args.only.split(",")) if args.only else None

    voices = script["voices"]
    todo = []
    for ln in script["lines"]:
        v = voices[ln["who"]]
        spoken = ln.get("say", ln["text"])
        parts = [spoken, ln["text"], v.get("voice"), ln.get("speed", v.get("speed", 1.0)),
                 v.get("pitch", 1.0), LEAD, TAIL, TARGET_RMS]
        gap = ln.get("sentence_gap", v.get("sentence_gap"))
        if gap:
            parts.append(gap)  # only when set, so lines without it keep their cached clips
        if ln.get("max_quiet"):
            parts.append(["max_quiet", ln["max_quiet"]])
        key = hashlib.sha1(json.dumps(parts).encode()).hexdigest()[:16]
        ln["_key"], ln["_spoken"], ln["_v"] = key, spoken, v
        stale = args.force or cache.get(ln["id"], {}).get("key") != key or not (adir / f"{ln['id']}.mp3").exists()
        if stale and (only is None or ln["id"] in only):
            todo.append(ln)

    ids = [ln["id"] for ln in script["lines"]]
    assert len(ids) == len(set(ids)), "duplicate line ids in script.json"

    if todo:
        pipes = load_pipelines(sorted({ln["_v"].get("lang", "a") for ln in todo}))
        for ln in todo:
            v = ln["_v"]
            pipe, speed = pipes[v.get("lang", "a")], ln.get("speed", v.get("speed", 1.0))
            gap = ln.get("sentence_gap", v.get("sentence_gap"))
            mq = ln.get("max_quiet")
            if gap:
                audio, words, phon = synth_sentences(pipe, ln["_spoken"], v["voice"], speed, gap, mq)
            else:
                audio, words, phon = synth(pipe, ln["_spoken"], v["voice"], speed)
                if mq:
                    audio, words = tighten(audio, words, mq)
            audio, words = trim(audio, words)
            audio = level(audio)
            dur = len(audio) / SR
            encode(audio, adir / f"{ln['id']}.mp3", v.get("pitch", 1.0))
            cache[ln["id"]] = dict(key=ln["_key"], dur=round(dur, 3), env=envelope(audio),
                                   words=caption_words(ln["text"], words, dur), phonemes=phon)
            print(f"  voiced {ln['id']:<12} {dur:5.2f}s  {phon}")
        cache_path.write_text(json.dumps(cache, indent=1))
    else:
        print("  all voice lines are up to date")

    for stale_id in set(cache) - set(ids):  # lines deleted from the script
        cache.pop(stale_id)
        (adir / f"{stale_id}.mp3").unlink(missing_ok=True)
    cache_path.write_text(json.dumps(cache, indent=1))

    lines, audio_b64, total = {}, {}, 0.0
    for ln in script["lines"]:
        c = cache.get(ln["id"])
        if not c:
            continue
        entry = dict(who=ln["who"], text=ln["text"], dur=c["dur"], words=c["words"], env=c["env"])
        if "pause" in ln:
            entry["pause"] = ln["pause"]
        lines[ln["id"]] = entry
        audio_b64[ln["id"]] = base64.b64encode((adir / f"{ln['id']}.mp3").read_bytes()).decode()
        total += c["dur"]
    (build / "data.json").write_text(json.dumps(dict(lines=lines, audio=audio_b64)))
    nwords = sum(len(ln["text"].split()) for ln in script["lines"])
    print(f"  {len(lines)} lines, {nwords} words, {total:.1f}s of speech ({total / 60:.2f} min)")

    if args.check:
        from faster_whisper import WhisperModel
        model = WhisperModel("base.en", device="cpu", compute_type="int8")
        bad = 0
        for ln in script["lines"]:
            if only and ln["id"] not in only:
                continue
            # Decode with ffmpeg ourselves; faster-whisper's own file loader breaks on some PyAV versions.
            raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(adir / f"{ln['id']}.mp3"),
                                  "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], check=True, capture_output=True).stdout
            segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), beam_size=5, language="en")
            heard = norm(" ".join(s.text for s in segs))
            want = norm(ln["text"])
            if heard != want:
                bad += 1
                print(f"  DIFF {ln['id']}\n     script: {want}\n     heard:  {heard}")
        print(f"  transcription check: {bad} of {len(script['lines'])} lines differ from the script")


if __name__ == "__main__":
    main()
