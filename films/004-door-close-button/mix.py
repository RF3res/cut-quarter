import numpy as np, json, soundfile as sf
from scipy.signal import butter, lfilter
SR=24000
dur=json.load(open('voice/dur.json'))
S=[0.1]
for k in range(1,10): S.append(S[-1]+dur['v%d'%k]+0.10)
END=S[9]+dur['v10']+0.35
TB=[0,S[1],S[2]+2.0]+S[3:10]+[END]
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
for t in TB[1:-1]: sfx+=tone(t,1800,0.03,0.25,200)
sfx+=noise(TB[1]+0.05,0.85,200,1400,0.7,swell=True)                      # wall lifts away
for k in range(3): sfx+=tone(TB[3]+0.45+k,1200,0.05,0.35,90)             # countdown ticks
TP=TB[4]+0.75
for t in (TP,TP+0.7,TP+1.4,TB[7]+0.55,TB[8]+0.7): sfx+=noise(t,0.07,1500,5000,1.1)+tone(t,240,0.08,0.4,50)
T_OFF=TB[5]+1.05; sfx+=noise(T_OFF,0.12,700,3500,1.4)+tone(T_OFF,110,0.2,0.5,20)
T_KEY=TB[6]+0.95; sfx+=noise(T_KEY-0.3,0.12,2500,7000,0.8)+noise(T_KEY,0.1,1000,4000,1.2)+tone(T_KEY+0.05,660,0.5,0.25,6)
sfx+=noise(TB[7]+0.55,1.9,120,700,0.35,swell=True)+noise(TB[7]+2.45,0.6,120,900,0.4,swell=True)   # doors close, reopen
sfx+=noise(TB[8]+0.7,1.0,120,800,0.4,swell=True)+tone(TB[8]+1.75,880,0.8,0.25,4)+tone(TB[8]+1.9,1109,0.8,0.18,4)
sfx+=tone(TB[9]+1.2,196,0.5,0.6,3.5)
v_env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.6*np.clip(v_env*10,0,1)
mix=voice*0.9+bed*0.18*duck+sfx*0.3*(0.6+0.4*duck)
mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('out/mix.wav',mix,SR)
print(END)
