# Life Flicks · নুরু মামার চায়ের দোকান — handover for Claude

You are picking up an ongoing YouTube Shorts / Facebook Reels production for the Bangla cartoon channel
**Life Flicks (@lifeflicks.bangla)**. Every video is a 2D cartoon set at a village-town tea stall, "নুরু টি স্টল",
written in Bangla, voiced with ElevenLabs, animated in code with **Remotion** (React), and mixed with synthesized SFX.

The user writes in Bangla (often romanized Bangla). Answer in Bangla script; keep code, file names and commit messages in English.

---

## START HERE (every new session)

1. Read this whole file. The rules below come from the user's own feedback; breaking them has already cost rewrites.
2. Look at the **Status** table to see what is finished and what is open.
3. Ask the user what today's task is (new story? voices? video? thumbnail/SEO?), then follow the matching
   section: **Writing a story → Voices → Building the video → Thumbnail + SEO**.
4. Before touching the video project on a new machine, do **Setup on a new machine** once.
5. Run `git pull` first if the user may have worked on another PC.

## FINISH HERE (end of every task / session)

1. Update the **Status** table: new script, voices, video version, thumbnail, SEO.
2. If the user gave new feedback ("don't do X", "I liked Y"), add it to **Rules** in one line, so the next session follows it.
3. A new video version gets a new file (`<story>-v(N+1).mp4`); never overwrite an older version. Never delete `audio/*/raw/*.mp3`.
4. Commit and push to `origin main` (git@github.com:aamuiux/current-channel-content.git). Keep `node_modules/`, `out/`, `stills/` out
   (already in `.gitignore`). Files must stay under GitHub's 100 MB limit (videos of 50–90 MB give a warning but push fine).
5. Tell the user in Bangla what changed, where the file is, and what was not checked (e.g. "full playback with sound not watched").

---

## Folder map

```
CLAUDE.md                      ← this file (start here)
README.md                      ← short Bangla note for humans
lifeflicks-editorial-plan.html ← channel analysis + content plan (what works, keywords, calendar). Read once.
lifeflicks-shorts-report.html  ← earlier channel report
*-script.md / *-script.html    ← story scripts (one per story, see Status)
deliverables/                  ← finished outputs: <story>-vN.mp4, <story>-thumb.png, <story>-seo.md
lifeflicks-assets/ssss/        ← the character kit from the user: STYLE_GUIDE.md (voices, audio, video rules), SVG poses,
                                 original Remotion source (kit/source). STYLE_GUIDE.md is required reading for voices.
lifeflicks-video/              ← the Remotion project (all videos are compositions here)
  src/Root.tsx                 ← registers every composition (Ep1, Ep2, Ep3, Pipra, Lomba, Asol, Thumb*)
  src/characters/              ← Person.tsx (the character renderer), specs.ts (all character specs), kuddus.ts (cast aliases)
  src/set/                     ← Stall.tsx (the shop set), EpProps/Ep2Props/PipraProps/LombaProps (per-story props)
  src/<Story>.tsx + src/timeline<Story>.ts  ← one composition + its shot/line timeline per story
  src/env-*.json, audio-*.json ← generated lip-sync envelopes and clip durations (do not edit by hand)
  audio/<story>/raw/*.mp3      ← ORIGINAL ElevenLabs takes. These cost credits. Never delete or overwrite them.
  public/audio/<story>/*.wav   ← trimmed/levelled clips made by tools/prep_audio_*.py (reproducible)
  tools/                       ← prep_audio_*.py, envelopes_*.py, mix_*.py, stills_*.mjs, sheet.py
  out/, stills/, node_modules/ ← build output, ignored by git (recreate locally)
```

---

## Status (update this table whenever you finish something)

