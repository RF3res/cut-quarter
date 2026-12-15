import numpy as np, json, soundfile as sf
from scipy.signal import butter, lfilter
SR=24000
dur=json.load(open('voice/dur.json'))
S=[0.1]
for k in range(1,10): S.append(S[-1]+dur['v%d'%k]+0.10)
END=S[9]+dur['v10']+0.35
N=int(END*SR); rng=np.random.default_rng(4)
voice=np.zeros(N)
for i in range(10):
    x,sr=sf.read('voice/v%d.wav'%(i+1))
    if x.ndim>1: x=x.mean(1)
    if sr!=SR: x=np.interp(np.linspace(0,len(x)-1,int(len(x)*SR/sr)),np.arange(len(x)),x)
    a=int(S[i]*SR); voice[a:a+len(x)]+=x[:N-a]
def put(o,t,y):
    a=int(t*SR); o[a:a+len(y)]+=y[:N-a]
def tone(t,f,d,amp,dec):
    o=np.zeros(N); tt=np.arange(int(d*SR))/SR; put(o,t,np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*amp); return o
def noise(t,d,f0,f1,amp,dec=5,swell=False):
    o=np.zeros(N); n=int(d*SR); k=np.linspace(0,1,n); b,a=butter(2,[f0/(SR/2),f1/(SR/2)],'band')
    y=lfilter(b,a,rng.normal(0,1,n))*(np.sin(np.pi*k) if swell else np.exp(-k*dec))*amp; put(o,t,y); return o
bed=np.zeros(N)
notes=[261.6,329.6,392.0,329.6,293.7,349.2,440.0,349.2]
for k,t in enumerate(np.arange(0.2,END-0.8,0.5)):
    f=notes[k%8]; tt=np.arange(int(0.35*SR))/SR
    put(bed,t,(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt))*np.exp(-tt*9)*0.5)
sfx=np.zeros(N)
S_=S
TB1,TB2,TB3,TB4,TB5,TB6=S[1],S[3],S[5],S[6],S[7],S[8]
for t in [S[1],S[3],S[5],S[6],S[7],S[8]]: sfx+=tone(t,1800,0.03,0.25,200)
sfx+=noise(TB1+0.15,1.2,200,1400,0.6,swell=True)                         # panes pull apart
sfx+=noise(TB3+0.1,2.2,300,2000,0.4,swell=True)                          # pressure flows
sfx+=tone(TB4+0.5,150,0.4,0.6,7)+tone(TB4+0.5,300,0.3,0.3,9)             # load lands on outer pane
sfx+=tone(TB4+2.0,520,0.4,0.45,6)+tone(TB4+2.0,780,0.3,0.25,8)           # middle pane = backup
sfx+=noise(TB5+0.1,2.5,1500,5000,0.2,swell=True)                         # moisture drifts out
sfx+=noise(S[9]+0.35,0.15,200,1000,0.5,swell=True)+tone(S[9]+0.55,120,0.25,0.6,16)+tone(S[9]+0.7,196,0.5,0.55,3.5)  # stamp
v_env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.6*np.clip(v_env*10,0,1)
mix=voice*0.9+bed*0.18*duck+sfx*0.3*(0.6+0.4*duck)
mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('out/mix.wav',mix,SR)
print(END)
