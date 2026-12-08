# Kid Biographies

Short interactive cartoons (3 to 5 minutes) that tell a real person's story to a young kid, with a second layer of jokes for the grown-up watching along. Each episode is one self-contained HTML file in `dist/` that plays by double-clicking it. The subject can be a famous person or someone in the family.

**New here?** To watch, open `dist/index.html`. To make episodes, see `SETUP.md`, or open this folder in Claude Code and say "set this project up".

This file is written for Claude. It is loaded at the start of every session through `CLAUDE.md`. Follow the steps in order; the two places marked **STOP** need the human's answer before you go on. If `.venv/` or `tools/node_modules/` is missing, the tools are not installed yet: do `SETUP.md` first.

## Making a new episode

1. **Ask who and for whom.** Subject, the kid's age and what they love, which part of the life to tell, how long, and what kind of humor the adults get. Offer options with a recommendation instead of open questions.
2. **Get the facts.**
   - Famous person: research with sources. Every event must be real; dialogue may be invented. Record which claims are contested or rest on a single source. They go in the episode's `notes.html`.
   - Family member: the facts come from the human. Ask for stories, dates, places, what the person looks like and how they talk. Do not search the web for private people, and do not send their details to any outside service.
3. **Cast from what exists.** Read `library/cast.json` first. If a character is already there (Bob, Al, the narrator), reuse the same drawing and the same voice. For each new speaking character, propose two to four voices from the catalog, write them into `voice-samples/audition.json`, run `tools/audition.py`, and open the page.
   **STOP. The human picks the voices by ear.** You cannot hear audio, so never choose a voice for a new character yourself.
4. **Write the script and show it.** Present the whole script in the chat: scene by scene, every line with its speaker, each tap prompt, and the jokes meant for adults called out. About 550 words gives 4.5 minutes.
   **STOP. Do not generate voices or build anything until the human has approved the script.** Apply their changes and show it again if they are large.
5. **Build.** Copy `episodes/_template/` to `episodes/NN-short-name/` (it already builds and plays). Fill in `script.json`, run `tools/voices.py`, draw any new characters into `library/art.js`, write `scenes.js` and `notes.html`, run `tools/sounds.py`, then `tools/build.py`. Build one scene at a time and check it before writing the next.
6. **Check, then hand over.** Run `tools/check.mjs` and look at the frames. Run `node tools/home.mjs` so the episode shows up on the home page. Open the file for the human and say plainly that you could not listen to it. Add the new characters and their voices to `library/cast.json`.

## The app and its home page

The app is called **Tell me about...** (set as `APP_NAME` in `tools/home.mjs`). Another name the human is considering: **Legendary**. `dist/index.html` is the home page: the name with a small icon of a stack of books, and below it one card per episode, each showing that episode's title screen as a thumbnail. Keep it simple for now; a "build your own" option may come later.

Every episode has two ways back to the home page, so keep each episode file in `dist/` next to `index.html`:
- **The house button** at the left of the top bar, which the engine adds. Before the first tap it is the only button on the title screen. Nothing to do per episode.
- **"More stories"** on the end card, between "Play again" and "For grown-ups". Draw all three with `P.endButtons(y)` and wire them as the template's last scene does (`k.restart()`, `k.home()`, `k.notes()`).

## Commands

Run from the project root. `<ep>` is a folder name such as `01-bob-and-al`.

| Step | Command |
| --- | --- |
| Voice samples for the human | `.venv/bin/python tools/audition.py voice-samples/audition.json` |
| Voices (only changed lines re-render) | `.venv/bin/python tools/voices.py <ep>` |
| Same, plus a pronunciation check | `.venv/bin/python tools/voices.py <ep> --check` |
| Music and sound effects (after changing `"sounds"`) | `.venv/bin/python tools/sounds.py <ep>` |
| Bundle into `dist/<slug>.html` | `.venv/bin/python tools/build.py <ep>` |
| Same, pictures only, before voices exist | `.venv/bin/python tools/build.py <ep> --silent` |
| Show the human | `open dist/<slug>.html` |
| Rebuild the home page (after any new or rebuilt episode) | `node tools/home.mjs` |
| Play it hidden and save frames to `.qa/` | `node tools/check.mjs <ep> [scene] [rate] [frameEveryMs]` |
| Look at one piece of art | `node tools/sheet.mjs "<expression>" .qa/sheet.png` |
| Record an MP4 (real time; taps itself after a pause; optional choice id to pick) | `node tools/record.mjs <ep> [chParty] ["out.mp4"]` (default: `videos/tell me about/`) |

After editing a line, run voices then build. After editing pictures only, run build.

A line in `script.json` looks like `{ "id": "c1", "who": "narrator", "text": "What the caption shows.", "pause": 500 }`. `who` must be a key under `"voices"`, copied from `library/cast.json`. Optional `"say"` is what the voice speaks when it should differ from the caption. Keep a `"nudge"` line in every episode.

If a voice runs its sentences together (the model leaves almost no pause after a short "Hi!" or "Well."), add `"sentence_gap": 0.4` to that voice under `"voices"`, or to a single line. Each sentence is then rendered on its own, with that many seconds of quiet between them. Freddie and Matteo in episode 4 use it.

