"""Original Chronicle soundtrack, synthesized with no recordings or borrowed melodies.
Render via Python + numpy, then ffmpeg -i theme.wav -b:a 112k theme.mp3.
"""
import numpy as np, wave
from pathlib import Path
R=44100
BPM=76
beat=60/BPM
bars=24
duration=bars*4*beat
n=round(duration*R)
mix=np.zeros((n,2),np.float64)
rng=np.random.default_rng(821)
def note(midi,start,beats,amp,kind='harp',pan=0):
    dur=beats*beat
    tail={'harp':1.15,'bow':.65,'flute':.44,'drum':.13,'bell':1.25}[kind]
    t=np.arange(round((dur+tail)*R))/R
    f=440*2**((midi-69)/12)
    phase=2*np.pi*f*t
    if kind=='harp':
        v=(np.sin(phase)+.28*np.sin(2*phase)*np.exp(-t/0.18)+.12*np.sin(3*phase)*np.exp(-t/.23)+.07*np.sin(5*phase)*np.exp(-t/.11))*np.exp(-t/(.18+dur*.29))
        e=np.minimum(1,t/.008)*np.maximum(0,1-(np.maximum(0,t-dur)/tail))
    elif kind=='bow':
        v=np.zeros(len(t))
        for h in range(1,7):
            v+=(np.sin(h*phase+.08*np.sin(2*np.pi*4.3*t)+.15*h)+.45*np.sin(h*phase*1.0017+.2*h))/(h**1.55)
        e=np.minimum(1,t/.46)*np.exp(-np.maximum(0,t-dur)/.19)
        v*=.78+.08*np.sin(2*np.pi*.32*t+.8*pan)
    elif kind=='flute':
        ph=phase+.07*np.sin(2*np.pi*5*t)
        v=np.sin(ph)+.22*np.sin(2*ph)+.075*np.sin(3*ph)+.018*rng.normal(size=len(t))
        e=np.minimum(1,t/.12)*np.exp(-np.maximum(0,t-dur)/.09)
    elif kind=='drum':
        v=np.sin(2*np.pi*(f*.6*t+f*.028*(1-np.exp(-t/0.04))))*np.exp(-t/0.11)+.065*rng.normal(size=len(t))*np.exp(-t/.048)
        e=np.minimum(t/.004,1)
    else:
        v=(np.sin(phase)+.37*np.sin(phase*2.01)+.13*np.sin(phase*3.53))*np.exp(-t/.43)
        e=np.minimum(1,t/.012)*np.maximum(0,1-(np.maximum(0,t-dur)/tail))
    sig=v*e*amp
    idx=(np.arange(len(t))+round(start*beat*R))%n
    mix[idx,0]+=sig*np.sqrt((1-pan)/2)
    mix[idx,1]+=sig*np.sqrt((1+pan)/2)
# A slow modal progression arranged as six four-bar statements, with changing voicing.
chords=[(43,55,58,62,67),(46,53,57,62,65),(41,53,56,60,65),(48,55,58,63,67),(43,55,58,62,69),(46,53,57,62,70),
        (41,53,56,60,68),(45,52,57,60,67),(43,55,58,62,65),(46,53,57,62,69),(48,55,60,63,67),(41,53,56,60,65),
        (39,51,55,58,65),(46,53,58,62,65),(41,53,57,60,67),(43,55,58,62,67),(43,55,58,62,69),(46,53,57,62,65),
        (41,53,56,60,65),(48,55,58,63,67),(39,51,55,58,67),(41,53,56,60,65),(46,53,57,62,65),(43,55,58,62,67)]
phrases=[[(0.5,74,1.4),(2.5,70,.75)],[(.0,72,.9),(1.6,69,1.8)],[(.4,68,1.4),(2.2,72,1.1)],[(1,67,2.4)],
         [(0.4,74,1),(1.8,77,1.6)],[(.3,76,.7),(1.4,72,2.1)],[(.2,75,1.2),(2,72,.85)],[(.7,69,2.3)],
         [(0.3,70,1.7),(2.7,74,.6)],[(.2,76,1.2),(2,74,1.4)],[(.1,75,1.5),(2.5,72,1)],[(.4,68,2.1)],
         [(0,67,1.5),(2,70,1.5)],[(.2,74,2.2)],[(.4,72,1.1),(2,69,1.2)],[(.2,67,2.5)],
         [(0.8,74,1.2),(2.4,77,.8)],[(.3,76,1.4),(2.4,70,1.1)],[(.3,68,1.7)],[(.8,72,1.9)],
         [(0,70,1.5),(2,67,1.4)],[(.2,68,1.7),(2.2,72,1.1)],[(.3,69,1.3),(1.9,65,1.5)],[(.4,67,2.5)]]
for b,ch in enumerate(chords):
    root,*tones=ch;start=b*4
    for j,m in enumerate([root,*tones[:3]]):
        note(m,start-.12+j*.035,4.15,.028 if j else .033,'bow',[-.7,-.4,.4,.7][j])
    for k,j in enumerate([0,2,1,3,2,1]):
        note(tones[j]+(12 if k in (1,4) else 0),start+[0,.77,1.55,2.31,3.08,3.59][k],.6,.042*(.7 if k==5 else 1),'harp',-.35 if k%2 else .26)
    if b%2==0: note(root+12,start,1.1,.042,'harp',-.1)
    if b>=4 and b<20:
        for bt in (0,2.7):note(root-12,start+bt,.2,.018,'drum',.03)
    for off,m,dur in phrases[b]:
        note(m,start+off,dur,.04 if b<16 else .047,'flute',.24)
        if b%4==3:note(m-12,start+off+.015,dur,.018,'bell',-.48)
# Circular stereo reflections preserve the loop seam; no sample-based material.
dry=mix.copy()
for delay,level in [(0.071,.14),(.149,.095),(.237,.06),(.401,.04)]:
    mix += np.roll(dry[:,::-1],int(delay*R),axis=0)*level
mix=np.tanh(mix*1.4)
mix*=.77/max(1e-9,np.max(np.abs(mix)))
with wave.open(str(Path(__file__).with_name('theme.wav')),'wb') as w:
    w.setparams((2,2,R,0,'NONE','not compressed'))
    w.writeframes(np.int16(mix*32767).tobytes())
