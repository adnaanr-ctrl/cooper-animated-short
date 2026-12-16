#!/usr/bin/env python3
"""End-to-end finisher for an animated story short (Remotion project from the cartoon-3d-short skill).
usage: python pipeline.py --project <dir> --comp CooperShort --voice voice/voice_raw.mp3 [--speed 1.10] [--mix audio/cooper_mix.py] [--name cooper] [--skip-render]
Steps: 1 tighten + speed the narration -> voice/voice.wav   2 Whisper word timings -> voice/words.json
       3 render the silent video (Remotion CLI)             4 synthesise sound bed + mix under the voice (story mix script)
       5 loudness-normalise and mux -> out/<name>_final.mp4
The story-specific parts (story.ts shots, scenes.ts, the mix script) are written per story; see SKILL.md."""
import argparse, os, subprocess, sys, shutil
ap = argparse.ArgumentParser()
ap.add_argument("--project", default="."); ap.add_argument("--comp", required=True); ap.add_argument("--voice", required=True)
ap.add_argument("--speed", default="1.10"); ap.add_argument("--mix", default=None); ap.add_argument("--name", default="short")
ap.add_argument("--skip-render", action="store_true"); ap.add_argument("--chrome", default="C:/Program Files/Google/Chrome/Application/chrome.exe")
ap.add_argument("--tmp", default="C:/remotion-tmp"); ap.add_argument("--concurrency", default="3")
a = ap.parse_args(); os.chdir(a.project); os.makedirs("out", exist_ok=True); os.makedirs(a.tmp, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
def run(cmd, **kw):
    print(">>", " ".join(cmd), flush=True); subprocess.run(cmd, check=True, **kw)
print("[1/5] narration"); run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.voice, "-af",
    f"silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-35dB:stop_silence=0.14,atempo={a.speed}", "-ar", "48000", "-ac", "1", "voice/voice.wav"])
print("[2/5] word timings"); run([sys.executable, os.path.join(here, "make_words.py") if not os.path.exists("scripts/make_words.py") else "scripts/make_words.py", "voice/voice.wav", "voice/words.json"])
silent = f"out/{a.name}_silent.mp4"
if not a.skip_render:
    print("[3/5] render (10-20 min)"); env = dict(os.environ, TEMP=a.tmp, TMP=a.tmp)
    run(["npx", "remotion", "render", "src/index.ts", a.comp, silent, "--codec", "h264", "--crf", "18", "--gl=angle", "--browser-executable", a.chrome,
         "--concurrency", a.concurrency, "--log=error"], env=env, shell=(os.name == "nt"))
print("[4/5] sound"); audio = f"out/{a.name}_audio.wav"
if a.mix: run([sys.executable, a.mix, f"out/{a.name}_audio_raw.wav"]); run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"out/{a.name}_audio_raw.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", audio])
else: run(["ffmpeg", "-y", "-loglevel", "error", "-i", "voice/voice.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", audio])
print("[5/5] mux"); final = f"out/{a.name}_final.mp4"
run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", audio, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", final])
print("DONE", final)
