#!/usr/bin/env python3
"""Build the site editor's immutable source index from a committed Git tree.
Run after source changes are committed; commit the resulting index alone. No file
contents or Git metadata beyond the public commit/blob hashes are exposed.
"""
import argparse,json,pathlib,subprocess
ROOT=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--ref',default='HEAD');p.add_argument('--output',default='2/editor/site-source-manifest.json');args=p.parse_args()
def git(*a):return subprocess.check_output(['git',*a],cwd=ROOT)
ref=git('rev-parse',args.ref+'^{commit}').decode().strip()
allowed={'2','engine','tools','docs','fonts','icons','help','assets','parametricIDE','sprout3','sproutlive','sproutsql','workspace','xtrud','capture','pulse','offline','kit','source','chronicle'}
exts={'.html','.css','.js','.mjs','.cjs','.sp','.json','.md','.txt','.svg','.xml','.webmanifest','.py','.sh','.yml','.yaml','.sql','.jtm','.lua'}
excluded={'vendor','node_modules','.git','.github','log','site-source-manifest.json','site-editor-test.mjs'}
files=[]
for line in git('ls-tree','-r','-z',ref).split(b'\0'):
 if not line:continue
 meta,raw=line.split(b'\t',1);mode,typ,sha=meta.decode().split()
 try:name=raw.decode('utf-8')
 except UnicodeDecodeError:continue
 path=pathlib.PurePosixPath(name);parts=path.parts
 if typ!='blob' or mode not in {'100644','100755'} or any(x in excluded or x.startswith('.') for x in parts):continue
 if len(parts)>1 and parts[0] not in allowed:continue
 if path.suffix.lower() not in exts or any(ord(c)<32 for c in name) or path.name.endswith(('.min.js','.min.css')):continue
 files.append({'path':name,'sha':sha,'mode':mode})
result={'version':1,'base':ref,'scope':'Current TaskIAP first-party text source (current TaskIAP and Sprout/CAD source directories); no binaries, vendor code, archived experiments or project-store data.','files':files}
out=ROOT/args.output;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(f'{len(files)} editable source paths from {ref} → {args.output}')
