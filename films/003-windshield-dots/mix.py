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
T_LIFT=S[2]+0.3; T_HIT=S[3]+0.2; T_FRIT=S[3]+2.2; T_GRIP=S[4]+0.2; T_BEND=S[6]; T_DOTS=S[7]+0.35
cuts=np.zeros(N)
for t in S[1:]:
    n=int(0.03*SR); tt=np.arange(n)/SR; a=int(t*SR); cuts[a:a+n]+=np.sin(2*np.pi*1800*tt)*np.exp(-tt*200)*0.25
def sweep(t,d,f0,f1,amp):
    n=int(d*SR); tt=np.arange(n)/SR; ph=2*np.pi*(f0*tt+(f1-f0)*tt*tt/(2*d)); y=np.sin(ph)*np.sin(np.pi*tt/d)*amp
    out=np.zeros(N); a=int(t*SR); out[a:a+n]=y[:N-a]; return out
lift=burst(T_LIFT,0.8,300,2500,0.5)+sweep(T_LIFT,0.9,180,420,0.25)
zap=burst(T_HIT,1.2,2000,7000,0.5)
thunk=tone(T_FRIT,110,0.5,0.7,7)+burst(T_FRIT,0.15,300,1500,0.8)
grip=burst(T_GRIP,0.12,600,3000,0.9)
heat=sweep(S[5],2.0,200,520,0.18)
creak=sweep(T_BEND,1.2,220,90,0.35)+burst(T_BEND,1.0,300,1200,0.25)
soft=tone(T_DOTS,392,0.9,0.3)+tone(T_DOTS+0.12,494,0.9,0.3)+tone(T_DOTS+0.24,659,1.0,0.3)
stamp=tone(S[9]+0.15,196,0.5,0.6)
sfx=cuts+lift+zap+thunk+grip+heat+creak+soft+stamp
bed*=0.18
v_env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.6*np.clip(v_env*10,0,1)
mix=voice*0.9+bed*duck+sfx*0.3*(0.6+0.4*duck)
mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('out/mix.wav',mix,SR)
print(END)
