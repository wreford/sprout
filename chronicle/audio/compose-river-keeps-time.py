"""The River Keeps Time — original Atlas: Chronoexplorer chamber score.
All written phrases are original; local General MIDI soundfont rendering.
"""
import ctypes as C, ctypes.util, numpy as np, wave, os, subprocess, tempfile
from pathlib import Path
R=44100; BPM=89; beat=60/BPM; M=3; BARS=48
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
# Original river journey in D Dorian, 6/8 at a quiet moving pace.
# The low reed, harp and wooden plucks are written as independent phrases.
for ch,(patch,pan,vol,rev) in enumerate([(42,45,65,54),(48,68,52,72),(46,28,61,66),(69,57,64,62),(73,77,48,68),(12,36,30,64),(24,40,45,44)]):
 select(synth,ch,sid,0,patch);cc(synth,ch,10,pan);cc(synth,ch,7,vol);cc(synth,ch,91,rev)
events=[]
def note(ch,p,start,dur,v):
 if dur>0:
  events.append((start,1,ch,p,v));events.append((start+dur,0,ch,p,0))
Dm=(38,50,57,62,65);G=(43,50,55,59,62);Cmaj=(36,48,55,60,64);Am=(45,52,57,60,64)
Em=(40,52,55,59,64);F=(41,53,57,60,65);Dadd=(38,50,57,62,69)
harm=[Dm,Dm,G,Cmaj,Dm,Am,G,Dm,
      F,G,Dm,Cmaj,Am,G,F,Dm,
      Cmaj,G,Em,Am,Dm,F,G,Dm,
      F,Cmaj,G,Am,Dm,G,Cmaj,Dm,
      Dm,G,F,Em,Am,G,Dm,Dadd,
      F,G,Dm,Cmaj,Am,G,Dm,Dadd]
# Hand-written, original phrases; the rhythm breathes between phrases.
phrases={
 2:[(.2,65,1.02),(1.50,67,1.1)],3:[(.1,69,1.6),(2.0,64,.7)],
 4:[(.45,62,1.15),(1.8,65,.76)],5:[(.05,67,1.37),(1.7,64,.9)],
 6:[(.32,59,1.1),(1.6,62,.95)],7:[(.23,62,2.4)],
 9:[(.2,67,.88),(1.31,71,1.14)],10:[(.12,69,1.8)],
 11:[(.27,64,.96),(1.61,67,1.1)],12:[(.36,72,1.48),(2.1,69,.6)],
 13:[(.17,71,1.17),(1.50,67,1.28)],14:[(.3,65,1.69)],15:[(.25,62,2.4)],
 17:[(.1,67,.84),(1.18,69,1.25)],18:[(.23,71,1.38),(1.95,67,.66)],
 19:[(.15,64,1.05),(1.55,69,1.13)],20:[(.38,65,1.38),(2.16,62,.62)],
 22:[(.25,67,1.25),(1.7,71,.9)],23:[(.04,69,1.22),(1.62,62,.98)],
 25:[(.33,72,1.08),(1.82,76,.74)],26:[(.17,74,1.53)],
 27:[(.09,72,1.05),(1.43,69,1.28)],28:[(.36,65,1.47),(1.99,67,.57)],
 29:[(.15,71,1.25),(1.67,67,1.01)],30:[(.30,64,1.23),(1.83,62,.75)],31:[(.25,62,2.3)],
 33:[(.25,67,1.72)],34:[(.17,65,1.07),(1.55,69,1.17)],35:[(.19,64,2.1)],
 37:[(.35,67,1.04),(1.59,71,1.08)],38:[(.14,69,1.3),(1.8,65,.74)],39:[(.08,62,2.1)],
 41:[(.25,67,1.6)],42:[(.36,65,1.1),(1.7,62,1.0)],43:[(.17,64,2.2)],
 45:[(.26,67,1.2),(1.73,64,.84)],46:[(.13,62,2.35)]}
for i,(bass,*v) in enumerate(harm):
 t=i*M;lift=4 if 16<=i<32 else 0
 note(0,bass,t+.04,2.77,44+lift+i%4)
 for j,p in enumerate(v):note(1,p,t+.14+j*.07,2.63-j*.09,27+lift+j%2*3)
 if i not in (0,7,15,23,31,39,47):
  for j,(at,ix) in enumerate([(.08,0),(.67,2),(1.28,1),(1.78,3),(2.39,2)]):
   note(2,v[ix],t+at,.48,42+lift-j%3*4)
 if 8<=i<32 and i%2==0:
  note(6,v[0],t+1.48,.38,30);note(6,v[2],t+2.32,.37,28)
 for at,p,dur in phrases.get(i,()):
  ch=4 if 16<=i<32 else 3;note(ch,p,t+at,dur,51+lift)
  if 24<=i<32 and i%3==1:note(3,p-12,t+at+.12,max(.3,dur-.18),31)
 if i in (7,14,23,31,39,46):note(5,v[-1]+12,t+2.1,.64,27)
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
out=Path(__file__).with_name('river-keeps-time-v160.mp3')
with tempfile.TemporaryDirectory() as d:
 wav=Path(d)/'river-keeps-time.wav'
 with wave.open(str(wav),'wb') as f:
  f.setparams((2,2,R,0,'NONE','not compressed'));f.writeframes(np.int16(x*32767).tobytes())
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af','loudnorm=I=-17:TP=-1.8:LRA=6','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','80k','-metadata','title=The River Keeps Time','-metadata','album=Atlas: Chronoexplorer',str(out)],check=True)
print(f'Original score: {len(x)/R:.2f}s, {out.stat().st_size} bytes')
