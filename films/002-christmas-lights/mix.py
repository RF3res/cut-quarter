import numpy as np, json, soundfile as sf, subprocess, re
SR=24000
dur=json.load(open('voice/dur.json'))
S=[0.1]
for k in range(1,10): S.append(S[-1]+dur['v%d'%k]+0.10)
END=S[9]+dur['v10']+0.35
N=int(END*SR); rng=np.random.default_rng(3)
voice=np.zeros(N)
for i in range(10):
    x,sr=sf.read('voice/v%d.wav'%(i+1)); 
    if x.ndim>1: x=x.mean(1)
    if sr!=SR:
        idx=np.linspace(0,len(x)-1,int(len(x)*SR/sr)); x=np.interp(idx,np.arange(len(x)),x)
    a=int(S[i]*SR); voice[a:a+len(x)]+=x[:N-a]
def env(n,a=0.005,r=0.05):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    e[:na]=np.linspace(0,1,na); e[-nr:]=np.linspace(1,0,nr); return e
bed=np.zeros(N)
# soft pizzicato bed: pentatonic, one note every 0.5 s
notes=[261.6,293.7,329.6,392.0,440.0,392.0,329.6,293.7]
for k,t in enumerate(np.arange(0.2,END-0.8,0.5)):
    f=notes[k%8]; n=int(0.35*SR); tt=np.arange(n)/SR
    y=(np.sin(2*np.pi*f*tt)+.3*np.sin(2*np.pi*2*f*tt))*np.exp(-tt*9)
    a=int(t*SR); bed[a:a+n]+=y[:N-a]*0.5

from scipy.signal import butter,lfilter
def tone(t,f,d=0.9,amp=0.4,dec=3.5):
    n=int(d*SR); tt=np.arange(n)/SR; y=np.sin(2*np.pi*f*tt)*np.exp(-tt*dec)*amp
    out=np.zeros(N); a=int(t*SR); out[a:a+n]=y[:N-a]; return out
def burst(t,d,f0,f1,amp):
    n=int(d*SR); x=rng.normal(0,1,n); out=np.zeros(N); a=int(t*SR)
    k=np.linspace(0,1,n); bb,aa=butter(2,[f0/(SR/2),f1/(SR/2)],'band'); y=lfilter(bb,aa,x)*np.exp(-k*5)*amp
    out[a:a+n]=y[:N-a]; return out
T_SNAP=S[2]+1.15; T_SNAP2=S[5]+1.35; T_BREAK=S[6]+0.8; T_RELIT=S[7]+0.15
cuts=np.zeros(N)
for t in S[1:]:
    n=int(0.03*SR); tt=np.arange(n)/SR; a=int(t*SR); cuts[a:a+n]+=np.sin(2*np.pi*1800*tt)*np.exp(-tt*200)*0.25
snap=burst(T_SNAP,0.25,1500,6000,1.4)+burst(T_SNAP2,0.25,1500,6000,1.4)
zap=burst(T_BREAK,0.5,800,5000,1.6)+tone(T_BREAK,90,0.4,0.5,6)
# a soft "power down" whoosh and a warm "power up" rise
down=np.zeros(N); a=int(T_SNAP*SR); n=int(0.6*SR); tt=np.arange(n)/SR; down[a:a+n]=np.sin(2*np.pi*(400-300*tt/0.6)*tt)*np.exp(-tt*5)*0.4
up=tone(T_RELIT,330,0.8,0.3)+tone(T_RELIT+0.12,392,0.8,0.3)+tone(T_RELIT+0.24,523,0.9,0.3)
stamp=tone(S[9]+0.15,196,0.5,0.6)
# faint mains hum while the loop is closed
tt=np.arange(N)/SR; hum=(np.sin(2*np.pi*100*tt)*0.5+np.sin(2*np.pi*200*tt)*0.2)*0.05
closed=((tt<T_SNAP)|((tt>=T_RELIT)&(tt<S[9]))|(tt>=S[9])).astype(float); closed=np.convolve(closed,np.ones(1200)/1200,'same'); hum*=closed
bed*=0.18
sfx=cuts+snap+zap+down+up+stamp+hum
v_env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.6*np.clip(v_env*10,0,1)
mix=voice*0.9+bed*duck+sfx*0.3*(0.6+0.4*duck)
mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('out/mix.wav',mix,SR)
print(END)
