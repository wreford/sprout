"""Original Chrono Traveller score: 'The Still Hours'.
Quiet exploration music, composed specifically here. No borrowed musical material.
Render with Python/NumPy, FluidSynth, a GM soundfont, then FFmpeg to quiet-v83.mp3.
"""
import ctypes as C, ctypes.util, numpy as np, wave, os
from pathlib import Path
R=44100; BPM=68; b=60/BPM; BARS=24; D=BARS*4*b
sf=os.environ.get('CHRONO_SF2','/usr/share/sounds/sf2/TimGM6mb.sf2')
lib=C.CDLL(ctypes.util.find_library('fluidsynth'))
P=C.c_void_p;I=C.c_int;F=C.c_double;S=C.c_char_p
def bind(name,ret,args):
 f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
settings=bind('new_fluid_settings',P,[])()
bind('fluid_settings_setnum',I,[P,S,F])(settings,b'synth.sample-rate',R)
bind('fluid_settings_setnum',I,[P,S,F])(settings,b'synth.gain',.5)
synth=bind('new_fluid_synth',P,[P])(settings)
sid=bind('fluid_synth_sfload',I,[P,S,I])(synth,sf.encode(),1)
assert sid>=0
program=bind('fluid_synth_program_select',I,[P,I,I,I,I])
cc=bind('fluid_synth_cc',I,[P,I,I,I])
on=bind('fluid_synth_noteon',I,[P,I,I,I]);off=bind('fluid_synth_noteoff',I,[P,I,I])
write=bind('fluid_synth_write_s16',I,[P,I,P,I,I,P,I,I])
# Soft cello, strings, harp, breathy flute, faint hammered dulcimer.
parts=[(42,51,54),(48,82,49),(46,38,55),(73,73,58),(15,79,35),(68,36,48)]
for ch,(patch,pan,volume) in enumerate(parts):
 program(synth,ch,sid,0,patch);cc(synth,ch,10,pan);cc(synth,ch,7,volume);cc(synth,ch,91,53)
events=[]
def note(ch,pitch,start,length,v):
 events.append((start,1,ch,pitch,v));events.append((start+length,0,ch,pitch,0))
# Open fifths and gentle voice-leading, three contrasting eight-bar phrases.
harm=[(45,57,64,69,72),(41,53,60,65,69),(48,55,60,64,67),(43,55,62,67,71),
      (45,57,64,69,72),(38,50,57,62,65),(41,53,60,65,69),(43,55,62,67,71),
      (48,55,60,64,69),(40,52,59,64,67),(41,53,60,65,72),(45,57,64,69,71),
      (38,50,57,62,69),(41,53,60,65,67),(43,55,62,67,71),(40,52,59,64,71),
      (45,57,64,69,72),(41,53,60,65,69),(38,50,57,62,65),(43,55,62,67,71),
      (45,57,64,69,72),(48,55,60,64,67),(41,53,60,65,69),(45,57,64,69,72)]
# A spare, irregular original theme with silent bars rather than constant melody.
mel={0:[(.8,76,1.65),(2.85,74,.9)],2:[(0,72,1.3),(1.66,79,1.85)],
     3:[(.5,74,2.4)],5:[(.15,69,1.6),(2.55,72,.95)],
     6:[(0,77,2.0),(2.5,76,.9)],7:[(.4,74,2.4)],
     8:[(.4,72,1.3),(2.05,76,1.5)],10:[(.3,79,1.8),(2.45,77,.85)],
     11:[(.25,76,2.6)],13:[(.2,72,1.5),(2.5,74,1.2)],
     14:[(.1,77,2.8)],15:[(.65,76,1.1),(2.15,71,1.15)],
     17:[(.8,72,1.8)],18:[(.35,69,1.1),(1.75,65,1.8)],
     20:[(.6,76,2.4)],22:[(.4,72,1.3),(2.5,69,1.2)]}
for bar,(root,*chord) in enumerate(harm):
 s=bar*4
 note(0,root,s+.03,3.82,52+bar%3)
 for j,pitch in enumerate(chord):
  note(1,pitch,s+.12+j*.065,3.63,36+(bar%8 in (3,4,5))*7)
 for j,beat in enumerate([.15,1.46,2.92] if bar%2==0 else [.22,2.24]):
  note(2,chord[(j+bar)%len(chord)]+12,s+beat,.9,53 if j==0 else 43)
 for t,pitch,l in mel.get(bar,[]):
  note(3 if bar<16 else 5,pitch,s+t,l,62 if bar<16 else 52)
  if bar in (6,10,14,20):note(4,pitch+12,s+t+.06,.42,30)
# render two consecutive cycles, preserving reverberation at the loop seam
out=np.empty((round(D*2*R),2),np.int16);pos=0
cycle=sorted(events)
for shift in [0,BARS*4]:
 for start,ison,ch,pitch,v in cycle:
  at=min(len(out),round((start+shift)*b*R))
  if at>pos:
   buf=out[pos:at];ptr=buf.ctypes.data;write(synth,len(buf),ptr,0,2,ptr,1,2);pos=at
  (on(synth,ch,pitch,v) if ison else off(synth,ch,pitch))
if pos<len(out):
 buf=out[pos:];write(synth,len(buf),buf.ctypes.data,0,2,buf.ctypes.data,1,2)
x=out[round(D*R):].astype(np.float64)/32768
# subtle normalization only, no hard limiting
x=np.tanh(x*1.25);x*=.84/max(1e-6,np.abs(x).max())
# Blend the first 90 ms of the second pass with the first pass's matching phase.
m=int(.09*R);w=np.linspace(0,1,m)[:,None];x[:m]=x[:m]*w+(out[:m].astype(float)/32768)*(1-w)
with wave.open(str(Path(__file__).with_name('quiet.wav')),'wb') as f:
 f.setparams((2,2,R,0,'NONE','not compressed'));f.writeframes(np.int16(x*32767).tobytes())
print('Original quiet exploration loop',len(x)/R,'seconds, peak',np.max(np.abs(x)))
