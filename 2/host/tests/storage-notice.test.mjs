import assert from 'node:assert/strict';
import {storageNotice} from '../storage-notice.js';
assert.equal(storageNotice({where:'file'},false,false).kind,'none');
assert.equal(storageNotice({where:'file'},'new-version',false).kind,'update');
assert.match(storageNotice({where:'file'},'new-version',false).text,/current records are unchanged/);
assert.equal(storageNotice({where:'file'},'new-version',true).kind,'none');
for(const seen of [false,true]) {
 assert.equal(storageNotice({where:'memory'},'new-version',seen).kind,'memory');
 assert.match(storageNotice({where:'memory'},false,seen).text,/may be lost/);
}
assert.equal(storageNotice({where:'file',migrationWarning:'Migration blocked'},'new-version',false).text,'Migration blocked');
assert.match(storageNotice({where:'memory',migrationWarning:'Migration blocked'},'new-version',false).text,/temporary/);
console.log('Storage warning precedence: migration, volatile storage, non-destructive example-update notice. No hidden temporary warning.');
