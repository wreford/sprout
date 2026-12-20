"""Original continuous field-documentary underscore (deterministic synthesis).
No sampled tracks, melodies, speech or third-party music. One timeline across all acts.
"""
from pathlib import Path
import numpy as np
from scipy import signal
import wave, subprocess, re, json, tempfile
ROOT=Path(__file__).resolve().parents[2]
LAB=ROOT / "2/lab"
scene=json.loads(re.search(r'id="audio-data">(.*?)</script>',(LAB / "one-shift-one-plan.html").read_text()).group(1))
D=sum(chapter["duration"] for chapter in scene.values())
SR=32000
N=round(D*SR)
rng=np.random.default_rng(41927)
# Float32 synthesis keeps the render modest in memory.
t=np.arange(N,dtype=np.float32)/SR
def smooth(x,a,b):
    z=np.clip((x-a)/(b-a),0,1)
    return z*z*(3-2*z)
def shaped_noise(low,high,seed):
    rng=np.random.default_rng(seed)
    n=rng.standard_normal(N,dtype=np.float32)
    sos=signal.butter(2,[low,high],fs=SR,btype='bandpass',output='sos')
    y=signal.sosfilt(sos.astype(np.float32),n).astype(np.float32)
    y/=np.sqrt(np.mean(y*y))
    return y
def osc(f,phase=0):
    return np.sin(np.float32(2*np.pi*f)*t+phase)
intro=smooth(t,0,8)
out=1-smooth(t,D-12,D)
rise=smooth(t,27,106)
urgency=smooth(t,98,176)*(1-.55*smooth(t,241,278))
breath=(.86+.14*osc(.035))
air=shaped_noise(90,900,2001)*(.012+.005*rise)*breath
roomL=shaped_noise(230,2400,2002)*.005
roomR=shaped_noise(230,2400,2003)*.005
# One quiet pedal with slow changes in spectral colour: no looping chord progression.
drone=(.030*osc(55.1)+.014*osc(82.4,.8)+.010*osc(110.4,1.4))*(1-.25*rise)
drone+=(.007*osc(164.8,.5)+.004*osc(165.4,1.0))*(.4+.6*smooth(t,60,132))*(.7+.3*osc(.025))
warm=osc(110.0,.35)*(.004+.004*urgency)
ambient=air+drone+warm
left=ambient+roomL
right=ambient+roomR
# Continuous tempo ramp from 68 to 94 bpm; no chapter-boundary timing resets.
# Kick is a muted low-body pulse, not a dance track; brushes/metal taps kept very soft.
beats=[];beat=10.
while beat<D-10:
    bpm=68+26*float(smooth(beat,30,160))
    beats.append(beat)
    beat+=60/bpm
for i,when in enumerate(beats):
    if when<25: continue
    strength=(.2+.8*float(smooth(when,32,110)))*(1-.60*float(smooth(when,244,278)))
    # sparse half-speed bass transient until the coordination sequence accelerates
    if i%2==0 or (when>110 and i%4==3):
        k0=round(when*SR);u=np.arange(round(.33*SR),dtype=np.float32)/SR
        env=(1-np.exp(-u*160))*np.exp(-u*12)
        ph=2*np.pi*(43*u+2.5*(1-np.exp(-u*18))/18)
        body=np.sin(ph)*env*(.10*strength)
        left[k0:k0+len(u)]+=body;right[k0:k0+len(u)]+=body
    if when>65 and i%4==2:
        k0=round((when+.12)*SR);u=np.arange(round(.12*SR),dtype=np.float32)/SR
        n=rng.standard_normal(len(u),dtype=np.float32)
        n=signal.sosfilt(signal.butter(2,[600,2200],fs=SR,btype='bandpass',output='sos'),n).astype(np.float32)
        f=(1-np.exp(-u*130))*np.exp(-u*40)
        tap=(n*.045+np.sin(2*np.pi*312*u)*.008)*f*strength
        left[k0:k0+len(u)]+=tap*.55;right[k0:k0+len(u)]+=tap*.9
    # Infrequent felt mechanical movement, no hi-hat pattern.
    if when>120 and i%8==5:
        k0=round((when+.26)*SR);u=np.arange(round(.29*SR),dtype=np.float32)/SR
        f=(1-np.exp(-u*50))*np.exp(-u*18)
        hum=(np.sin(2*np.pi*191*u)+.45*np.sin(2*np.pi*277*u+1))*f*.007*strength
        left[k0:k0+len(u)]+=hum;right[k0:k0+len(u)]+=hum*.45
envelope=intro*out
left*=envelope;right*=envelope
# Normalize the bed before applying the baked speech envelope.
rms=np.sqrt((np.mean(left**2)+np.mean(right**2))/2)
gain=10**(-26/20)/rms
peak=max(float(np.max(np.abs(left))),float(np.max(np.abs(right))))
gain=min(gain,10**(-10/20)/peak)
left*=gain;right*=gain
# Bake the score's dialogue ducking once. No runtime media-volume updates on
# Safari/iOS; exact cue times match the final narration timeline.
duck=np.full(N,.50,dtype=np.float32)
offset=0.
for _,chapter in sorted(scene.items()):
    for cue in chapter['cues']:
        first=offset+cue['start'];last=offset+cue['end']
        start=max(0,round((first-.25)*SR));end=min(N,round((last+.55)*SR))
        local=t[start:end]
        envelope=1-smooth(local,first-.25,first)
        envelope+=(smooth(local,last,last+.55))
        strength=.28+.22*np.clip(envelope,0,1)
        duck[start:end]=np.minimum(duck[start:end],strength)
    offset+=chapter['duration']
left*=duck;right*=duck
print(f'Baked cue ducking: {offset:.3f}s across {len(scene)} chapters, factor .28 speech/.50 pauses')
print(f'Duration {D}s, RMS {20*np.log10(rms*gain):.1f}dBFS, peak {20*np.log10(peak*gain):.1f}dBFS')
with tempfile.TemporaryDirectory() as tmp:
 wav=str(Path(tmp)/'score.wav')
 with wave.open(wav,'wb') as w:
     w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
     for i in range(0,N,SR*5):
         chunk=np.stack((left[i:i+SR*5],right[i:i+SR*5]),axis=1)
         w.writeframes((np.clip(chunk,-1,1)*32767).astype('<i2').tobytes())
 subprocess.run(['ffmpeg','-y','-hide_banner','-loglevel','error','-i',wav,'-c:a','libmp3lame','-b:a','80k','-ar','44100',str(LAB/'one-shift-audio/score.mp3')],check=True)
