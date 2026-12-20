import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {BRANDS,brandOf,brandURL} from '../brands.js';
import {PRIMARY,VIEWS} from '../workspace-views.js';
for(const key of [...PRIMARY,'rounds','hal','sprout','lab']){
 assert(brandOf(key),key);
 assert(existsSync(new URL('../../..'+brandURL(key),import.meta.url)),brandURL(key));
 const b=BRANDS[key];
 if(b.intro)assert(existsSync(new URL('../../../assets/films/'+b.intro+'.html',import.meta.url)),b.intro)
 if(VIEWS[key])assert.equal(b.label,VIEWS[key].label)
}
assert.equal(brandURL('iap'),'/icons/iap-mark.svg');
assert.equal(brandURL('lab'),'/icons/lab-mark.svg');
assert.equal(brandURL('path-fmc'),brandURL('path'));
assert.equal(brandURL('scope'),brandURL('wbs'));
assert.equal(brandURL('field-reports'),brandURL('pulse'));
console.log('Shared app mark and code-intro paths verified.');