| Story | Script | Voices | Video | Thumb + SEO | Notes |
|---|---|---|---|---|---|
| শীতের গোসল পর্ব ১ | `sheeter-gosol-ep1-script*.html` | done | `deliverables/sheeter-gosol-ep1-v3.mp4` | thumb v3 `sheeter-gosol-ep1-thumb-v3.png` (Kuddus close-up, web-safe text; older kept) + YT SEO | composition `Ep1`, cover `Thumb` |
| শীতের গোসল পর্ব ২ | `sheeter-gosol-ep2-script.html` | done | `deliverables/sheeter-gosol-ep2-v1.mp4` | thumb `sheeter-gosol-ep2-thumb-v2.png` (web-safe text; old kept) + YT **and** Facebook SEO | composition `Ep2`, cover `Thumb2`; black clip kept for ep 3 |
| শীতের গোসল পর্ব ৩ | `sheeter-gosol-ep3-script-v2.md` ("মানুষ, না ইট?", approved) | done (`audio/ep3/raw`, line list `audio/ep3/lines.json`) | `deliverables/sheeter-gosol-ep3-v1.mp4` (84.6 s) | thumb `sheeter-gosol-ep3-thumb-v2.png` (web-safe text; old kept) + YT **and** Facebook SEO | composition `Ep3`, cover `Thumb3`, upload planned 28 Dec. Older ghost/crowd version: `sheeter-gosol-ep3-script.md` / `.html` |
| পিঁপড়া সাক্ষী (ant witness) | `pipra-sakkhi-script.md` | done (`audio/pipra/raw`) | `deliverables/pipra-sakkhi-v1.mp4` | thumb + YT SEO | composition `Pipra`, cover `ThumbPipra` |
| লম্বা চোর (height thief) | `lomba-chor-script.md` | done (`audio/lomba/raw`) | `deliverables/lomba-chor-v3.mp4` (v1, v2 kept; v3 = dawn fog fixed) | thumb + YT **and** Facebook SEO | composition `Lomba`, cover `ThumbLomba`. Latest and best-received format. |
| আসল মেয়ে না (Nusrat's mother calls her by the dog's name) | `asol-meye-na-script.md` (approved) | done (`audio/asol/raw`, line list `audio/asol/lines.json`) | `deliverables/asol-meye-na-v1.mp4` (83.8 s) | thumb + YT **and** Facebook SEO | composition `Asol`, cover `ThumbAsol`, prefix `AM_`. `AM_L07_MA` (the stove ban) is one clip played **four** times on purpose, always with the same mother pose (`BanMa`). New reusable art in `src/set/AsolProps.tsx`: kitchen, Montu the dog (sitting / running), cat, drawer of names, shelf photo of Mama's daughter Mitu, ledger page |
| কাকেরা কেন শুধু ফজলুর পিছে লাগে | `kaker-shotru-script.md` | not made | not made | — | crow story, human-voice rewrite done; user moved on to লম্বা চোর before approving |
| কাচে ভূতের লেখা | `kacher-bhooter-lekha-script.md` | — | — | — | **rejected** by the user ("moteo pochondo hoi nai"). Keep only as a bad example. |

Nothing has been uploaded to YouTube/Facebook by Claude; the user uploads.

---

## Rules (from the user's feedback — follow all of them)

### Story
- **Never open on crying or a sad line.** On this channel sad openers get swiped (family dramas: 1.9k median views; tea-stall stories: 41.7k). Open on the funniest or oddest image.
- Every story **must** have all three: **fun, mystery, knowledge**. Plus a **very strong hook** and an **unexpected ending**.
- The knowledge must be a real "wow, really?" fact, ideally one viewers can **test at home** (e.g. you are ~1 cm taller in the morning;
  ants follow scent trails and get lost if you wipe the line). Ordinary mix-ups ("salt in the sugar jar") were rejected as "usual".
- Knowledge is delivered **through action and tests on screen**, never as a lecture. Break any run of fact lines with a joke/interruption.
- Mystery must be fair: plant the clues early (sound in the dark, a voice message cut off, crumbs falling) so a rewatch pays off.
- Set in or around the tea stall, with the familiar cast. Last line belongs to **নুরু মামা**. No death or grief twists. No politics.
- **No religious oaths**: never "আল্লাহর কসম" or bringing Allah into a joke. Use in-world oaths ("চায়ের কাপের কসম").
- Avoid imagery that reads as a funeral (a person carried lying on a cot = খাটিয়া), especially in wedding stories.
- **Kuddus (কিপটা কুদ্দুস)** — the user asked for stories without him after পিঁপড়া সাক্ষী. Ask before bringing him back.

### Writing style (the user rejects anything that "sounds like AI")
- Dialogue in loose spoken Bangla (Dhaka/village mix: কইছি, দিমু, ক্যান). Short lines, people interrupt each other, half-sentences.
- People cite knowledge the way real people do ("ইউটিউবে দেখছিলাম…"), not like a textbook.
- No moral at the end, no explaining the joke, no neat summaries. Few ellipses ("..."), no emoji-heavy text on screen.
- Viewer-facing text (on-screen text, captions, titles) must read like a person wrote it.

