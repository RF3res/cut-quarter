import numpy as np, json, soundfile as sf, subprocess, re
SR=24000
dur=json.load(open('voice/dur.json'))
src=open('film.js').read()
S=[0.1]
for k in range(1,10): S.append(S[-1]+dur['v%d'%k]+0.15)
END=S[9]+dur['v10']+0.4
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
# rail-joint ticks
ticks=np.zeros(N)
for s in np.arange(0,9*END,12):
    t=s/9; a=int(t*SR); n=int(0.06*SR); tt=np.arange(n)/SR
    y=np.sin(2*np.pi*140*tt)*np.exp(-tt*70)+rng.normal(0,.2,n)*np.exp(-tt*90)
    ticks[a:a+n]+=y[:N-a]*0.5
# grind during the flat wheel, silence before it
t0=50/9+1.6; t1=S[5]+0.2; a=int(t0*SR); b=int(t1*SR); n=b-a
nz=rng.normal(0,1,n); 
from scipy.signal import butter,lfilter
bb,aa=butter(2,[500/(SR/2),1800/(SR/2)],'band'); g=lfilter(bb,aa,nz)*np.abs(np.sin(2*np.pi*11*np.arange(n)/SR))
g*=np.minimum(1,np.arange(n)/(0.3*SR))*np.minimum(1,(n-np.arange(n))/(0.15*SR))
grind=np.zeros(N); grind[a:b]=g*0.5
bed[a-int(0.5*SR):a]*=np.linspace(1,0.1,int(0.5*SR))
# settle note + stamp
def tone(t,f,d=0.9,amp=0.4):
    n=int(d*SR); tt=np.arange(n)/SR; y=np.sin(2*np.pi*f*tt)*np.exp(-tt*3.5)*amp
    out=np.zeros(N); a=int(t*SR); out[a:a+n]=y[:N-a]; return out
settle=tone(S[5]+0.85+2.2,523.3)+tone(S[5]+0.85+2.2,659.3,amp=.25)
stamp=tone(S[9]+0.15,196,0.5,0.6)
def noise_sweep(t,d,f0,f1,amp):
    n=int(d*SR); x=rng.normal(0,1,n); out=np.zeros(N); a=int(t*SR)
    k=np.linspace(0,1,n); bb,aa=butter(2,[f0/(SR/2),f1/(SR/2)],'band'); y=lfilter(bb,aa,x)*np.sin(np.pi*k)**2*amp
    out[a:a+n]=y[:N-a]; return out
# body lifts off, lands with a clunk; a soft click on every cut
lift=noise_sweep(S[1]+0.25,1.0,300,2500,1.2)
land=tone(S[8]+0.72,70,0.5,1.0)+tone(S[8]+0.72,140,0.25,0.4)+noise_sweep(S[8]+0.5,0.3,200,1200,0.8)
cuts=np.zeros(N)
for t in [S[1],S[2],S[3],S[4],S[5],S[6],S[6]+3.6,S[7],S[8],S[9]]:
    n=int(0.03*SR); tt=np.arange(n)/SR; a=int(t*SR); cuts[a:a+n]+=np.sin(2*np.pi*1800*tt)*np.exp(-tt*200)*0.25
sfx=ticks*0.5+grind+settle+stamp+lift+land+cuts
bed*=0.18
mix=voice*0.9+bed+sfx*0.35
# duck bed under voice
v_env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same'); duck=1-0.6*np.clip(v_env*10,0,1)
mix=voice*0.9+bed*duck+sfx*0.3*(0.6+0.4*duck)
mix/=max(1e-6,np.abs(mix).max())/0.9
sf.write('out/mix.wav',mix,SR)
print(END)
