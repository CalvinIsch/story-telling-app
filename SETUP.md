# Setup

**Just want to watch?** Nothing to install. Open `dist/index.html` in a browser, or double-click any cartoon in `dist/`. Each one is a single file that works offline, so you can send it to a phone or tablet too.

**Want to make your own episodes?** Install the tools below once. Or take the easy way: open this folder in [Claude Code](https://claude.com/claude-code) and say *"set this project up"*. It will read this file and do the steps for you.

Tested on macOS. On Windows, Claude Code can probably adapt the steps (the commands use `.venv/bin/python`, which is `.venv\Scripts\python` there), but nobody has tried it yet.

## What you need

| What | Why | Size |
| --- | --- | --- |
| [Claude Code](https://claude.com/claude-code) with a paid Claude plan | Writes, draws and builds the episodes. One episode is a long session. | |
| Python 3.12 | Runs the voice tools | |
| ffmpeg | Cuts and levels sound | |
| espeak-ng | Helps the voice model pronounce unusual words | |
| Node.js | Runs the checking tools and builds the home page | |
| Google Chrome | The checking tools play each cartoon in a hidden Chrome window | |
| Disk space | Python packages plus the voice model | about 2 GB |

## Steps

Run these in a terminal, from this folder.

**1. System tools** (with [Homebrew](https://brew.sh)). If you don't have Homebrew yet, install it yourself first: it asks for your Mac password, which Claude can't type for you.

```sh
brew install python@3.12 ffmpeg espeak-ng node
```

Install Google Chrome from google.com/chrome if you don't have it.

**2. Python packages:**

```sh
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

**3. Node packages:**

```sh
cd tools && npm install && cd ..
```

**4. Check that it all works** by building the tiny template episode:

```sh
.venv/bin/python tools/voices.py _template
.venv/bin/python tools/sounds.py _template
.venv/bin/python tools/build.py _template
node tools/check.mjs _template all 4 0
open dist/template.html
```

The first `voices.py` run downloads the voice model (about 330 MB), so give it a few minutes. The check should end with `finished: true` and `no browser errors`. Then delete the test output:

```sh
rm -rf dist/template.html episodes/_template/build
```

## Making an episode

Open the folder in Claude Code and tell it who the story is about, for example:

> Let's make a new episode about Mary Anning. My kid is 6 and loves dinosaurs.

`README.md` is Claude's instruction manual, and Claude Code reads it automatically. It walks Claude through six steps, and Claude stops twice for you:

1. **You pick the voices by ear.** Claude can't hear, so it makes a page of voice samples for you to listen to.
2. **You approve the script** before anything gets built.

When it's done, the new episode appears in `dist/` and on the home page.

## Good to know

- **Sounds.** The music and sound effects in `library/sounds.json` ship already trimmed in `library/sounds-cache/`. To add a new recording, put it in `assets/audio-src/` and give it an entry with a credit. Use only public domain, CC0 or CC BY recordings. Two library entries (`gulls_loop`, `wind_loop`) were never used, so they aren't in the cache; download them from the link in their credit before using them. Four entries ending in `_usc` are deliberately left out because their licence is unclear.
- **Voices** come from [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), a free voice model that runs on your own computer. It reads clearly but can't shout, whisper or do accents.
- **Family stories.** If the episode is about a family member, the facts come from you. Nothing about them is searched for or sent anywhere except to Claude.
