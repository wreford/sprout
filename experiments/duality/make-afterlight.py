"""Afterlight, an original instrumental: soft electric piano, glass tones,
warm pads, understated bass and breath-like percussion. No formant voices."""
from pathlib import Path
import json, math, wave, subprocess
import numpy as np
SR=44100; BPM=86; beat=60/BPM; duration=48*beat+2.0
n=int(round(duration*SR)); mix=np.zeros((n,2),dtype=np.float64)
rng=np.random.default_rng(4208)
def hz(m):return 440*2**((m-69)/12)
def embed(s,start,pan=0,level=1):
 i=int(start*SR);j=min(n,i+len(s));s=s[:j-i]*level
 mix[i:j,0]+=s*math.sqrt((1-pan)/2);mix[i:j,1]+=s*math.sqrt((1+pan)/2)
def env(t,d,a=.018,r=.25):return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(d-t)/r))
def key(m,start,d=2.1,pan=0,level=.08):
 t=np.arange(int(d*SR))/SR;f=hz(m);p=2*np.pi*f*t
 s=np.sin(p)*np.exp(-t*.95)+.21*np.sin(p*2.002+.2)*np.exp(-t*2.6)+.08*np.sin(p*3.008+.4)*np.exp(-t*5)
 s*=np.minimum(1,t/.014)*np.minimum(1,(d-t)/.3)
 embed(s,start,pan,level)
def pad(m,start,d,pan):
 t=np.arange(int(d*SR))/SR;f=hz(m);p=2*np.pi*f*t
 s=(np.sin(p)+.28*np.sin(2*np.pi*f*1.0018*t+1)+.09*np.sin(p*2))*env(t,d,.7,1.0)*(.9+.1*np.sin(t*.9+m))
 embed(s,start,pan,.045)
def bass(m,start,d):
 t=np.arange(int(d*SR))/SR;p=2*np.pi*hz(m)*t
 embed((np.sin(p)+.06*np.sin(p*2))*env(t,d,.1,.35),start,0,.07)
def softpulse(start,pan=0):
 t=np.arange(int(.24*SR))/SR;s=np.sin(2*np.pi*(44*t+23*(1-np.exp(-t*19))/19))*np.exp(-t*19)*np.minimum(1,t/.009)
 embed(s,start,pan,.04)
def brush(start,pan):
 t=np.arange(int(.18*SR))/SR;x=rng.normal(0,1,len(t));x[1:]-=x[:-1].copy()
 embed(x*np.exp(-t*24)*np.minimum(1,t/.015),start,pan,.0035)
chords=[([50,57,60,64],38),([46,53,57,62],34),([48,55,60,64],36),([45,52,55,60],33),([43,50,53,57],43),([46,53,57,62],34),([45,50,53,64],45),([48,55,60,64],36),([50,57,60,64],38),([46,53,57,62],34),([48,55,59,64],36),([50,57,60,65],38)]
for i,(ch,root) in enumerate(chords):
 b=i*4
 for j,m in enumerate(ch):pad(m,b*beat,4*beat+.5,[-.68,.65,-.34,.35][j])
 bass(root,b*beat,3.8*beat)
 for j,q in enumerate([0,1.25,2.5,3.25]):
  key(ch[(j+i)%len(ch)]+12,(b+q)*beat,pan=(-.44 if j%2==0 else .42),level=.058)
 if 2<=i<=9:
  softpulse(b*beat);softpulse((b+2.5)*beat);brush((b+1.5)*beat,-.5);brush((b+3.5)*beat,.5)
# A quiet original lead, played by keys instead of synthetic singing.
lead=[(4,69),(5.5,72),(7,74),(8,70),(10,69),(12,67),(14,65),(15.5,67),(16,69),(17.5,74),(19,72),(20,70),(22,69),(24,72),(26,76),(28,74),(29.5,72),(31,69),(32,70),(34,74),(36,76),(38,72),(40,69),(42,67),(44,65),(46,62)]
for i,(b,m) in enumerate(lead):
 key(m,b*beat,2.5,pan=.12 if i%2 else -.15,level=.10)
 if i%3==0:key(m+12,b*beat+.018,1.8,pan=.5,level=.018)
dry=mix.copy()
for s,level in [(.16,.09),(.31,.055),(.47,.035),(.71,.018)]:
 k=int(SR*s);mix[k:,0]+=dry[:-k,1]*level;mix[k:,1]+=dry[:-k,0]*level
fade=np.ones(n);fade[:int(.6*SR)]=np.linspace(0,1,int(.6*SR));fade[-int(1.8*SR):]=np.linspace(1,0,int(1.8*SR));mix*=fade[:,None]
mix=np.tanh(mix*1.08);mix*=.82/max(.01,np.abs(mix).max())
with wave.open('/tmp/afterlight.wav','wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
subprocess.check_call(['ffmpeg','-y','-hide_banner','-loglevel','error','-i','/tmp/afterlight.wav','-c:a','libmp3lame','-b:a','192k','afterlight.mp3'])
cues=[(0,0),(4,8),(8,0),(12,9),(16,0),(20,10),(24,8),(28,1),(32,0),(36,8),(40,11),(44,0)]
Path('performance.json').write_text(json.dumps({'title':'Afterlight','original':True,'duration':round(n/SR,3),'bpm':BPM,'cues':[{'start':round(b*beat,3),'pose':k} for b,k in cues],'voice':'none; instrumental'},separators=(',',':')))
print('Afterlight',round(n/SR,3),'seconds; RMS',round(float(np.sqrt(np.mean(mix**2))),4),'peak',round(float(np.abs(mix).max()),3))
