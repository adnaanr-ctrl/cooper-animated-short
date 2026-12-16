# usage: python scripts/make_words.py voice/voice.wav voice/words.json
import json, sys, subprocess
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
# decode with ffmpeg (avoids a PyAV version clash)
raw = subprocess.run(["ffmpeg","-v","error","-i",src,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
m = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, info = m.transcribe(audio, word_timestamps=True, language="en", vad_filter=False,
                          initial_prompt="D.B. Cooper, Loki, Thor, FBI, Seattle, Mexico, Marvel, Washington, Thanksgiving.")
words = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
json.dump({"duration": round(len(audio)/16000, 3), "words": words}, open(out, "w"), indent=1)
print(len(words), "words,", len(audio)/16000, "s")
print(" ".join(w["w"] for w in words))
