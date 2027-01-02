# Mix: voice (am_michael, voice/v1..v8.wav) over a soft bed, cut ticks, a lift whoosh, a nozzle click, paper rustle, gauge ticks and the closing stamp tone. Output: out/mix.wav (24 kHz).
import numpy as np, json, soundfile as sf, os
from scipy.signal import butter, lfilter
SR = 24000
dur = json.load(open('voice/dur.json'))
N8 = 9
S = [0.1]
for k in range(1, N8): S.append(S[-1] + dur['v%d' % k] + 0.10)
END = S[N8 - 1] + dur['v%d' % N8] + 0.35
N = int(END * SR); rng = np.random.default_rng(22)
voice = np.zeros(N)
for i in range(N8):
    x, sr = sf.read('voice/v%d.wav' % (i + 1))
    if x.ndim > 1: x = x.mean(1)
    if sr != SR:
        idx = np.linspace(0, len(x) - 1, int(len(x) * SR / sr)); x = np.interp(idx, np.arange(len(x)), x)
    a = int(S[i] * SR); voice[a:a + len(x)] += x[:N - a]
bed = np.zeros(N)
notes = [196.0, 246.9, 293.7, 329.6, 293.7, 246.9]
for k, t in enumerate(np.arange(0.2, END - 0.8, 0.6)):
    f = notes[k % 6]; n = int(0.45 * SR); tt = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 2 * f * tt)) * np.exp(-tt * 7)
    a = int(t * SR); bed[a:a + n] += y[:N - a] * 0.5
bed *= 0.16
def tone(t, f, d=0.6, amp=0.4, dec=4.0):
    n = int(d * SR); tt = np.arange(n) / SR; y = np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec) * amp
    out = np.zeros(N); a = int(t * SR); out[a:a + n] = y[:N - a]; return out
def noise(t, d, f0, f1, amp, shape):
    n = int(d * SR); x = rng.normal(0, 1, n); out = np.zeros(N); a = int(t * SR)
    k = np.linspace(0, 1, n); bb, aa = butter(2, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); y = lfilter(bb, aa, x) * shape(k) * amp
    out[a:a + n] = y[:N - a]; return out
cuts = np.zeros(N)
for t in S[1:]:
    n = int(0.03 * SR); tt = np.arange(n) / SR; a = int(t * SR); cuts[a:a + n] += np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 200) * 0.25
# extra cuts inside line 4 (shot split) and line 5 (5-6 share one shot)
for t in [S[3] + 4.3]:
    n = int(0.03 * SR); tt = np.arange(n) / SR; a = int(t * SR); cuts[a:a + n] += np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 200) * 0.25
slide = noise(S[1] + 0.3, 2.6, 400, 2500, 0.10, lambda q: np.sin(q * np.pi))      # cap sliding into the tube
thunk = tone(S[1] + 2.9, 120, 0.3, 0.7, 12) + tone(S[1] + 2.9, 900, 0.05, 0.3, 90)  # cap lodges
hiss = noise(S[4] + 0.2, 1.6, 2500, 8000, 0.10, lambda q: np.sin(q * np.pi))        # air through the vent
ticks = sum(tone(S[5] + 0.3 + i * 0.5, 2200, 0.03, 0.2, 150) for i in range(4))     # clock ticks
pop = tone(S[6] + 0.7, 900, 0.05, 0.4, 80) + noise(S[6] + 0.7, 0.08, 600, 3000, 0.2, lambda q: np.exp(-q * 8))  # cap pops off
ping = tone(S[7] + 0.3, 1800, 0.25, 0.3, 14)
stamp = tone(S[8] + 0.15, 196, 0.5, 0.6)
sfx = cuts + slide + thunk + hiss + ticks + pop + ping + stamp
v_env = np.convolve(np.abs(voice), np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same'); duck = 1 - 0.6 * np.clip(v_env * 10, 0, 1)
mix = voice * 0.9 + bed * duck + sfx * 0.3 * (0.6 + 0.4 * duck)
mix /= max(1e-6, np.abs(mix).max()) / 0.9
os.makedirs('out', exist_ok=True)
sf.write('out/mix.wav', mix, SR)
print('END', round(END, 3), 'samples', len(mix))
