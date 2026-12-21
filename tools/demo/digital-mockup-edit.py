"""Original rendered digital mockup cut, captions, color grade and continuous room tone."""
import pathlib,os,subprocess,time,wave
import numpy as np
from scipy.signal import butter,sosfilt
from PIL import Image,ImageDraw,ImageFont
R=pathlib.Path(os.getenv('MOCKUP_OUT','/tmp/taskiap-digital-mockup'));D=pathlib.Path(os.getenv('MOCKUP_VIDEO',R/'digital-mockup.mp4'));D.parent.mkdir(parents=True,exist_ok=True)
W,H=1280,720;fps=24;F='/usr/share/fonts/truetype/artifacts/';sans=F+'inter/Inter_400Regular.ttf';bold=F+'inter/Inter_700Bold.ttf';mono=F+'dm-mono/DMMono_400Regular.ttf'
shots=[('01-entry',7.5,'DIGITAL MOCKUP','Harbour Island · service corridor study','Human-scale constructability review','CONCEPT STUDY',.025),('02-review',7,'01 / Walkdown','Check access, reach and service arrangement.','Mechanical lead + field coordinator','REVIEW',.055),('03-conflict',8,'02 / Maintenance interference','The cable tray crosses the valve actuator’s removal envelope.','DM-007 · illustrative lift volume','OBSERVATION',.045),('04-cutaway',7,'03 / Review the interfaces','The fitted parts clear each other. The removal path does not.','Access / maintenance check · not a hard clash','OPEN',.035),('05-alternative',8,'04 / Compare an alternative','Offset tray 610 mm toward wall; raise 160 mm (illustrative).','Recheck supports, bend radius, separation and access.','PROPOSED',.045),('06-stage-support',3.5,'05 / Rehearse sequence · 1 of 3','Survey and check support locations.','Concept sequence · no work instruction','OPTION STUDY',0),('07-stage-pipe',3.5,'05 / Rehearse sequence · 2 of 3','Review spool and removable actuator fit.','Concept sequence · no work instruction','OPTION STUDY',0),('08-stage-tray',5,'05 / Rehearse sequence · 3 of 3','Review cableway and maintenance clearance.','Concept sequence · no work instruction','OPTION STUDY',0),('09-review-end',7.5,'06 / Review remains open','DM-007 · alternative proposed; multidisciplinary checks outstanding.','No design acceptance, workface release or closure implied.','FUTURE IMPLEMENTATION',.03)]
DUR=sum(s[1] for s in shots);font=lambda p,n:ImageFont.truetype(p,n)
def overlay(i,s):
 name,sec,title,sub,small,state,z=s;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im)
 for y in range(H):
  a=round(max(0,(175-y)/175)**1.3*135) if y<175 else round(max(0,(y-(H-226))/226)**1.1*232)
  if a:d.line([(0,y),(W,y)],fill=(7,16,23,a),width=1)
 d.text((36,29),'TASKIAP  /  LAB',font=font(mono,17),fill=(220,246,242,255));d.text((36,54),'HARBOUR ISLAND · FICTIONAL PROJECT CONTEXT',font=font(mono,12),fill=(164,197,201,255));f=font(mono,14);tw=d.textlength(state,font=f);col=(255,188,106,255) if state in ('OBSERVATION','OPEN') else (122,237,214,255);d.rounded_rectangle((W-70-tw,28,W-33,55),radius=4,fill=(8,24,30,216),outline=col);d.text((W-53-tw,34),state,font=f,fill=col)
 if i in (2,4):
  ox,oy=946,88;d.rounded_rectangle((ox,oy,ox+294,oy+197),radius=8,fill=(7,20,27,235),outline=(130,173,177,175));d.text((ox+12,oy+10),'TRANSVERSE SECTION',font=font(mono,13),fill=(217,239,237,255));d.text((ox+12,oy+29),'Illustrative geometry',font=font(sans,12),fill=(169,193,194,255));X=lambda x: ox+25+(x-.55)/1.52*242;Z=lambda z:oy+145-(z-1.75)/1.18*83;d.line((X(2),Z(1.75),X(2),Z(2.93)),fill=(165,175,175,255),width=3);d.rectangle((X(.73),Z(2.78),X(1.37),Z(1.98)),fill=(52,64,63,255),outline=col,width=2);tx,tz=(1.05,2.36) if i==2 else (1.66,2.52);d.rectangle((X(tx-.215),Z(tz+.05),X(tx+.215),Z(tz-.05)),fill=(192,204,206,255),outline=(241,244,245,255));d.rectangle((X(.835),Z(1.94),X(1.265),Z(1.70)),fill=(39,84,107,255),outline=(117,155,171,255));d.text((ox+12,oy+151),'■ lift envelope',font=font(sans,12),fill=col);d.text((ox+147,oy+151),'■ ladder tray',font=font(sans,12),fill=(221,231,232,255));d.text((ox+12,oy+171),'Overlapping footprint' if i==2 else 'Separated in this section only',font=font(bold,12),fill=col)
 y=H-148 if i==0 else H-137;d.rectangle((36,y+6,40,y+42),fill=col);d.text((53,y),title,font=font(bold,43 if i==0 else 34),fill=(247,250,250,255));d.text((53,y+52 if i==0 else y+44),sub,font=font(sans,23),fill=(238,246,246,255));d.text((53,y+85 if i==0 else y+76),small,font=font(mono,16),fill=(175,210,208,255));d.line((35,H-20,W-35,H-20),fill=(170,190,196,95));d.line((35,H-20,35+(W-70)*(i+1)/len(shots),H-20),fill=col,width=2);p=R/(name+'-text.png');im.save(p);return p