If the voice stops dead in the middle of a phrase, add `"max_quiet": 0.1` to that line: every silence inside the clip is cut down to that many seconds. Episode 4's wolf paused a third of a second between "hot" and "air". If a line ends with a stray "s" or a hiss after its last vowel, give it a `"say"` without the final full stop: Matteo's "I wonder why." came out as "whys", and "say": "I wonder why" fixed it.

`"sounds": { "intro": "music_merry_go", "outro": "music_water_droplets" }` gives any episode the standard opening and closing music; credits are added to the grown-ups' notes automatically. Everything else available is in `library/sounds.json`.

## Where things are

| Path | What it is |
| --- | --- |
| `engine/` | The player. Shared by every episode; rarely needs changing. |
| `library/art.js` | Characters, as functions returning SVG (`ART.bob()`, `ART.deer('doe')`). Add new people here. |
| `library/props.js` | Scenery, props and the motion styles (`PROPS.sky`, `PROPS.tree`, `PROPS.room`). |
| `library/cast.json` | Who exists, what they look like, which voice they have, and the voice catalog. |
| `library/sounds.json` | Music and sound effects, each with its licence and credit. |
| `episodes/_template/` | A tiny working episode to copy when starting a new one. |
| `episodes/<ep>/script.json` | Title, voice settings and every spoken line with an id. |
| `episodes/<ep>/scenes.js` | The story: one function per scene. Copy episode 1 as the pattern. |
| `episodes/<ep>/notes.html` | The "For grown-ups" panel: what is true, what is shaky, sources. |
| `episodes/<ep>/build/` | Generated voice clips and timings. Safe to delete. |
| `dist/` | Finished cartoons, plus `index.html`, the home page that links to them. |
| `voice-samples/` | The audition page. |

## How a scene is written

A scene is an `async` function that receives `k`. Everything waits on one clock, so pause and skip work anywhere.

```js
await k.scene(markup);                          // crossfade to a new picture; returns at once
k.set('#bob', { x: -520 });                     // so start positions set here are in place before it shows
await k.say('c1', { actor: '#al' });            // voice line, caption, and Al's mouth moves
await k.say('n2', { cues: [['horses', fn]] });  // run fn when that word is spoken
await k.to('#bob', { x: 200, r: 10, o: 1 }, 900);   // slow move, relative to where it was drawn
await k.ask({ targets: ['#gate'], prompt: 'j4', nudge: 'nudge', onTap: fn });  // wait for a tap
k.toy('#deer', fn);                             // reacts whenever tapped; never blocks the story
k.sfx('splash'); k.music('intro'); k.ambient('waves_loop', 0.2);
```

`k.ask` shows a ring, then a pointing hand, then repeats the prompt, then carries on by itself after 15 seconds, so the cartoon also works for a kid who only watches.

The last scene is the end card. Copy it from `episodes/_template/scenes.js`: "The End", then `P.endButtons(y)` for the Play again / More stories / For grown-ups row, popped in after the final line. Change the picture behind it, not the buttons.

**Endings the kid chooses** need no engine change; episode 4 is the pattern. A choose scene asks with `any: true` and stores the pick in a variable. Each ending is its own scene that starts with `if (!mine(k, 'party')) return;`, so the endings not picked are skipped. A "Choose again" button on the end card calls `KB.jump(SCENES.indexOf(choose))`. Test one ending at a time with `check.mjs <ep> endB`: `mine()` reads the scene id when there has been no choice.

## Rules that prevent the bugs already hit

