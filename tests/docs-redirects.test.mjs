import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import config from '../next.config.mjs';

test('legacy documentation links point to the official native document space',async()=>{
 const redirects=await config.redirects();
 const official='/fa/profile/1?tab=documents&project=learnopen-software&space=product';
 const fallback=redirects.at(-1);
 assert.equal(fallback.source,'/docs/:path*');
 assert.equal(fallback.destination,official);
 assert.equal(fallback.permanent,true);
 assert.equal(redirects.find(r=>r.source==='/docs/product/mission').destination,official+'&doc=mission');
 assert.ok(redirects.every(r=>r.destination.startsWith(official)));
 assert.ok(!existsSync('app/docs'));
 assert.ok(!existsSync('content/docs'));
 assert.ok(!existsSync('app/api/search'));
 assert.ok(existsSync('components/ProfileDocuments.tsx'));
 assert.ok(existsSync('server/documents.mjs'));
 const pkg=JSON.parse(readFileSync('package.json','utf8'));
 const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
 assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);
 assert.deepEqual(lock.packages[''].devDependencies,pkg.devDependencies);
 assert.ok(!Object.keys(lock.packages).some(k=>/fumadocs/.test(k)));
});
