"""The Unwritten Maps — an original Atlas: Chronoexplorer score.
Render with FluidSynth/GM soundfont and NumPy, no borrowed musical material.
A soft chamber-orchestral exploration miniature in three movements.
"""
import ctypes as C, ctypes.util, numpy as np, wave, os, subprocess, tempfile
from pathlib import Path
R=44100; BPM=74; beat=60/BPM; M=3; BARS=48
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
# Cello, warm ensemble, harp, flute, English horn, pizzicato, muted bell.
for ch,(patch,pan,vol,rev) in enumerate([(42,48,75,40),(48,78,60,55),(46,30,74,50),(73,68,67,52),(69,43,62,48),(45,81,48,40),(14,55,38,61)]):
 select(synth,ch,sid,0,patch);cc(synth,ch,10,pan);cc(synth,ch,7,vol);cc(synth,ch,91,rev)
events=[]
def note(ch,p,start,dur,v):
 if dur<=0:return
 events.append((start,1,ch,p,v));events.append((start+dur,0,ch,p,0))
# D dorian turns through F major, G major and a dimmer E minor, returning
# to D with open fifths. Voicings and melodic phrase were composed for the game.
D=(38,50,57,62,65);F=(41,53,60,64,69);G=(43,55,62,67,71);Cmaj=(36,48,55,60,64)
Am=(45,52,57,60,67);Em=(40,52,59,64,67);Bm=(47,54,59,62,66);Dopen=(38,50,57,62,69)
harm=[D,D,F,G,D,Cmaj,G,D, F,F,G,Em,Am,G,F,D,
      Em,Em,G,D,Bm,G,Am,D, F,G,Em,Am,G,F,G,D,
      Dopen,D,F,G,D,Cmaj,G,Am,F,Em,G,Dopen,F,G,D,Dopen]
# Sparse call-and-answer: flutes lead the opening, English horn later, then
# return to the motif with a higher countermelody. Rests are intentional.
phrase={
 1:[(.35,74,.83),(1.4,77,1.37)],2:[(.02,76,1.65)],3:[(.32,71,1.2),(1.8,72,.92)],
 5:[(.5,69,1.12),(1.95,71,.77)],6:[(.02,74,1.9)],7:[(.53,72,1.95)],
 8:[(.1,69,1.25),(1.64,72,1.15)],10:[(.11,74,.95),(1.30,79,1.35)],11:[(.2,76,2.0)],
 12:[(.03,72,1.75)],14:[(.6,77,1.05),(1.96,76,.8)],15:[(.17,74,2.35)],
 17:[(.12,67,.85),(1.16,71,1.38)],18:[(.2,74,1.85)],19:[(.22,72,.98),(1.5,69,1.30)],
 21:[(.42,71,1.70)],22:[(.05,72,.90),(1.24,76,1.42)],23:[(.08,74,2.4)],
 24:[(.22,77,1.4)],25:[(.2,79,.95),(1.50,76,1.3)],26:[(.06,74,1.05),(1.38,71,1.15)],
 27:[(.35,72,2.2)],29:[(.42,69,1.75)],30:[(.11,71,.9),(1.23,74,1.43)],31:[(.25,74,2.1)],
 33:[(.35,74,.83),(1.4,77,1.37)],34:[(.02,76,1.65)],35:[(.32,79,1.2),(1.8,77,.92)],
 37:[(.5,72,1.12),(1.95,74,.77)],38:[(.02,76,1.9)],39:[(.53,72,1.95)],
 40:[(.15,69,1.4),(1.75,72,1.05)],42:[(.12,71,.94),(1.31,74,1.34)],43:[(.28,69,2.1)],
 44:[(.18,72,1.42)],45:[(.2,71,1.05),(1.48,74,1.19)],46:[(.15,69,2.5)]}
for i,(bass,*voicing) in enumerate(harm):
 t=i*M; sw=6 if 16<=i<32 else 0; ending=i>=44
 note(0,bass,t+.04,2.82 if not ending else 2.6,53+sw+(i%4))
 if i%4==2 and not ending:note(0,bass+12,t+2.08,.7,43)
 for j,p in enumerate(voicing[1:]):
  note(1,p,t+.12+j*.09,2.61-j*.06,35+sw+(j%2)*3)
 if not i in (0,15,31,47):
  pattern=[(.06,0),(.8,2),(1.51,1),(2.23,3)] if 16<=i<32 else [(.08,0),(1.05,2),(2.14,1)]
  for j,(at,ix) in enumerate(pattern):
   p=voicing[ix]+(12 if ix==0 else 0);note(2,p,t+at,.70,55-j*3+(i%3))
 if 8<=i<40 and i%2==1:
  note(5,voicing[1],t+1.52,.47,45)
  if i%4==3:note(5,voicing[2],t+2.10,.42,38)
 for at,p,dur in phrase.get(i,[]):
  instrument=4 if 16<=i<32 else 3;note(instrument,p,t+at,dur,65 if instrument==3 else 60)
  if 33<=i<43 and i%3==0:note(4,p-12,t+at+.10,max(.3,dur-.16),48)
 if i in (3,11,20,28,35,43):note(6,voicing[-1]+12,t+2.18,.55,37)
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
out=Path(__file__).with_name('unwritten-v120.mp3')
with tempfile.TemporaryDirectory() as d:
 wav=Path(d)/'unwritten.wav'
 with wave.open(str(wav),'wb') as f:
  f.setparams((2,2,R,0,'NONE','not compressed'));f.writeframes(np.int16(x*32767).tobytes())
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af','loudnorm=I=-15.5:TP=-1.8:LRA=6','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','80k','-metadata','title=The Unwritten Maps','-metadata','album=Atlas: Chronoexplorer',str(out)],check=True)
print(f'Original score: {len(x)/R:.2f}s, {out.stat().st_size} bytes')
