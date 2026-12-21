"""Local-only OPFS journal recovery UI audit.
Generates genuine interrupted SQLite transactions in disposable files, then
places their exact bytes in simulated SAH pool files in new Chromium contexts.
No public site, actual user's storage profile, or original fixture is modified.
"""
import argparse,base64,hashlib,json,sqlite3,tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from importlib.machinery import SourceFileLoader
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
assert urlparse(a.base).hostname in ('localhost','127.0.0.1')
gen=SourceFileLoader('fixture',str(Path(__file__).with_name('storage-journal-fixture.py'))).load_module()
with tempfile.TemporaryDirectory() as directory, sync_playwright() as pw:
 root=Path(directory);gen.generate(root)
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 def setup(page,files):
  return page.evaluate('''async files=>{
    if(!["localhost","127.0.0.1"].includes(location.hostname))throw Error("Local fixture only");
    const root=await navigator.storage.getDirectory();
    try{await root.getDirectoryHandle(".taskiap2");throw Error("Fixture must use a new profile")}catch(e){if(e.name!=="NotFoundError")throw e}
    const dir=await (await root.getDirectoryHandle(".taskiap2",{create:true})).getDirectoryHandle(".opaque",{create:true});
    for(const [i,f] of files.entries()){const h=new Uint8Array(4096),dv=new DataView(h.buffer);
     h.set(new TextEncoder().encode(f.path));dv.setUint32(512,f.flags);let a=3735928559,b=1103547991;
     for(const v of h.subarray(0,516)){a=Math.imul(a^v,2654435761);b=Math.imul(b^v,104729)}dv.setUint32(516,a>>>0,true);dv.setUint32(520,b>>>0,true);
     const bytes=Uint8Array.from(atob(f.bytes),c=>c.charCodeAt(0)),handle=await dir.getFileHandle("fixture-"+i,{create:true}),w=await handle.createWritable();await w.write(h);await w.write(bytes);await w.close();
    }
  }''',files)
 def snapshots(page):
  return page.evaluate('''async()=>{const dir=await (await (await navigator.storage.getDirectory()).getDirectoryHandle(".taskiap2")).getDirectoryHandle(".opaque"),out=[];
     for await(const h of dir.values()){const f=await h.getFile(),b=await f.arrayBuffer(),digest=await crypto.subtle.digest("SHA-256",b);out.push([h.name,f.size,Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,"0")).join("")])}return out.sort((a,b)=>a[0].localeCompare(b[0]))}''')
 def file(path,name,flags,data=None):
  return {'path':path,'flags':flags,'bytes':base64.b64encode(data if data is not None else (root/name).read_bytes()).decode()}
 for mode in ('rollback','wal-good','journal-corrupt','ambiguous'):
  ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  fixture=ctx.new_page();fixture.goto(a.base+'/robots.txt')
  db='wal-good' if mode=='wal-good' else 'rollback'
  side=(root/(db+'.db-'+('wal' if db=='wal-good' else 'journal'))).read_bytes()
  if mode=='journal-corrupt':
   damaged=bytearray(side);sector=int.from_bytes(damaged[20:24],'big');page=int.from_bytes(damaged[24:28],'big');damaged[sector+4+page-200]^=1;side=bytes(damaged)
  files=[file('/store.db',db+'.db',0x186),file('/store.db-wal' if db=='wal-good' else '/store.db-journal','',0x80086 if db=='wal-good' else 0x886,side)]
  if mode=='ambiguous':files.append(file('/store.db-wal','wal-good.db-wal',0x80086))
  setup(fixture,files);before=snapshots(fixture)
  page=ctx.new_page();page.goto(a.base+'/2/recovery/')
  assert not page.locator('#backup').is_visible()
  page.locator('#private').click()
  if mode=='ambiguous':
   page.wait_for_function('document.querySelector("#status").textContent.includes("No backup")')
   assert not page.locator('#recover').is_visible() and not page.locator('#backup').is_visible()
   assert snapshots(fixture)==before
   print(mode,'refused before attempting recovery; unchanged fixture hashes',flush=True)
  else:
   page.locator('#recover').wait_for(state='visible',timeout=30000)
   assert not page.locator('#backup').is_visible()
   assert ('store.db-wal' if db=='wal-good' else 'store.db-journal') in page.locator('#facts').inner_text()
   assert snapshots(fixture)==before,'initial inspection must not alter files'
   page.locator('#recover').click()
   page.wait_for_function('document.querySelector("#status").textContent.includes("No backup")||!document.querySelector("#backup").hidden',timeout=90000)
   if mode=='journal-corrupt':
    assert not page.locator('#backup').is_visible() and 'checksum' in page.locator('#facts').inner_text(),page.locator('#facts').inner_text()
    print(mode,'checksum corruption refused',flush=True)
   else:
    assert page.locator('#backup').is_visible(),page.locator('#facts').inner_text()
    assert 'Record identities and current/history consistency passed' in page.locator('#facts').inner_text()
    with page.expect_download() as got:page.locator('#backup').click()
    recovered=Path(got.value.path())
    if mode=='rollback':
     assert hashlib.sha256(recovered.read_bytes()).hexdigest()==hashlib.sha256((root/'rollback-clean.db').read_bytes()).hexdigest()
    c=sqlite3.connect('file:'+str(recovered)+'?mode=ro',uri=True)
    title=json.loads(c.execute("select data from records where id='local-user-edit'").fetchone()[0])['title']
    assert title==('Original edit from user' if mode=='rollback' else 'Committed WAL edit')
    assert c.execute("select count(*) from records where id='deleted-before'").fetchone()[0]==0
    assert c.execute('pragma integrity_check').fetchone()[0]=='ok';c.close()
    print(mode,'validated independent downloadable committed state',flush=True)
   assert snapshots(fixture)==before,'recovery must not alter any original opaque file byte'
  page.close();ctx.close()
 b.close()