### Script format (the user's Shorts blueprint)
1. **Hook (0–3 s)**: bold claim / surprising contrast / direct question / visual proof. Pair it with on-screen text (sound-off viewers).
2. **Setup**: short single-idea lines, an open loop ("will he pass?"), a false suspicion or twist.
3. **Payoff**: deliver the answer and the twist without dragging.
4. **CTA**: tied to the topic (try it at home, comment a number) or loop the last frame back to the first.
- Write the script as a table: **Time | Visual / On-screen text | Spoken line**. Target ~60–80 s.
- Workflow that works: pitch 2–3 ideas first (one line each with hook, knowledge, ending) → user picks → write → run your own
  **smoke test** (logic holes) and **dryness check** (lecture-y or slow spots) → show fixes → user approves → voices.
- When the user sends a **reference clip**, follow its structure closely (they said an early draft was "not like that story"), but write our own lines and drawings.
  Understand the whole audio first: find where lines repeat or change and transcribe each part separately. If a part is unclear, say so before writing.
- When the user asks "why would viewers watch this?", answer honestly: list strengths AND weak spots with concrete fixes.

### Voices (ElevenLabs)
- **One generation per line. Never regenerate, never make extra takes.** Credits are the user's money. Tags like `[deadpan]` are billed too.
- Use the **elevenlabs.io website in the user's own Chrome** (Claude in Chrome), where the user is signed in to their **Creator-plan** account.
  The `elevenlabs` MCP tool and the built-in browser are signed in to a **different, nearly empty free account** — don't judge the budget from them.
- Settings: model **Eleven v4**, language **Auto**. One "Generate" gives two versions but bills once; download **Version 1** (lands in ~/Downloads),
  then move it to `lifeflicks-video/audio/<story>/raw/<PREFIX>_Lnn_<WHO>.mp3` before the next download, so files never get mixed up.
- Website tips: click the voice name above the text to switch voice (it has a search box). Before pressing Generate, check that the character counter matches the line.
  In the voice picker, hover the row and press its **Use** button; clicking the row only plays a preview.
  The tab only updates while it is being drawn, so use plain waits + a screenshot, not a JS polling loop. Press Generate once; if unsure, look at the page before pressing again.
- Tags must be vocal (`[nervous, fast]`), not visual (`[eyebrow up]` does nothing).
- Cast → website voice name:

| Character | Voice on elevenlabs.io |
|---|---|
| নুরু মামা | Kupjoler Manush - Rural Desi Storyteller |
| ফজলু ভাই (talker, yellow shirt) | Rafiq - Steady and Persuasive |
| হাবিব চাচা (old, khaki cap) | Habib - Mellow and Grounded (search via "More voices") |
| নুসরাত (college student) | Nusrat - Easygoing and Friendly |
| কুদ্দুস / warm young man / bride's uncle | Rakin - Warm |
| mother / village aunt | Farzana - Gentle and Expressive |
| others | see `lifeflicks-assets/ssss/STYLE_GUIDE.md` |

- SFX and music are **never** made with ElevenLabs; they are synthesized in `tools/mix_*.py`. No background music.

---

## Setup on a new machine
```bash
cd lifeflicks-video
npm install
npx remotion browser ensure        # downloads Remotion's headless Chrome
```
- Python scripts need `numpy`, `scipy`, `Pillow`, plus `ffmpeg`/`ffprobe` on PATH. (On the original Mac only `/usr/bin/python3` had them.)
- Rendering note: on the original Mac, system Chrome hung under Remotion; renders used Playwright's headless shell via
  `--browser-executable=$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell`.
  `tools/stills*.mjs` hard-code that path — on another machine change `HS` to your headless shell or remove `browserExecutable`.
- Long renders sometimes time out on one frame: use `--concurrency=4 --timeout=120000`.

---

## Building a video (the pipeline, using লম্বা চোর as the template)
Prefix per story: `E2_` (ep 2), `P_` (পিঁপড়া), `LC_` (লম্বা চোর). Copy the লম্বা চোর files and rename for a new story.

1. **Voices** → `audio/<story>/raw/*.mp3` (see Voices).
2. **Prep**: `python3 tools/prep_audio_<story>.py` → trims silence, applies `atempo` (v4 speaks slowly: ~1.06, 1.08–1.1 for fast talkers),
   phone filter for phone voices, loudness −19 LUFS → `public/audio/<story>/*.wav` + `src/audio-<story>.json`.
3. **Lip-sync**: `python3 tools/envelopes_<story>.py` → `src/env-<story>.json`.
4. **Timeline**: `src/timeline<Story>.ts` — `LINES` (clip, start second, speaker, bubble text) and `SHOTS` (name → [start, end] seconds).
   Lay lines out from the prepped clip durations with ~0.2–0.3 s gaps.
