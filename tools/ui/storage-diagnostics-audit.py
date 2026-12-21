"""Local-only browser verification of non-writing storage diagnostics and download.
Run with a static server rooted at the repo; never point this test at a public
or signed-in profile. Every context used below is a fresh isolated context.
"""
import argparse,hashlib
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--base',required=True);p.add_argument('--chrome',required=True);a=p.parse_args()
assert urlparse(a.base).hostname in ('localhost','127.0.0.1')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox'])
 def snapshots(page):
  return page.evaluate('''async()=>{const root=await navigator.storage.getDirectory(),pool=await root.getDirectoryHandle(".taskiap2"),opaque=await pool.getDirectoryHandle(".opaque"),out=[];
    for await(const h of opaque.values())if(h.kind==="file"){const f=await h.getFile(),b=await f.arrayBuffer(),head=new Uint8Array(b,0,Math.min(512,b.byteLength)),end=head.indexOf(0),path=new TextDecoder().decode(head.slice(0,end)),digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",x))).map(v=>v.toString(16).padStart(2,"0")).join("");
    out.push({path,size:f.size,hash:await digest(b),payload:path==="/store.db"?await digest(b.slice(4096)):null})}return out.sort((x,y)=>(x.path+x.hash).localeCompare(y.path+y.hash))}''')
 ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True)
 fixture=ctx.new_page();fixture.goto(a.base+'/robots.txt')
 r=fixture.evaluate('''()=>new Promise((ok,no)=>{const w=new Worker("/tools/ui/sqlite-recovery-fixture.js",{type:"module"});w.onmessage=e=>{ok(e.data);w.terminate()};w.onerror=no;w.postMessage({mode:"good",version:7})})''')
 assert r.get('ok'),r
 before=snapshots(fixture);real=next(x for x in before if x['path']=='/store.db')
 page=ctx.new_page();page.goto(a.base+'/2/recovery/')
 assert page.locator('#status').inner_text()=='No storage has been read yet.'
 assert snapshots(fixture)==before,'opening page without clicking must leave files unchanged'
 page.locator('#private').click();page.locator('#backup').wait_for(state='visible',timeout=90000)
 assert 'integrity check passed' in page.locator('#status').inner_text()
 with page.expect_download() as got:page.locator('#backup').click()
 path=got.value.path();assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==real['payload']
 assert snapshots(fixture)==before,'validating/downloading must never modify an OPFS file'
 print('Verified download byte-identical to original SQLite payload; all opaque-file hashes unchanged.',flush=True)
 # The saved memory copy is separately labelled and read only on explicit request.
 fixture.evaluate('''async()=>{const root=await navigator.storage.getDirectory(),dir=await (await root.getDirectoryHandle(".taskiap2")).getDirectoryHandle(".opaque");let bytes;
   for await(const h of dir.values())if(h.kind==="file"){const f=await h.getFile(),head=new Uint8Array(await f.slice(0,512).arrayBuffer()),path=new TextDecoder().decode(head.slice(0,head.indexOf(0)));if(path==="/store.db")bytes=new Uint8Array(await f.slice(4096).arrayBuffer())}
   if(!bytes)throw Error("fixture payload missing");await new Promise((ok,no)=>{const req=indexedDB.open("taskiap2.store",1);req.onupgradeneeded=()=>req.result.createObjectStore("snap");req.onerror=()=>no(req.error);req.onsuccess=()=>{const d=req.result,t=d.transaction("snap","readwrite");t.objectStore("snap").put(bytes,"store.db");t.oncomplete=()=>{d.close();ok()};t.onerror=()=>no(t.error)}})}''')
 page.locator('#memory').click();page.locator('#backup').wait_for(state='visible',timeout=90000)
 assert 'may be older' in page.locator('#facts').inner_text()
 with page.expect_download() as got:page.locator('#backup').click()
 assert hashlib.sha256(Path(got.value.path()).read_bytes()).hexdigest()==real['payload']
 assert snapshots(fixture)==before
 print('Saved-memory snapshot is verified separately and labelled potentially older; private-file bytes unchanged.',flush=True)
 # Damage only this disposable fixture's SAH metadata. Vendor pool installation
 # would disassociate and truncate it. Both diagnostics and normal startup must
 # refuse it while preserving every remaining byte.
 fixture.evaluate('''async()=>{const root=await navigator.storage.getDirectory(),dir=await (await root.getDirectoryHandle(".taskiap2")).getDirectoryHandle(".opaque");
   for await(const h of dir.values())if(h.kind==="file"){const f=await h.getFile(),head=new Uint8Array(await f.slice(0,524).arrayBuffer()),end=head.indexOf(0),path=new TextDecoder().decode(head.slice(0,end));if(path==="/store.db"){
    const write=await h.createWritable({keepExistingData:true});await write.write({type:"write",position:516,data:new Uint8Array([head[516]^0xff])});await write.close();return}}throw Error("Missing fixture database")}''')
 damaged=snapshots(fixture)
 assert damaged!=before and next(x for x in damaged if x['path']=='/store.db')['payload']==real['payload']
 page.locator('#private').click();page.wait_for_function('document.querySelector("#status").textContent.includes("No backup")')
 assert not page.locator('#backup').is_visible() and 'metadata' in page.locator('#facts').inner_text()
 assert snapshots(fixture)==damaged
 page.goto(a.base+'/app/site/?project=harbour-island',wait_until='domcontentloaded')
 page.wait_for_function('document.body.innerText.includes("This page could not start")',timeout=30000)
 assert 'preserve recoverable bytes' in page.locator('#banner').inner_text()
 assert page.get_by_role('link',name='Check local storage and verified backup').is_visible()
 assert snapshots(fixture)==damaged,'normal startup may not invoke a destructive installer after detecting malformed header'
 print('Bad-header OPFS diagnostic AND native startup refused; damaged payload and all pool hashes unchanged.',flush=True)
 page.close();ctx.close()

 # Unsupported/absent store: a diagnostic must not create the pool or offer a backup.
 ctx=b.new_context(viewport={'width':390,'height':844});page=ctx.new_page();page.goto(a.base+'/2/recovery/')
 page.locator('#private').click();page.wait_for_function('document.querySelector("#status").textContent.includes("No backup")')
 assert not page.locator('#backup').is_visible()
 assert page.evaluate('''async()=>{const root=await navigator.storage.getDirectory();try{await root.getDirectoryHandle(".taskiap2");return false}catch(e){return e.name==="NotFoundError"}}''')
 print('Absent project pool remains absent; no backup or seed.',flush=True)
 page.close();ctx.close()
 b.close()
