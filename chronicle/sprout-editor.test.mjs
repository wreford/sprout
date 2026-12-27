import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {lexSprout,highlightedLines,ruleIndex,findNext,draftKey,editorInsertion} from './sprout-editor.js';
test('highlight spans preserve every character of the actual source including comments and strings',()=>{
 const source=readFileSync(new URL('game.sp',import.meta.url),'utf8');
 assert.equal(lexSprout(source).map(t=>t.text).join(''),source);
 assert.equal(highlightedLines(source).length,source.split('\n').length);
 const kind=new Map(lexSprout('foo : [n | -- note\n if n >= 2 ["two", #name]]').filter(t=>t.kind).map(t=>[t.text,t.kind]));
 assert.equal(kind.get('foo'),'binding');assert.equal(kind.get('-- note'),'comment');assert.equal(kind.get('if'),'control');assert.equal(kind.get('2'),'number');assert.equal(kind.get('"two"'),'string');assert.equal(kind.get('#name'),'meta');
});
test('user-provided source cannot inject HTML into the highlight layer',()=>{
 const raw='a : ["<img src=x onerror=evil()>", "<script>","&"]\n-- </div>';
 const rendered=highlightedLines(raw).join('\n');assert(!rendered.includes('<img'));assert(!rendered.includes('<script>'));assert(rendered.includes('&lt;img'));assert(rendered.includes('&amp;'));assert(rendered.includes('&lt;/div&gt;'));
});
test('jump-to-rule and find work with actual offsets and wrap around',()=>{
 const src='-- one\na : [n |\n  b : 1\n]\n\ntrade-yield : [x | x]\n';
 assert.deepEqual(ruleIndex(src),[{name:'a',offset:7,line:2},{name:'trade-yield',offset:27,line:6}].map(r=>({...r,offset:src.indexOf(r.name+' :')})));
 assert.deepEqual(findNext('One Two one','ONE',1),{start:8,end:11});assert.deepEqual(findNext('One Two one','ONE',11),{start:0,end:3});assert.equal(findNext('abc','no'),null);
});
test('phone editing shortcuts preserve selection and insert indentation and cells',()=>{
 assert.deepEqual(editorInsertion('test',1,3,'cell'),{text:'[es]',caret:4});
 assert.deepEqual(editorInsertion('  message : [x |',16,16,'newline'),{text:'\n    ',caret:21});
 assert.deepEqual(editorInsertion('a',1,1,'indent'),{text:'  ',caret:3});
 assert.equal(draftKey('alpha'),draftKey('alpha'));assert.notEqual(draftKey('alpha'),draftKey('beta'));
});
