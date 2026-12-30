"""Doorway Beneath the Stars — original Atlas: Chronoexplorer chamber score.
All written phrases are original; local General MIDI soundfont rendering.
"""
import ctypes as C, ctypes.util, numpy as np, wave, os, subprocess, tempfile
from pathlib import Path
R=44100; BPM=88; beat=60/BPM; M=4; BARS=44
sf=os.environ.get('CHRONO_SF2','/usr/share/sounds/sf2/TimGM6mb.sf2')
lib=C.CDLL(ctypes.util.find_library('fluidsynth'))
P=C.c_void_p;I=C.c_int;F=C.c_double;S=C.c_char_p
def bind(n,ret,args):
 f=getattr(lib,n);f.restype=ret;f.argtypes=args;return f
settings=bind('new_fluid_settings',P,[])()
bind('fluid_settings_setnum',I,[P,S,F])(settings,b'synth.sample-rate',R)
bind('fluid_settings_setnum',I,[P,S,F])(settings,b'synth.gain',.6)
synth=bind('new_fluid_synth',P,[P])(settings)
sid=bind('fluid_synth_sfload',I,[P,S,I])(synth,sf.encode(),1);assert sid>=0
select=bind('fluid_synth_program_select',I,[P,I,I,I,I]);cc=bind('fluid_synth_cc',I,[P,I,I,I])
on=bind('fluid_synth_noteon',I,[P,I,I,I]);off=bind('fluid_synth_noteoff',I,[P,I,I])
write=bind('fluid_synth_write_s16',I,[P,I,P,I,I,P,I,I])
# An original nocturnal score for the ancient-gateway journey. A minor,
# E and G modal colouring, sparse plucked ostinati, and a return to silence.
# GM cello, warm strings, nylon guitar, oboe, flute, harp, soft mallet.
for ch,(patch,pan,vol,rev) in enumerate([(42,47,72,48),(48,77,59,63),(24,29,62,44),(68,59,64,60),(73,70,58,65),(46,35,59,62),(11,53,31,66)]):
 select(synth,ch,sid,0,patch);cc(synth,ch,10,pan);cc(synth,ch,7,vol);cc(synth,ch,91,rev)
events=[]
def note(ch,p,start,dur,v):
 if dur<=0:return
 events.append((start,1,ch,p,v));events.append((start+dur,0,ch,p,0))
# Harmonic colours and hand-authored call-and-answer phrases are original.
A=(45,52,57,60,64);F=(41,53,57,60,65);G=(43,55,59,62,67);E=(40,52,56,59,64)
Cmaj=(48,55,60,64,67);Dm=(38,50,57,62,65);Bm=(47,54,59,62,66);Ao=(45,52,57,64,69)
harm=[A,A,F,G,A,Dm,F,E, A,Cmaj,G,F,Dm,G,E,A,
      Dm,Dm,F,Cmaj,G,A,F,E, Cmaj,G,A,Dm,F,G,E,A,
      A,F,G,Dm,A,E,A,Cmaj,F,E,A,Ao]