5. **Composition**: `src/<Story>.tsx` — a `scene()` function returns per-shot camera + character states; `World` draws the stall;
   graphic shots are full-screen inserts; speech bubbles auto-place from head positions. Register it in `src/Root.tsx`.
   Characters: `<Person spec=… expr=… talk=… look=… lArm/rArm=… />`; use the `ik()` helper to put a hand on a target.
6. **Check stills** before rendering: `node tools/stills_<story>.mjs <frames…>` → `stills/<story>/`, contact sheet with
   `python3 tools/sheet.py out.jpg f1.png f2.png …`. Look at one still per shot and fix framing, overlaps, clipped text.
7. **SFX mix**: `python3 tools/mix_<story>.py` → `out/<story>/mix.wav` (voice + synthesized SFX, normalised to −14 LUFS; SFX ~9 dB under voice).
8. **Render**: `npx remotion render src/index.ts <Composition> out/<story>/video_noaudio.mp4 --muted --concurrency=4 --timeout=120000`
9. **Mux**: `ffmpeg -i out/<story>/video_noaudio.mp4 -i out/<story>/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart ../deliverables/<story>-vN.mp4`
   Check loudness ≈ −14 LUFS and grab a few frames to verify.

Visual rule learned the hard way: fog, mist, glow or any full-frame tint must be drawn in **screen space** (outside the camera
`<g>`), and kept faint. Inside the camera it gets magnified on zoomed shots and washes out faces and bubbles (লম্বা চোর v2 → fixed in v3).

Two more from পর্ব ৩ (`src/Ep3.tsx`, `src/timelineEp3.ts` is the newest template): a finished line's bubble must not carry over a cut
(`bubbleNow()` handles it), and `parts` lets a bubble change mid-line so a punchline is not printed early. `tools/mix_ep3.py` reads its times from the
timeline file. For a small fix after a full render, re-render only those frames with `node tools/patch_frames.mjs <Comp> out/<story>/patch 432-441 …`
and lay them over the master with ffmpeg `overlay`. Encode the final with `-crf 19 -maxrate 9M -bufsize 18M` to stay under 100 MB.

`src/Asol.tsx` + `src/timelineAsol.ts` is now the newest template (two sets, a split-screen call, `tools/mix_asol.py` reads shot times from the timeline). When a speaker stands in front of Mama,
give the bubble a name tag (`name=`) instead of a tail: a tail that crosses Mama's head looks like Mama is speaking. Full renders go faster as one `remotion bundle` plus two `--frames` halves joined with ffmpeg concat.

Video spec: 1080×1920, 60 fps, H.264 + AAC, under 3 minutes. Dialogue goes in speech bubbles; on-screen text for hooks/facts; Hind Siliguri font.

## Thumbnail + SEO
- Keep thumbnail text and faces inside y 285–1635: on the web the cover is cropped to 4:5 and the top gets cut.
- For ep 1 the user asked for a cover with only one character, zoomed on the action, background blurred, no one else, and a short big title (`src/Thumb.tsx`).
- Thumbnail = a `Thumb<Story>.tsx` composition: blurred scene behind, a framed card of the key moment, two-line title (white + yellow),
  rendered with `npx remotion still src/index.ts Thumb<Story> ../deliverables/<story>-thumb.png`. Make the story's core idea readable at
  thumbnail size (for লম্বা চোর the user asked for a bigger ruler and a clearly visible measuring tape).
- SEO file `deliverables/<story>-seo.md` with **YouTube** (3 titles ending in `| bangla cartoon golpo`, description starting with
  `bangla cartoon golpo | bangla funny cartoon | bangla golpo`, 2 hashtags, tags, a pinned comment answerable in one word/number)
  and **Facebook** (Reels, casual 2-line-hook captions, ≤3 hashtags, first comment, no YouTube link in the post). Use `lomba-chor-seo.md` as the model.

---

## Ideas not yet made
- কাকেরা কেন শুধু ফজলুর পিছে লাগে (crows remember faces, teach other crows, the "thirsty crow" fable is real, crows bring gifts) — script ready.
- Other pitched ideas: ডিম নাচে (spin test tells boiled from raw eggs), হাবিব চাচাকে ছুঁলেই শক (winter static electricity).
- Editorial calendar ideas are in `lifeflicks-editorial-plan.html` (ভাগ্নে বাবলু, প্রবাসী রফিক, সজীব বিসিএস, থার্টি ফার্স্ট…).