- **Set start positions on the very next line after `k.scene(...)`.** Anything that begins off-screen or hidden gets its `k.set(...)` straight after the `await k.scene(...)` line, with no other `await` in between. Otherwise it flashes in the wrong place for a moment as the scene fades in. This bug shipped once.
- **To hide part of a drawing, use a real `<clipPath id="...">` element** and `clip-path="url(#...)"`. The shorthand `clip-path="inset(0)"` does nothing here.
- **In `k.ask`, put pictures and sounds in `onHit`** (runs the instant of the tap) **and speech in `onTap`** (runs in turn, after the narrator finishes asking). A tap must show something immediately.
- **Stage.** 1600 by 900. Keep feet above y = 720, because the caption covers the bottom. Keep the top right corner (x above 1140, y below 100) clear for the five buttons. Never put anything tappable there: the leftmost button leaves the story for the home page.
- **Never tween an element that has its own `transform` attribute.** The tween replaces it and the element jumps to the corner. Put the position on an outer `<g>` and animate an inner one. `ART.put()` does this for characters.
- **No ALL CAPS in spoken text.** The voice model spells capitals out letter by letter. For a hard name give a `"say"` field with the pronunciation, as `script.json` does for Heckscher. Avoid bare "Hmm".
- **Elements that fade in** start with `style="opacity:0"`. It must be the `style` attribute: the engine reads opacity from `style` only, so an `opacity="0.4"` attribute on something you later tween makes it jump to full strength first (a dimming overlay flashed solid in episode 3).
- **Never put a CSS animation class (`fly-wobble`, `sway`, `float`) on an element that scripts also tween.** The CSS animation takes over again when the tween ends and the element snaps back to where it started. Put the animated class on an inner `<g>` and tween the outer one. (Episode 3: a boy with wings that kept jumping back.)
- **Never run two tweens on the same element at once.** Each one saves the element's other values when it starts and writes them back when it ends, so a `hop` during a `walk`, or a `hop` during a fade-out, undoes the other (a character teleported; characters reappeared while boarding). Do them one after the other, or in a single `k.to` call with all the properties. For an actor whose resting `y` is not 0, use `hopAt` from episode 3 instead of `hop`, which always returns to y = 0.
- **A tap ring appears the instant `k.ask` starts, even while the scene is still crossfading in.** If the ask comes first in a scene, `await k.wait(1100)` before it.
- **Water and anything else that must span the stage** uses `PROPS.wavesWide`, not `PROPS.waves`, which stops about two thirds of the way across.
- **Invisible layers still catch taps.** A full-screen overlay (night, dawn) or a hidden character that sits over something tappable needs `pointer-events="none"`. `tools/check.mjs` taps in code and will not notice; click the real thing. In episode 2 a hidden night layer made the pole impossible to tap.
- **A tap on the middle of a thing must hit it.** A thin or mostly empty drawing (a balloon on a string, a signpost) needs an invisible hit area, `<rect ... fill="#fff" fill-opacity="0"/>`, as its first child. Otherwise a tap at its centre lands on the empty space around it: in episode 4 a real mouse needed 33 clicks to blow up three balloons. To check, play the scene without `auto` in a script and click the centre of every element with class `glow`.
- **Cue words are matched without punctuation**, lower case: the cue for "Ta-da!" is `'tada'`, and for "Matteo's" it is `"matteo's"`. `check.mjs` warns "cue word not found" when one misses.
- **A character drawn flipped** (`ART.put(..., true)`) has a negative x scale, so `k.to` moves it the wrong way unless x is divided by that scale. Use `scr()` from episode 4.
- **Check claims before they ship.** In episode 1 a fact-check changed four lines, including one that was simply false.
- **Recorded sound and music** must be public domain, CC0 or CC BY, with the source and licence written down. Nothing share-alike or non-commercial.
- **Moving slowly is the style.** Tweens of 600 to 3000 ms, one main action at a time.

## House style so far

Unseen narrator who speaks to the kid as "you". Ages 5 to 7: short sentences, new words explained once (governor, law, judge). Main characters may be sneaky, shown lightly and never lectured about; the ending can leave the question open. Animals in every scene, since this kid loves them, and the deer act as silent witnesses.

**Interactivity is the series' strongest feature, and it is loved. Keep it that way.** Almost every scene has one main tap that does a real thing in the story (launch the roller coaster, scuff the jacket, blow the fog away, throw confetti, let the canary out, search the sea, send up a paper plane), and the background is full of small things that react when tapped (chickens, a whale, the windmill, sheep, the windsock, the crowd). A tap should show something at once, and a tap on nothing in particular should still find something. Episode 3 is the model: copy its density, not just its code. Aim for a clear main tap in most scenes and at least three or four background toys in every scene. Tell the human what the taps are when you show the script. The girls, props and animals that tap-prompts point at should already be on screen and make sense, so do not leave characters standing around waiting for the story to catch up with them. Adult layer: dry in-jokes for people who know the history, and mild double meanings that are innocent on the surface.

## If you are a smaller or faster model

- Follow the six steps in order and do not skip the two STOP points.
- Do not edit `engine/` or rewrite `library/`. Add to the library; copy patterns from `episodes/01-bob-and-al/scenes.js` rather than inventing new ones.
- Reuse existing art first: look in `library/cast.json` under `extras` and read the function names at the bottom of `library/art.js` and `library/props.js`.
- After each scene: build, then `node tools/check.mjs <ep> <scene-id> 3 2500`, then open two or three of the frames in `.qa/<ep>/`. Fix any browser error it prints before going on.
- Before handing over: `node tools/check.mjs <ep> all 4 0 sound` must end with "finished: true" and "no browser errors". The story clock should read 3 to 5 minutes.
- When unsure about a fact, a voice or a joke, ask the human. Do not guess.

## Limits to tell the human about

- Claude cannot hear. Voices, music and sound levels need a human listen.
- The local voice model reads clearly but cannot shout, whisper or do accents on request. A paid voice service would act better; the script format would not change.
- **There are no child voices.** Every free voice model is trained on grown-ups, and no openly licensed kid voice was found online (searched for episode 4). Never clone a recording of a real child. For a kid, raise a grown-up voice with `"pitch"`, the plain chipmunk trick: Clara in episode 4 is `af_heart` at speed 1.05, pitch 1.3, and young Amelia is `af_nova` at pitch 1.22. Raising the pitch while keeping the voice's size (formant shifting with ffmpeg's rubberband filter) was tried for Clara and sounded weird to the human, so don't offer it again.
- Art is flat-shape SVG drawn in code. A new character takes a few rounds of `tools/sheet.mjs` to get right.
