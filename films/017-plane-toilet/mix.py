# Mix: voice (am_michael, voice/v1..v9.wav) over a soft bed, cut ticks, a button click, a valve thump and flush roar, pump hum and the closing stamp tone. Output: out/mix.wav (24 kHz).
import numpy as np, json, soundfile as sf, os
from scipy.signal import butter, lfilter
SR = 24000
dur = json.load(open('voice/dur.json'))
S = [0.1]
for k in range(1, 9): S.append(S[-1] + dur['v%d' % k] + 0.10)
END = S[8] + dur['v9'] + 0.35
N = int(END * SR); rng = np.random.default_rng(17)
voice = np.zeros(N)
for i in range(9):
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
click = tone(S[3] + 0.5, 900, 0.1, 0.45, 45)
thump = tone(S[3] + 1.2, 120, 0.4, 0.6, 10)
roar = noise(S[4] + 0.25, 1.6, 250, 3200, 1.6, lambda k: np.minimum(1, k * 12) * np.exp(-k * 2.2))
hum = np.zeros(N); a = int(S[5] * SR); b = int((S[5] + dur['v6']) * SR); tt = np.arange(b - a) / SR
hum[a:b] = (np.sin(2 * np.pi * 90 * tt) + .5 * np.sin(2 * np.pi * 180 * tt)) * 0.12 * np.minimum(1, tt * 4)
stamp = tone(S[8] + 0.15, 196, 0.5, 0.6)
sfx = cuts + click + thump + roar + hum + stamp
v_env = np.convolve(np.abs(voice), np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same'); duck = 1 - 0.6 * np.clip(v_env * 10, 0, 1)
mix = voice * 0.9 + bed * duck + sfx * 0.3 * (0.6 + 0.4 * duck)
mix /= max(1e-6, np.abs(mix).max()) / 0.9
os.makedirs('out', exist_ok=True)
sf.write('out/mix.wav', mix, SR)
print('END', round(END, 3), 'samples', len(mix))
