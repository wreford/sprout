"""Generate genuine hot SQLite journal/WAL files in a disposable directory.
Only subprocesses using newly created fixture files are interrupted. Never
point this at a real project database or an existing output directory.
"""
import json,sqlite3,subprocess,sys,shutil
from pathlib import Path

def generate(root):
    root=Path(root)
    root.mkdir(exist_ok=True)
    assert not list(root.iterdir()),'Fixture output must be a new empty directory'
    for mode in ('rollback','wal-good','wal-interrupted'):
        p=root/(mode+'.db')
        with sqlite3.connect(p) as c:
            c.execute('pragma journal_mode=delete')
            c.execute('create table records(kind text not null,id text not null,pos integer not null,data text not null,primary key(kind,id)) without rowid')
            c.execute('create table changes(n integer primary key,at integer not null,kind text not null,id text not null,data text,who text,turn integer)')
            rows=[('projects','harbour-island',0,json.dumps({'id':'harbour-island','title':'Harbour Island'})),('rfis','local-user-edit',1,json.dumps({'id':'local-user-edit','project':'harbour-island','title':'Original edit from user'}))]
            rows += [('rfis',str(i),i+2,json.dumps({'id':str(i),'title':'a'*1500})) for i in range(200)]
            c.executemany('insert into records values(?,?,?,?)',rows)
            c.execute("insert into changes(at,kind,id,data,who) select 1,kind,id,data,'QA' from records")
            c.execute("insert into changes(at,kind,id,data,who) values(2,'actions','deleted-before',?,'QA')",(json.dumps({'id':'deleted-before'}),))
            c.execute("insert into changes(at,kind,id,data,who) values(3,'actions','deleted-before',null,'QA')")
            c.commit()
        c.close()
        shutil.copyfile(p,root/(mode+'-clean.db'))
        script="""import sqlite3,sys,time,json
c=sqlite3.connect(sys.argv[1]);mode=sys.argv[2]
if mode.startswith('wal'):
 c.execute('pragma journal_mode=wal');c.execute('pragma wal_autocheckpoint=0')
 c.execute("update records set data=? where id='local-user-edit'",(json.dumps({'id':'local-user-edit','project':'harbour-island','title':'Committed WAL edit'}),))
 c.execute("insert into changes(at,kind,id,data,who) select 4,kind,id,data,'QA' from records where id='local-user-edit'");c.commit()
if mode!='wal-good':
 c.execute('pragma synchronous=full');c.execute('pragma cache_size=3');c.execute('begin immediate')
 c.execute("update records set data=replace(data,'aaaa','bbbb') where kind='rfis'")
 c.execute("insert into changes(at,kind,id,data,who) select 5,kind,id,data,'QA' from records where kind='rfis'")
print('ready',flush=True);time.sleep(60)
"""
        proc=subprocess.Popen([sys.executable,'-c',script,str(p),mode],stdout=subprocess.PIPE,text=True)
        try:
            assert proc.stdout.readline().strip()=='ready'
        finally:
            proc.kill();proc.wait()
        side=p.with_name(p.name+('-journal' if mode=='rollback' else '-wal'))
        assert side.stat().st_size>512
        if mode=='rollback':assert p.read_bytes()!=(root/(mode+'-clean.db')).read_bytes(),'Cache spill did not reach the main fixture'
if __name__=='__main__':
    generate(sys.argv[1])
