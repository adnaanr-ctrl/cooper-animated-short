# D.B. Cooper and the god who lost a bet: an animated short, made with code

A 77-second vertical (1080x1920) animated story short, built entirely in code (three.js + Remotion, no AI video generator), plus the reusable Claude Code skill that automates the whole pipeline.

**Story:** the 1971 D.B. Cooper hijacking, and the joke that Marvel's *Loki* series (S1E1, 2021) "solved" it. The video says plainly that the Loki part is a fictional joke. Characters are our own cartoons; no Marvel footage, logos or likenesses are used.

## What is here
| Path | What it is |
|---|---|
| `SCRIPT.md` | Sourced facts and the approved narration script |
| `voice/voice_script.txt`, `voice/words.json` | Narration text, and Whisper word-level timings that drive every shot |
| `src/videos/cooper/` | The film: `story.ts` (25 timed shots + cameras + cast), `scenes.ts` (5 scenes), `world.ts` (lighting, cast, animation), `Cooper.tsx` (post-processing) |
| `src/videos/bridge/` | Rendering engine reused from the MIT-licensed [claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) (cartoon cards, ink outlines, lens blur, grade); see `THIRD_PARTY_LICENSE_cartoon-3d-short.txt` |
| `audio/cooper_mix.py` | Synthesised sound effects and bed, ducked under the voice |
| `scripts/` | Stills renderer, Whisper timing script |
| `skill/animated-story-short/` | The Claude Code skill that runs topic -> script -> timings -> render -> sound -> MP4 |

## Pipeline (automated by the skill)
1. Pick a true story, verify the facts, write the script (approval step).
2. Narration audio (here: ElevenLabs), tightened and timed with local `faster-whisper`.
3. Shot list and scenes in code; check contact sheets of stills.
4. Render with Remotion, synthesise the sound, loudness-normalise to -14 LUFS, mux to MP4.

Run the finisher: `python skill/animated-story-short/scripts/pipeline.py --project . --comp CooperShort --voice voice/voice_raw.mp3 --mix audio/cooper_mix.py --name cooper`

Needs Node, Python 3, ffmpeg, Chrome, `pip install faster-whisper numpy`, and `npm install`. The narration audio and rendered video are not in git (large); see Releases if attached.
