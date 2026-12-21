#!/usr/bin/env python3
"""Render the HAL Auto Lab concept. Synthetic messages only; no project or connector writes."""
from pathlib import Path
import math, subprocess, tempfile, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'2/lab/hal-auto'
OUT.mkdir(parents=True,exist_ok=True)
W,H,FPS,DURATION=1280,720,24,76
FROOT=Path('/usr/share/fonts/truetype/open-sans')
FONT={}
def f(size,weight=400):
    key=size,weight
    if key not in FONT:
        name='OpenSans-Bold.ttf' if weight>=650 else 'OpenSans-Regular.ttf'
        FONT[key]=ImageFont.truetype(str(FROOT/name),size)
    return FONT[key]
INK='#edf3f2'; MUT='#a7bbc0'; SUB='#78939b'; CYAN='#8be6db'; RED='#ff6670'; AMBER='#f4bd7c'; GREEN='#87d5af'
BG='#0f171e'; PANEL='#182630'; PANEL2='#1c303b'; LINE='#354951'; ACTIVE='#25575b'
def txt(d,s,x,y,n=22,c=INK,b=400,anchor='lt'):
    d.text((x,y),s,font=f(n,b),fill=c,anchor=anchor)
def box(d,xy,fill=PANEL,stroke=LINE,r=12,w=1):
    d.rounded_rectangle(tuple(map(int,xy)),radius=r,fill=fill,outline=stroke,width=w)
def lines(d,s,x,y,width,n=23,c=INK,b=400,leading=None):
    leading=leading or int(n*1.38); words=s.split(); row='';out=[]
    for word in words:
        test=(row+' '+word).strip()
        if row and d.textlength(test,font=f(n,b))>width:out.append(row);row=word
        else:row=test
    if row:out.append(row)
    for i,l in enumerate(out):txt(d,l,x,y+i*leading,n,c,b)
    return y+len(out)*leading
def rule(d,x1,y1,x2,y2,c=LINE,w=1):d.line((x1,y1,x2,y2),fill=c,width=w)
def pill(d,x,y,s,fg=CYAN,bg='#244148',n=16):
    wid=int(d.textlength(s,font=f(n,650)))+30
    box(d,(x,y,x+wid,y+30),fill=bg,stroke=None,r=15)
    txt(d,s,x+15,y+6,n,fg,650)
    return wid
def button(d,x,y,w,label,primary=False,disabled=False):
    bg=('#91e6dc' if primary else '#20313b') if not disabled else '#26353b'
    col='#10242a' if primary and not disabled else (MUT if disabled else INK)
    box(d,(x,y,x+w,y+49),bg,None if primary else LINE,8)
    txt(d,label,x+w/2,y+25,20,col,650,'mm')
def clamp(v):return max(0,min(1,v))
def smooth(v):v=clamp(v);return v*v*(3-2*v)
def lerp(a,b,u):return a+(b-a)*u

