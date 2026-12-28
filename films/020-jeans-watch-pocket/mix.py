# Mix: voice (am_michael, voice/v1..v8.wav) over a soft bed, cut ticks, a lift whoosh, a nozzle click, paper rustle, gauge ticks and the closing stamp tone. Output: out/mix.wav (24 kHz).
import numpy as np, json, soundfile as sf, os
from scipy.signal import butter, lfilter
SR = 24000
dur = json.load(open('voice/dur.json'))
N8 = 8
S = [0.1]
for k in range(1, N8): S.append(S[-1] + dur['v%d' % k] + 0.10)
END = S[N8 - 1] + dur['v%d' % N8] + 0.35
N = int(END * SR); rng = np.random.default_rng(19)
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
ticks = np.zeros(N)
for k in range(4): ticks += tone(S[1] + 1.6 + k * 0.5, 1500, 0.05, 0.3, 90)
whoosh = noise(S[1] + 0.7, 0.9, 300, 2500, 0.45, lambda q: np.sin(np.pi * q) ** 2)
land = tone(S[3] + 1.9, 90, 0.35, 0.6, 12)
click = tone(S[4] + 0.4, 900, 0.1, 0.5, 40) + tone(S[4] + 0.42, 2200, 0.05, 0.3, 90) + tone(S[4] + 3.0, 1000, 0.08, 0.45, 50) + tone(S[4] + 3.5, 1000, 0.08, 0.45, 50) + tone(S[4] + 4.2, 1000, 0.08, 0.45, 50) + tone(S[4] + 4.6, 1000, 0.08, 0.45, 50)
rustle = noise(S[3] + 2.0, 0.5, 2500, 8000, 0.25, lambda q: np.exp(-q * 4))
pen = np.zeros(N)
for k in range(3): pen += noise(S[5] + 0.3 + k * 0.3, 0.12, 1500, 6000, 0.35, lambda q: np.exp(-q * 8))
pop = tone(S[5] + 1.7, 1200, 0.1, 0.35, 60) + tone(S[6] + 1.5, 1300, 0.08, 0.35, 70) + tone(S[6] + 1.8, 1100, 0.08, 0.35, 70) + tone(S[6] + 2.6, 400, 0.25, 0.4, 14)
stamp = tone(S[7] + 0.15, 196, 0.5, 0.6)
sfx = cuts + ticks + whoosh + land + click + rustle + pen + pop + stamp
v_env = np.convolve(np.abs(voice), np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same'); duck = 1 - 0.6 * np.clip(v_env * 10, 0, 1)
mix = voice * 0.9 + bed * duck + sfx * 0.3 * (0.6 + 0.4 * duck)
mix /= max(1e-6, np.abs(mix).max()) / 0.9
os.makedirs('out', exist_ok=True)
sf.write('out/mix.wav', mix, SR)
print('END', round(END, 3), 'samples', len(mix))
