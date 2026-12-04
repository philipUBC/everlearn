import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const raw=await fs.readFile(new URL('../src/data/published-library.json',import.meta.url),'utf8');
const library=JSON.parse(raw);
test('approved public library contains all course versions without private files or local paths',()=>{
 assert.equal(library.lessonCount,41);assert.equal(library.fileCount,64);
 assert.equal(new Set(library.lessons.flatMap(l=>l.fileIds)).size,64);
 assert(library.lessons.every(l=>l.published&&l.sourceMaterial&&!l.localOnly));
 assert(!/\/Volumes\/|\/Users\/|storage\/library|住宅租約|舊婚照/.test(raw));
 for(const f of library.files){assert(f.urls.original.startsWith('https://github.com/philipUBC/everlearn/releases/download/materials-2026-12-04/'));assert(f.urls.preview.startsWith('library/'));assert(f.urls.thumbnail.startsWith('library/'));}
});
test('every public preview and thumbnail exists and has a safe same-origin path',async()=>{
 for(const f of library.files)for(const kind of ['preview','thumbnail']){
  const relative=f.urls[kind];assert(!relative.includes('..'));
  assert((await fs.stat(new URL('../public/'+relative,import.meta.url))).size>0);
 }
});