# Actual existing TaskIAP concept art and logo are used as visual references/brand.
pcc=Image.open(ROOT/'2/lab/visual-demos/pcc.jpg').convert('RGB')
logo_dir=Path(tempfile.mkdtemp(prefix='hal-auto-marks-'))
def brand(name,size):
    dest=logo_dir/f'{name}-{size}.png'
    subprocess.run(['inkscape',str(ROOT/'icons'/f'{name}.svg'),'--export-type=png',f'--export-filename={dest}',f'--export-width={size}',f'--export-height={size}'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    return Image.open(dest).convert('RGBA')
hal=brand('hal',60); task=brand('taskiap-mark',44); trace=brand('trace',52)
def place(im,mark,x,y):im.paste(mark,(int(x),int(y)),mark)

# Reusable restrained TaskIAP-inspired shell; this is a concept film, not a working connector.
def shell(im,d,stage,clock):
    d.rectangle((0,0,W,64),fill='#111b23')
    place(im,task,31,10);txt(d,'TaskIAP',86,15,27,INK,650)
    txt(d,'/ HAL Auto',210,19,22,MUT)
    txt(d,'HARBOUR ISLAND  ·  19 APR 2027',1244,15,16,MUT,400,'rt')
    txt(d,clock,1244,37,16,CYAN,650,'rt')
    rule(d,0,63,W,63,'#397a7a',2)
    pill(d,32,77,'CONCEPT FILM  ·  FICTIONAL INPUTS',CYAN,'#1f343e',15)
    txt(d,stage,1245,86,16,MUT,400,'rt')
def footer(d,copy,progress):
    d.rectangle((0,641,W,H),fill='#101a21')
    txt(d,copy,36,659,21,MUT)
    rule(d,36,704,1244,704,'#334a50',3)
    rule(d,36,704,36+1208*clamp(progress),704,CYAN,3)
def title(d,small,big,sub):
    txt(d,small,36,128,17,CYAN,650)
    txt(d,big,36,154,37,INK,650)
    txt(d,sub,36,207,20,MUT)
def cursor(d,x,y,click=False):
    x,y=int(x),int(y)
    if click:
        d.ellipse((x-16,y-16,x+16,y+16),outline=CYAN,width=3)
    d.polygon([(x,y),(x+3,y+24),(x+9,y+17),(x+17,y+26),(x+23,y+22),(x+15,y+13),(x+24,y+11)],fill=INK,outline='#0a1318')
def pointer(d,t,points,clicks=()):
    if t<points[0][0] or t>points[-1][0]+.5:return
    prev=points[0]
    for nxt in points[1:]:
        if t<=nxt[0]:
            u=smooth((t-prev[0])/(nxt[0]-prev[0]));cursor(d,lerp(prev[1],nxt[1],u),lerp(prev[2],nxt[2],u),any(abs(t-v)<.16 for v in clicks));return
        prev=nxt
    cursor(d,prev[1],prev[2],any(abs(t-v)<.16 for v in clicks))
def source_card(d,xy,source,who,msg,ref,accent=CYAN,selected=False):
    x,y,x2,y2=xy
    box(d,xy,PANEL2 if selected else PANEL,accent if selected else LINE,12,2 if selected else 1)
    txt(d,source,x+22,y+18,17,accent,650)
    txt(d,who,x+22,y+51,24,INK,650)
    lines(d,msg,x+22,y+92,x2-x-44,21,INK,400,31)
    txt(d,ref,x+22,y2-40,16,MUT)
def arrow(d,x,y,c=CYAN):
    rule(d,x,y,x+26,y,c,2);rule(d,x+18,y-7,x+26,y,c,2);rule(d,x+18,y+7,x+26,y,c,2)
def field(d,y,name,old,new,accent=CYAN):
    txt(d,name,418,y,18,MUT)
    box(d,(418,y+26,727,y+73),'#17242d',LINE,7)
    txt(d,old,434,y+40,19,MUT)
    arrow(d,747,y+50,accent)
    box(d,(789,y+26,1221,y+73),'#203d40',accent,7)
    txt(d,new,805,y+40,19,INK,650)
def frame(t):
    # A practical 76-second storyboard. Four-second establishing/closing dissolves; crisp UI cuts.
    im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
    if t<6.0:
        u=smooth(t/6); photo=ImageOps.fit(pcc,(W,H),method=Image.Resampling.LANCZOS,centering=(.5,.5))
        photo=Image.blend(photo,Image.new('RGB',(W,H),'#07131a'),.42)
        im=photo;d=ImageDraw.Draw(im,'RGBA')
        d.rectangle((0,0,740,H),fill=(9,19,26,218))
        place(im,hal,58,96)
        txt(d,'HAL AUTO',58,185,58,INK,650)
        txt(d,'Update from emails',58,255,35,CYAN)
        lines(d,'A concept for turning incoming project messages into reviewable, typed updates.',58,330,600,29,INK,400,43)
        txt(d,'HARBOUR ISLAND  /  FICTIONAL CONCEPT FILM',59,595,18,MUT,650)
        txt(d,'No inbox connected. No project data changed.',59,631,20,MUT)
        rule(d,58,677,58+620*u,677,CYAN,3)
        if t<.75:im=Image.blend(Image.new('RGB',(W,H),'#0f171e'),im,smooth(t/.75))
        return im
    if t<18:
        shell(im,d,'01  /  Incoming messages','07:14')
        title(d,'INBOX + TEAMS','Two messages. Different meanings.','Fictional copies supplied to HAL for this demonstration.')
        source_card(d,(36,257,626,530),'EMAIL  ·  07:05','Dave · Project controls','RFI 8 response received. Technical disposition still pending. Please update the tracker, not close it.','Source MAIL-DEMO-074  ·  19 Apr 2027',CYAN,t>8)
        source_card(d,(650,257,1244,530),'TEAMS  ·  07:14','Maya · Field coordination','T2 sleeve clearance check still underway. No drawing or authorization issued.','Source TEAMS-DEMO-021  ·  19 Apr 2027','#c1b1f2',t>11.5)
        box(d,(36,550,1244,617),'#12252c',LINE,10)
        place(im,hal,52,554);txt(d,'HAL',123,566,20,CYAN,650)
        txt(d,'Assess the supplied messages against project context.',200,565,24,INK)
        pointer(d,t,[(13.4,1123,566),(14.5,995,581),(15.7,930,580)],(15.7,))
        footer(d,'An email can report progress without authorizing the next step.',t/DURATION);return im
    if t<28:
        shell(im,d,'02  /  Proposed updates','07:15')
        title(d,'HAL  ·  DRAFTS','Extract facts. Keep uncertainty.','Two suggestions, with typed fields and traceable sources.')
        box(d,(36,258,626,546),PANEL,LINE,12)
        pill(d,57,279,'DRAFT 01',CYAN,'#223e43')
        txt(d,'RFI-008  ·  CORE / RFIs',57,324,27,INK,650)
        txt(d,'Status',57,379,18,MUT)
        txt(d,'Awaiting response',57,405,23,MUT,400)
        arrow(d,280,421)
        txt(d,'Response received',325,405,23,CYAN,650)
        txt(d,'Source',57,455,18,MUT)
        txt(d,'Dave · MAIL-DEMO-074 · 07:05',57,483,20,INK)
        box(d,(650,258,1244,546),PANEL,LINE,12)
        pill(d,671,279,'DRAFT 02  ·  NEEDS EVIDENCE',AMBER,'#4a3929')
        txt(d,'IWP-018  ·  PACK',671,324,27,INK,650)
        txt(d,'Proposed note only',671,379,18,MUT)
        lines(d,'Clearance check underway; no authorization issued.',671,405,550,22,INK,400,29)
        txt(d,'Maya · TEAMS-DEMO-021 · 07:14',671,502,20,MUT)
        box(d,(36,561,1244,620),'#15272e',LINE,9)
        txt(d,'No changes applied',56,578,23,CYAN,650)
        txt(d,'Review each proposed field before approval.',1222,581,20,MUT,400,'rt')
        pointer(d,t,[(24,1000,410),(25.5,203,362),(26.7,250,380)],(26.7,))
        footer(d,'HAL suggests. The accountable person decides.',t/DURATION);return im
    if t<43:
        shell(im,d,'03  /  Review and edit','07:16')
        txt(d,'Draft 01 of 02',36,130,17,CYAN,650)
        txt(d,'RFI-008  ·  Response received',36,159,34,INK,650)
        box(d,(36,221,391,614),PANEL,LINE)
        txt(d,'SOURCE MESSAGE',57,243,16,CYAN,650)
        txt(d,'Dave · Email',57,279,23,INK,650)
        txt(d,'19 Apr 2027  ·  07:05',57,317,19,MUT)
        lines(d,'RFI 8 response received. Technical disposition still pending. Please update the tracker, not close it.',57,365,310,22,INK,400,32)
        txt(d,'MAIL-DEMO-074',57,573,17,MUT)
        box(d,(409,221,1244,614),PANEL,LINE)
        txt(d,'CURRENT',418,244,16,MUT,650)
        txt(d,'PROPOSED  ·  Editable',789,244,16,CYAN,650)
        field(d,279,'Status','Awaiting response','Response received')
        txt(d,'Narrative',418,365,18,MUT)
        box(d,(418,392,1222,481),'#142b33',CYAN if t>32 else LINE,8)
        initial='Response received; disposition pending.'
        edited='Response received 07:05; technical disposition pending.'
        if t<33.1: n=initial
        elif t<34.0:n=initial[:int(len(initial)*(1-smooth((t-33.1)/.9)))]
        else:n=edited[:int(len(edited)*smooth((t-34.0)/3.7))]
        txt(d,n,435,414,23,INK)
        if 32<t<38.0:
            cx=435+d.textlength(n,font=f(23));rule(d,cx+3,410,cx+3,442,CYAN,2)
        txt(d,'Source: MAIL-DEMO-074  ·  19 Apr 2027 07:05',419,502,18,MUT)
        button(d,418,550,140,'Defer')
        button(d,981,550,241,'Review & approve',True)
        pointer(d,t,[(30,930,340),(31.9,680,427),(32.8,714,425),(38.7,1088,572),(41.6,1117,575)],(32.8,41.6))
        footer(d,'The reviewer corrects the proposed narrative before approving it.',t/DURATION);return im
    if t<52:
        shell(im,d,'04  /  Human approval','07:17')
        title(d,'APPROVAL CHECK','Apply one simulated update?','Dave reviews the exact changed fields before the confirmation.')
        box(d,(36,256,1244,608),PANEL,LINE,14)
        pill(d,58,277,'CORE  /  RFI-008',CYAN,'#223e43')
        txt(d,'Status',58,335,18,MUT);txt(d,'Awaiting response',58,367,25,INK);arrow(d,350,385);txt(d,'Response received',403,367,25,CYAN,650)
        txt(d,'Narrative',58,417,18,MUT)
        txt(d,'Response received 07:05; technical disposition pending.',58,449,24,INK)
        txt(d,'Provenance  ·  MAIL-DEMO-074  ·  Dave  ·  07:05',58,501,19,MUT)
        txt(d,'No RFI closure. No installation release.',58,539,19,AMBER)
        if t<48:
            button(d,892,545,135,'Cancel')
            button(d,1040,545,182,'Approve update',True)
            pointer(d,t,[(44.6,850,580),(46.1,1138,567),(47.8,1144,567)],(47.8,))
        else:
            box(d,(827,538,1222,596),'#244338',GREEN,8)
            txt(d,'Approved by Dave · simulated',1024,567,20,GREEN,650,'mm')
        footer(d,'A human approval is required before any official update.',t/DURATION);return im
    if t<62:
        shell(im,d,'05  /  Defer another draft','07:18')
        title(d,'DRAFT 02  ·  PACK','An update is not a work release.','IWP-018 stays held. The message is not sufficient authorization.')
        source_card(d,(36,256,626,542),'TEAMS  ·  07:14','Maya · Field coordination','T2 sleeve clearance check still underway. No drawing or authorization issued.','Source TEAMS-DEMO-021',AMBER,True)
        box(d,(650,256,1244,542),PANEL,LINE,12)
        txt(d,'IWP-018 · proposed note',672,279,24,INK,650)
        lines(d,'Clearance check underway. Drawing and approved disposition not supplied.',672,330,550,24,INK,400,34)
        pill(d,672,433,'WORK PACKAGE STATUS: HELD',AMBER,'#4a3929')
        if t<58.0:
            button(d,672,482,185,'Defer draft',True)
            txt(d,'Await source document',881,496,19,MUT)
            pointer(d,t,[(54,970,515),(56.1,780,508),(57.8,770,505)],(57.8,))
        else:
            box(d,(672,481,1222,531),'#4a3929',AMBER,8)
            txt(d,'Deferred · no IWP fields changed',947,506,21,AMBER,650,'mm')
        box(d,(36,561,1244,616),'#182c30',LINE,9)
        txt(d,'1 approved update  ·  1 deferred draft',56,578,23,INK,650)
        footer(d,'The missing authorization remains visible. It is not inferred.',t/DURATION);return im
    if t<71:
        shell(im,d,'06  /  TRACE lineage','07:19')
        title(d,'TRACE  ·  SOURCE LINEAGE','The decision stays traceable.','A simulated audit view connects the approved update to its source.')
        box(d,(36,253,1244,615),PANEL,LINE,13)
        place(im,trace,57,272);txt(d,'RFI-008  ·  status update',124,285,26,INK,650)
        rows=[('07:05','SOURCE','Dave · MAIL-DEMO-074','Email received'),('07:15','DRAFT','HAL proposed status + narrative','No changes yet'),('07:16','REVIEW','Dave amended narrative','Technical disposition pending'),('07:17','APPROVAL','Dave accepted one typed update','Simulated history entry')]
        for i,(time,kind,desc,detail) in enumerate(rows):
            y=344+i*60
            if i<3:rule(d,82,y+12,82,y+72,'#3c6a6b',2)
            d.ellipse((76,y+5,88,y+17),fill=GREEN if i==3 else CYAN)
            txt(d,time,105,y-3,19,MUT,650)
            txt(d,kind,202,y-1,17,CYAN,650)
            txt(d,desc,380,y-3,22,INK,650)
            txt(d,detail,1214,y,18,MUT,400,'rt')
        footer(d,'Every accepted field has a source, a reviewer and a timestamp.',t/DURATION);return im
    # Closing. Film is intentionally not a functioning integration.
    im=Image.blend(ImageOps.fit(pcc,(W,H),method=Image.Resampling.LANCZOS),Image.new('RGB',(W,H),'#07131a'),.72);d=ImageDraw.Draw(im,'RGBA')
    d.rectangle((0,0,W,H),fill=(6,15,23,70))
    place(im,hal,610,140)
    txt(d,'HAL AUTO',640,236,51,INK,650,'mm')
    txt(d,'Messages in. Decisions stay yours.',640,315,35,CYAN,400,'mm')
    txt(d,'CONCEPT FILM  ·  NO CONNECTED INBOX OR TEAMS PROVIDER',640,408,17,MUT,650,'mm')
    txt(d,'All inputs, approvals and updates are fictional and simulated.',640,442,22,INK,400,'mm')
    if t>75.2:im=Image.blend(im,Image.new('RGB',(W,H),'#0f171e'),smooth((t-75.2)/.8))
    return im

# Quiet original ambience. Continuous, no melody or speech, low gain; film remains usable muted.
def soundtrack(path):
    rate=44100; n=rate*DURATION; t=np.arange(n,dtype=np.float64)/rate
    mix=np.zeros(n,dtype=np.float64)
    for i,hz in enumerate([73.42,110.00,146.83,185.00,220.00]):
        gain=[.014,.013,.009,.008,.0035][i]
        mod=.66+.34*np.sin(2*np.pi*(.027+i*.005)*t+i)
        mix+=gain*mod*np.sin(2*np.pi*hz*t+0.14*np.sin(2*np.pi*.09*t+i))
        mix+=gain*.23*mod*np.sin(2*np.pi*(hz+.16)*t+i)
    fade=np.minimum(np.minimum(t/2.5,(DURATION-t)/3.0),1).clip(0,1)
    mix*=fade
    for when in [15.7,26.7,32.8,41.6,47.8,57.8]:
        k=int(when*rate); count=int(.20*rate); x=np.arange(count)/rate
        click=.009*np.sin(2*np.pi*640*x)*np.exp(-30*x)
        mix[k:k+count]+=click
    samples=np.clip(mix,-1,1)
    with wave.open(str(path),'wb') as wav:
        wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(rate);wav.writeframes((samples*32767).astype('<i2').tobytes())

def main():
    poster=frame(2.8);poster.save(OUT/'poster.webp','WEBP',quality=83,method=6)
    with tempfile.TemporaryDirectory(prefix='hal-auto-film-') as td:
        audio=Path(td)/'ambience.wav'; soundtrack(audio)
        target=OUT/'hal-auto.mp4'
        args=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0','-i',str(audio),'-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-g','48','-c:a','aac','-b:a','56k','-movflags','+faststart','-shortest',str(target)]
        p=subprocess.Popen(args,stdin=subprocess.PIPE)
        try:
            for i in range(DURATION*FPS):
                p.stdin.write(frame(i/FPS).tobytes())
                if i%(FPS*10)==0:print(f'{i/FPS:.0f}s rendered',flush=True)
        finally:p.stdin.close()
        if p.wait():raise RuntimeError('ffmpeg failed')
    print(target,target.stat().st_size)
if __name__=='__main__':main()
