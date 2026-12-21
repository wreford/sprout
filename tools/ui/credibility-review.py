"""Static checks for the construction-first demo boundary. Run from any cwd."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
import re
ROOT=Path(__file__).resolve().parents[2]
read=lambda p:(ROOT/p).read_text()
landing=read('index.html')
assert 'Exploring what is possible.' in landing and 'No AI connection required' in landing
assert landing.count('<ul class="choice-points">')==3
assert len(re.findall(r'class="project-choice ',landing))==3
assert 'Lab · Experiments' in landing and '/about.html#limits' in landing
assert "getItem(INTRO_KEY)==='on'" in read('2/host/app-launch.js')
about=read('about.html')
for s in ('Not implemented','No AI model connected','Simulated records','Before a real project could use it','Not a product rollout or replacement'):
 assert s in about
lab=read('2/lab/index.html')
more=lab.index('id="older-labs"')
for name in ['hal-showcase.html','hal-auto.html','sprout.html','visual-demos.html','digital-mockup.html']:
 assert lab.index('href="'+name+'"')>more
for name in ['missing-records.html','contract-blackout.html','triage.html']:
 assert lab.index('href="'+name+'"')<more
assert 'Aggregate grades (illustrative, not a ranking)' in read('feature-comparison.html')
assert 'Local commands only · no AI connected' in read('2/host/hal-bar.js')
assert 'Earlier technical prototype' in read('workspace/index.html')
assert 'Built-in design snapshot' in read('app/home/index.html')
assert 'No scheduled work is authorized' not in landing # page remains a concise project chooser
print('Construction-first entry, optional concepts, local commands, capability boundaries and generated dashboard alias verified.')
