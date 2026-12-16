---
name: animated-story-short
description: Make a ~60-75 s vertical animated story short (Reels / Shorts / TikTok) end to end - topic or script in, finished MP4 out. Writes a sourced viral script, takes the narration audio the user records or generates (ElevenLabs etc.), times everything with local Whisper, builds the scenes and cast in three.js + Remotion (flat cartoon cards in a 3D world, no AI video generator), synthesises the sound, renders and muxes the MP4. Use when the user wants an animated story video, a "D.B. Cooper style" short, a cartoon short from a topic, or says "make another one like the Cooper video".
---

# Animated story short (topic -> MP4)

Built on the free `cartoon-3d-short` skill (Remotion + three.js). Proven on "D.B. Cooper and the god who lost a bet" (77 s, 25 shots, 5 scenes).
Everything runs locally. Never use another channel's scripts or characters; no third-party logos, clips or music. If a fictional character from someone else's franchise appears in commentary, draw a generic stand-in and say on screen that it is fiction.

## One-time setup (check, install what is missing)
- Node, Python 3, ffmpeg, Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`), `pip install faster-whisper numpy`. Ask before downloading models.
- Remotion project: `package.json` with remotion/@remotion/{cli,bundler,renderer,three} 4.0.x (same version), three, @react-three/fiber 9, @react-three/postprocessing, postprocessing, react 19. Copy `~/.claude/skills/cartoon-3d-short/templates/{bridge,scripts,audio}` into it (the reusable look: toon.ts characters, ink, lens blur, grade, cardshade). Set `REMOTION_TMP`/TEMP to a big drive (each render bundle ~1.3 GB).
- Ask the user where the project folder goes (keep it out of OneDrive: node_modules + renders sync).

## Pipeline
1. **Topic and facts.** One surprising TRUE story with a visual cause and effect. Verify with WebSearch; write `SCRIPT.md` with facts and source links, then the script: hook in 3 s, setting, escalating action, snap, a deadpan "Luckily... / Unluckily..." line, one everyday analogy, consequence, a twist that loops to the hook. About 3 words/s for the ElevenLabs voice (it is slow: plan 230 words, expect 75-95 s raw). Mark fiction/jokes as fiction in the script. **Get the user's approval.**
2. **Voice.** Write `voice/voice_script.txt` (clean text, no headings). The user generates the audio (ElevenLabs "deep story voice" worked) and gives the file. Never enter keys or log in for them.
3. **Timings.** `python scripts/pipeline.py ...` step 1-2 (silence trim + atempo 1.10, Whisper `small.en` -> `voice/words.json`). Print sentence start times; shots are cut to them.
4. **Scenes (<= 5) and shot list.** Copy `templates/cooper/` to `src/videos/<name>/`: `story.ts` (SHOTS: seconds, scene, camera p0/l0 -> p1/l1, fov, DOF, cast), `scenes.ts` (builders from boxes/cylinders/canvas signs), `world.ts` (moods, cast outfits, per-scene animation), `Cooper.tsx` (post chain). Register the composition in `src/Root.tsx`. Rewrite scenes/cast for the new story; keep the engine.
   - Cards: `bodyFront` modes stand/sit/stroll/fall; a seated card needs y ~ +0.4 so its head clears the seat back. Keep sight-lines clear (gap rows, no props in front of faces).
5. **Look checks.** `COMP=<Comp> node scripts/bridge-stills.mjs out/c1/s_ <frames> 0.4` for the middle frame of every shot, tile into a contact sheet with ffmpeg xstack, look at it, fix hidden characters, tight crops, empty frames. Repeat until every shot reads.
6. **Finish.** `python ~/.claude/skills/animated-story-short/scripts/pipeline.py --project . --comp <Comp> --voice voice/voice_raw.mp3 --mix audio/<name>_mix.py --name <name>` (render in background, 10-20 min; do not poll). Sound: copy `templates/audio/story_mix.py`, retime its events to the new story (beds per scene, stings on story beats, thunder/coin/etc.), it ducks under the voice and is loudnormed to -14 LUFS.
7. **Deliver.** Send `out/<name>_final.mp4` and `SCRIPT.md`. Report honestly what was only checked by stills.

## Gotchas
- ElevenLabs voice runs ~2.5 words/s: over 90 s with the first script. Trim pauses/speed 1.1x or regenerate with the speed slider at 1.15-1.2.
- PyAV clash: faster-whisper must get a float32 array decoded by ffmpeg (done in `make_words.py`).
- Run long renders with `run_in_background`; `nohup ... &` dies with the shell.
- `lam()` materials are two-tone and need a sun DirectionalLight with castShadow; interior scenes need `MOODS` in world.ts.
- Don't put the project inside OneDrive.
