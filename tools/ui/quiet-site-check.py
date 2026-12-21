from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from html.parser import HTMLParser
from collections import Counter
import re
root=Path(__file__).resolve().parents[2]
import os
os.chdir(root)
files={p for folder in ('2/apps','2/lab','app','2/ide','2/editor','2/sqlite','help') for p in Path(folder).rglob('*.html') if not any(x in p.parts for x in ('node_modules','vendor'))}
files.update(Path(p) for p in ('index.html','about.html','feature-comparison.html','parametricIDE/index.html'))
class Scan(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.refs=[];self.base=None;self.heads=[];self.navs=0
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='base':self.base=a.get('href')
  if t in ('a','link','script','img','iframe','source') and (v:=a.get('href') or a.get('src')):self.refs.append((t,v))
  if t=='nav':self.navs+=1
missing=[];n=0
for p in sorted(files):
 scan=Scan()
 try:scan.feed(p.read_text(errors='replace'))
 except:continue
 base='https://taskiap.com/'+p.as_posix();base=urljoin(base,scan.base) if scan.base else base
 for t,v in scan.refs:
  u=urlsplit(urljoin(base,v))
  if u.netloc!='taskiap.com' or u.scheme!='https' or not u.path or v.startswith(('#','data:','blob:','javascript:')):continue
  q=root/unquote(u.path).lstrip('/');q=q/'index.html' if q.is_dir() else q
  n+=1
  if not q.exists():missing.append((str(p),t,v,u.path))
print('screens',len(files),'links/assets',n,'missing',len(missing))
for x in missing[:65]:print(x)
print('missing target counts',Counter(x[3] for x in missing))

if missing:raise SystemExit(1)
