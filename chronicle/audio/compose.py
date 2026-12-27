"""Original Chrono Traveller score: 'The Returnless Road'.
Rendered with a General MIDI orchestra. No borrowed tunes, hooks or recordings.
Reproduce with Python, NumPy, FluidSynth, a GM soundfont and FFmpeg.
"""
import ctypes as C, ctypes.util, numpy as np, wave, os
from pathlib import Path
R=44100; BPM=92; b=60/BPM; BARS=32; D=BARS*4*b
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
# Separate orchestral sections, with spatially distributed pan and soft dynamics.
parts=[(48,42,76),(49,87,64),(42,55,70),(60,74,58),(46,35,60),(73,86,61),(68,44,62),(0,64,48),(47,65,58),(14,100,45)]
for ch,(patch,pan,volume) in enumerate(parts):
 program(synth,ch,sid,0,patch);cc(synth,ch,10,pan);cc(synth,ch,7,volume);cc(synth,ch,91,44)
events=[]
def note(ch,pitch,start,length,v):
 events.append((start,1,ch,pitch,v));events.append((start+length,0,ch,pitch,0))
# Modal D-minor theme, then relative major and a measured return. Original
# interval motif and orchestration with a clear four-phrase arc.
harm=[(38,50,57,62,65),(34,46,53,58,62),(41,48,57,60,65),(36,48,55,60,64),
      (38,50,57,62,65),(43,50,55,58,62),(34,46,53,58,65),(33,45,52,57,61),
      (41,48,57,60,65),(36,48,55,60,64),(38,50,57,62,65),(34,46,53,58,62),
      (41,48,57,60,65),(43,50,55,58,62),(34,46,53,58,62),(33,45,52,57,61)]
mel=[[(0,69,1.5),(1.75,72,.5),(2.5,74,1.25)],[(0,77,2),(2.25,74,.75),(3.25,70,.65)],
     [(0,72,1.25),(1.5,69,.75),(2.5,65,1.15)],[(0,67,2.75)],
     [(.5,69,.85),(1.5,74,1.25),(3,76,.9)],[(0,77,1.75),(2.1,79,.65),(3,74,.75)],
     [(0,72,1.25),(1.5,70,1.2),(3,65,.7)],[(0,69,3)],
     [(0,77,1.5),(1.75,81,.75),(2.75,79,1)],[(0,76,1.8),(2.1,72,1.25)],
     [(0,74,1.25),(1.5,69,.8),(2.6,65,1.1)],[(0,70,2.7)],
     [(0,69,1.5),(1.75,72,.7),(2.75,77,1)],[(0,79,2),(2.25,77,.65),(3.15,74,.7)],
     [(0,72,1),(1.25,70,1.1),(2.5,65,1)],[(0,69,3.3)]]
for bar in range(BARS):
 root,*chord=harm[bar%16];s=bar*4;section=bar//8
 # A low pulse with evolving texture: no constant drum loop.
 note(2,root,s,3.92,58+section*3)
 if bar>=8 and bar<28:
  note(8,root+12,s+.03,.34,48);note(8,root+7,s+2.65,.25,37)
 for j,pitch in enumerate(chord[:3]):
  note(j%2,pitch,s+.04+j*.06,3.8,52+section*3)
 if section in (1,2):
  for j,n in enumerate([chord[0],chord[2],chord[1],chord[3],chord[2],chord[1]]):
   note(4,n+(12 if j in (1,4) else 0),s+j*.65,.65,63 if j==0 else 51)
 else:
  for j,n in enumerate([chord[1],chord[3],chord[2]]):note(4,n,s+j*1.25,1.2,48)
 for t,n,l in mel[bar%16]:
  lead=5 if section in (0,3) else 3 if section==2 else 6
  note(lead,n,s+t,l*.94,78 if section==2 else 66)
  if section==2:note(1,n+12,s+t+.035,l*.91,51)
  if bar%4==3:note(9,n+12,s+t,.45,42)
 if section==3 and bar<30:
  note(7,chord[2]+12,s+.5,.95,46);note(7,chord[1]+12,s+2.5,.8,44)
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
with wave.open(str(Path(__file__).with_name('theme.wav')),'wb') as f:
 f.setparams((2,2,R,0,'NONE','not compressed'));f.writeframes(np.int16(x*32767).tobytes())
print('Original orchestral loop',len(x)/R,'seconds, peak',np.max(np.abs(x)))