melody={
 1:[(.45,69,1.13),(2.0,72,1.5)],2:[(.27,71,1.2),(1.8,67,1.8)],3:[(.62,76,1.77),(2.85,74,.79)],
 5:[(.1,65,1.28),(1.85,69,1.72)],6:[(.46,72,2.62)],7:[(.18,68,1.36),(1.9,71,1.55)],
 8:[(.32,69,2.1)],9:[(.8,72,1.1),(2.3,76,1.2)],10:[(.35,74,1.63),(2.27,71,1.16)],
 12:[(.36,65,1.4),(2.2,69,1.43)],13:[(.58,71,1.15),(2.4,74,1.18)],14:[(.04,73,1.42),(2.0,71,1.22)],15:[(.28,69,2.6)],
 17:[(.57,74,1.22),(2.22,77,1.25)],18:[(.18,76,1.31),(2.0,72,1.55)],19:[(.61,67,2.48)],
 21:[(.2,69,1.18),(1.7,72,1.65)],22:[(.32,77,2.42)],23:[(.4,76,1.15),(2.0,68,1.58)],
 24:[(.41,72,1.54),(2.25,79,1.0)],25:[(.25,74,2.31)],26:[(.56,76,1.3),(2.24,72,.98)],
 27:[(.27,69,2.40)],28:[(.14,77,1.32),(1.85,76,1.3)],29:[(.31,71,1.14),(2.0,74,1.50)],30:[(.2,68,1.11),(1.74,71,1.72)],
 31:[(.18,69,2.7)],33:[(.4,72,1.2),(2.0,69,1.45)],34:[(.36,74,1.3),(2.2,71,1.13)],
 35:[(.5,69,2.4)],37:[(.35,68,1.23),(2.0,71,1.44)],38:[(.24,72,1.38),(1.96,69,1.46)],
 39:[(.43,76,2.3)],40:[(.31,72,1.42),(2.1,69,1.19)],41:[(.28,68,1.40),(2.0,71,1.2)],42:[(.26,69,2.75)]}
for i,(bass,*v) in enumerate(harm):
 t=i*M;late=i>=39;sw=5 if 16<=i<32 else 0
 note(0,bass,t+.05,3.78 if not late else 3.5,49+sw+i%4)
 if i%4==1 and not late:note(0,bass+12,t+3.0,.64,39)
 for j,p in enumerate(v):note(1,p,t+.14+j*.08,3.55-j*.07,33+sw+j%2*3)
 if i not in (0,15,31,43):
  patt=[(.12,0),(.94,2),(1.85,1),(2.70,3),(3.32,1)] if 16<=i<32 else [(.14,0),(1.32,2),(2.42,1),(3.17,3)]
  for j,(at,ix) in enumerate(patt):note(2,v[ix],t+at,.56,46+sw-(j%3)*4)
 if i in (4,9,13,20,25,29,34,39):note(5,v[-1]+12,t+3.04,.81,43)
 for at,p,dur in melody.get(i,()):
  ch=4 if 16<=i<32 else 3;note(ch,p,t+at,dur,57+sw)
  if 24<=i<39 and i%3==1:note(3 if ch==4 else 4,p-12,t+at+.13,max(.35,dur-.18),40)
 if i in (3,7,14,23,31,37,41):note(6,v[-1]+12,t+2.48,.80,32)
# Tail is real soundfont decay. Gentle fade in and musical cadential fade out.
n=round((BARS*M*beat+2.2)*R);buf=np.zeros((n,2),dtype=np.int16);pos=0
def render(end):
 global pos
 if end>pos:
  x=buf[pos:end];ptr=x.ctypes.data;write(synth,len(x),ptr,0,2,ptr,1,2);pos=end
for at,ison,ch,p,v in sorted(events):
 render(min(n,round(at*beat*R)));(on(synth,ch,p,v) if ison else off(synth,ch,p))
render(n)
x=buf.astype(np.float64)/32768; x/=max(1e-8,np.max(np.abs(x)));x*=.75
fade=int(.65*R);x[:fade]*=np.linspace(0,1,fade)[:,None]
fade=int(2.4*R);x[-fade:]*=np.linspace(1,0,fade)[:,None]
out=Path(__file__).with_name('doorway-stars-v152.mp3')
with tempfile.TemporaryDirectory() as d:
 wav=Path(d)/'doorway-stars.wav'
 with wave.open(str(wav),'wb') as f:
  f.setparams((2,2,R,0,'NONE','not compressed'));f.writeframes(np.int16(x*32767).tobytes())
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af','loudnorm=I=-17:TP=-1.8:LRA=6','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','80k','-metadata','title=Doorway Beneath the Stars','-metadata','album=Atlas: Chronoexplorer',str(out)],check=True)
print(f'Original score: {len(x)/R:.2f}s, {out.stat().st_size} bytes')
