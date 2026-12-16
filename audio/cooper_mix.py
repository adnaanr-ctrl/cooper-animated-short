# Synthesised sound bed + SFX for the Cooper short, mixed under voice/voice.wav. usage: python audio/cooper_mix.py out/cooper_audio.wav
import sys, wave, numpy as np
SR = 48000; DUR = 77.8
N = int(SR * DUR); rng = np.random.default_rng(7)
def t_(a, b): return np.arange(int(a * SR), min(N, int(b * SR))) / SR
def put(x, a, sig, g=1.0):
    i = int(a * SR); j = min(N, i + len(sig)); x[i:j] += g * sig[: j - i]
def lp(x, fc):  # one-pole low-pass
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for k in range(len(x)): s = (1 - a) * x[k] + a * s; y[k] = s
    return y
def noise(n): return rng.standard_normal(n)
def env(n, att, rel):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] = np.linspace(1, 0, r)
    return e
def fade(a, b, f=0.6):  # window gain for a bed between a and b seconds
    t = np.arange(N) / SR; return np.clip((t - a) / f, 0, 1) * np.clip((b - t) / f, 0, 1)
mix = np.zeros(N)
nz = noise(N)
bed_lo = lp(nz, 220) * 9; bed_mid = lp(nz, 900) * 3; bed_hi = lp(nz, 6000) * 0.8
# office hum, cabin engine, airfield wind, sky wind+rain, lake night, day bank
mix += 0.05 * np.sin(2 * np.pi * 60 * np.arange(N) / SR) * (fade(0, 5.8) + fade(55.4, 77.7))
mix += 0.16 * bed_lo * (fade(5.8, 23.8) + fade(27.7, 30.3) + fade(73.6, 77.7)) + 0.03 * bed_mid * fade(5.8, 30.3)
mix += 0.07 * bed_mid * fade(23.8, 27.7) + 0.05 * bed_hi * fade(23.8, 27.7)
mix += 0.12 * bed_mid * fade(32.6, 39.1) + 0.10 * bed_hi * fade(32.6, 39.1)
mix += 0.05 * bed_lo * fade(39.1, 48.1) + 0.06 * bed_hi * fade(45.6, 48.1)
mix += 0.03 * bed_mid * fade(48.1, 55.4)
# plane fly-in whoosh (23.8) and take-off roar (30.3 -> 32.6)
w = lp(noise(int(2.0 * SR)), 1200) * 14 * np.sin(np.linspace(0, np.pi, int(2.0 * SR))) ** 2; put(mix, 23.6, w, 0.5)
r = lp(noise(int(2.4 * SR)), 700) * 12 * np.linspace(0.1, 1, int(2.4 * SR)) ** 2; put(mix, 30.3, r, 0.7)
# the jump: gust + falling whoosh
g = lp(noise(int(1.6 * SR)), 2500) * 10 * env(int(1.6 * SR), 0.05, 1.2); put(mix, 37.6, g, 0.45)
# comedy and story stings
def tone(f, d, vib=0.0, dec=6.0):
    tt = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * tt + vib * np.sin(2 * np.pi * 5 * tt)) * np.exp(-dec * tt)
put(mix, 12.3, tone(220, 1.0, dec=3), 0.12)                              # name sting
put(mix, 16.98, tone(110, 0.9, dec=4), 0.2); put(mix, 16.98, tone(116, 0.9, dec=4), 0.2)      # "He has a bomb"
put(mix, 20.82, tone(98, 0.5, dec=8), 0.25)
for k, (a, f) in enumerate([(24.0, 330), (24.84, 392), (25.56, 440)]): put(mix, a, tone(f, 0.5, dec=7), 0.1)   # landing / money
put(mix, 44.9, tone(1760, 1.2, dec=5), 0.18); put(mix, 44.9, tone(2637, 1.0, dec=6), 0.1)   # the coin
sp = lp(noise(int(0.6 * SR)), 3000) * 10 * env(int(0.6 * SR), 0.005, 0.5); put(mix, 45.0, sp, 0.3)
def thunder(a): d = int(2.4 * SR); put(mix, a, lp(noise(d), 160) * 28 * np.exp(-np.linspace(0, 6, d)), 0.8)
thunder(46.9); thunder(47.6)
for k, f in enumerate([523, 659, 784, 1047]): put(mix, 53.4 + k * 0.09, tone(f, 0.5, dec=6), 0.12)   # the money
put(mix, 57.0, lp(noise(int(0.25 * SR)), 300) * 20 * np.exp(-np.linspace(0, 9, int(0.25 * SR))), 0.7)  # file box thud
put(mix, 58.9, bed_hi[: int(0.6 * SR)] * 0.3 * env(int(0.6 * SR), 0.01, 0.4), 1.0)                       # TV static
put(mix, 67.9, tone(660, 0.35, dec=9), 0.14); put(mix, 67.9, tone(880, 0.5, dec=7), 0.1)                                     # the shrug ding
put(mix, 76.9, lp(noise(int(0.12 * SR)), 2500) * 12 * np.exp(-np.linspace(0, 8, int(0.12 * SR))), 0.4)   # parachute click
# soft pad (Am - F - C - G), 4 s per chord, under everything
pad = np.zeros(N); ch = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]
for k in range(int(DUR // 4) + 1):
    a = k * 4.0; d = int(4.3 * SR); tt = np.arange(d) / SR; s = sum(np.sin(2 * np.pi * f * tt) for f in ch[k % 4]) * env(d, 0.8, 1.2); put(pad, a, s, 0.012)
mix += pad * (0.4 + 0.6 * fade(0, 77.7, 2))
# voice on top
with wave.open("voice/voice.wav") as wv:
    v = np.frombuffer(wv.readframes(wv.getnframes()), dtype=np.int16).astype(np.float64) / 32768
vd = np.zeros(N); vd[: min(N, len(v))] = v[:N]
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.25            # keep the bed quiet
# duck the bed under the voice
envv = lp(np.abs(vd), 6); duck = 1 - 0.55 * np.clip(envv * 10, 0, 1)
out = vd * 0.95 + mix * duck
out = np.clip(out / max(1.0, np.max(np.abs(out)) / 0.95), -1, 1)
with wave.open(sys.argv[1], "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1], round(len(out) / SR, 1), "s")