def run(a):subprocess.run(a,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
clips=[]
for i,s in enumerate(shots):
 name,sec,*_,z=s;frames=round(sec*fps);still=R/(name+'.png');clip=R/(name+'.mp4');clips.append(clip)
 for _ in range(240):
  if still.exists() and still.stat().st_size>100000:
   try:Image.open(still).verify();break
   except Exception:pass
  time.sleep(1)
 else:raise RuntimeError('Missing render '+str(still))
 c=R/(name+'-clean.png');run(['ffmpeg','-loglevel','error','-y','-i',str(still),'-vf','nlmeans=s=13:p=5:r=15,eq=brightness=-0.06:contrast=1.15:saturation=1.10:gamma=.95,unsharp=5:5:0.4','-frames:v','1',str(c)]);txt=overlay(i,s);zoom=f'1.018+{z:.6f}*on/{max(1,frames-1)}';vf=f"[0:v]scale=2560:-2,zoompan=z='{zoom}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={frames}:s={W}x{H}:fps={fps}[moving];[moving][1:v]overlay=0:0:format=auto,format=yuv420p";vf+=',fade=t=in:st=0:d=0.5' if i==0 else f',fade=t=out:st={sec-.8}:d=0.8' if i==len(shots)-1 else ''
 run(['ffmpeg','-loglevel','error','-y','-i',str(c),'-i',str(txt),'-filter_complex',vf,'-frames:v',str(frames),'-c:v','libx264','-threads','4','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-an',str(clip)]);print('encoded',name,flush=True)
sr=48000;n=round(sr*DUR);rng=np.random.default_rng(20261220);t=np.arange(n)/sr;lo=sosfilt(butter(2,[35,160],btype='bandpass',fs=sr,output='sos'),rng.normal(size=n));lo/=np.std(lo);hi=sosfilt(butter(2,[290,1250],btype='bandpass',fs=sr,output='sos'),rng.normal(size=n));hi/=np.std(hi);a=.0095*lo*(.93+.07*np.sin(2*np.pi*.09*t))+.0022*hi+.003*np.sin(2*np.pi*67*t)+.0016*np.sin(2*np.pi*101.4*t)
for when in [8,15.1,30.1,38,45.2]:
 j=int(sr*when);k=np.arange(min(round(sr*.32),n-j))/sr;a[j:j+len(k)]+=.004*np.exp(-k*15)*(np.sin(2*np.pi*367*k)+.35*np.sin(2*np.pi*613*k))
a*=2.2*np.minimum(1,t/1.6)*np.minimum(1,(DUR-t)/1.6);arr=np.clip(np.stack([a,np.roll(a,23)*.94],axis=1),-.85,.85);audio=R/'room-tone.wav'
with wave.open(str(audio),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((arr*32767).astype('<i2').tobytes())
concat=R/'concat.txt';concat.write_text(''.join("file '"+str(x.resolve())+"'\n" for x in clips));run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',str(concat),'-i',str(audio),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','80k','-shortest','-movflags','+faststart',str(D)]);run(['ffmpeg','-loglevel','error','-y','-ss','18','-i',str(D),'-frames:v','1','-c:v','libwebp','-quality','83',str(D.parent/'poster.webp')]);print('wrote',D,DUR,D.stat().st_size,flush=True)
