import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseInteractive} from '../lib/interactive-content.mjs';
import {renderArticleBlocks,renderMarkdown,validateInteractiveBlocks} from '../server/render.mjs';
const spec={type:'circuit-equivalents',version:1,state:{voltage:19,r1:7,r2:11,load:9}};
const fence=x=>'\n\n'+String.fromCharCode(96,96,96)+'interactive\n'+JSON.stringify(x)+'\n'+String.fromCharCode(96,96,96)+'\n\n';
test('database payload controls initial state, not a fixed lesson',()=>{
 const parsed=parseInteractive(JSON.stringify(spec));assert.deepEqual(parsed.state,spec.state);
 const other={...spec,state:{voltage:0,r1:1,r2:30,load:30}};
 assert.deepEqual(parseInteractive(JSON.stringify(other)).state,other.state);
});
test('Markdown preserves order and safe rendering around interactive block',()=>{
 const blocks=renderArticleBlocks('## قبل\n\n[[قانون اهم]]'+fence(spec)+'## بعد\n\n$x=2$',{locale:'fa'});
 assert.equal(blocks.length,3);assert.equal(blocks[0].kind,'html');assert.match(blocks[0].html,/قبل/);assert.match(blocks[0].html,/search\?q=/);
 assert.equal(blocks[1].kind,'interactive');assert.deepEqual(blocks[1].spec.state,spec.state);
 assert.equal(blocks[2].kind,'html');assert.match(blocks[2].html,/بعد/);assert.match(blocks[2].html,/katex/);
});
test('blocks are versioned, allowlisted and bounded; unsupported content is inert',()=>{
 for(const bad of [{...spec,version:2},{...spec,script:'alert(1)'},{...spec,state:{...spec.state,r1:0}},{...spec,state:{...spec.state,voltage:'19'}},{...spec,state:{...spec.state,load:31}},{...spec,state:{...spec.state,html:'<script>'}}]){
 assert.throws(()=>parseInteractive(JSON.stringify(bad)));
 assert.throws(()=>validateInteractiveBlocks(fence(bad),true));
 const blocks=renderArticleBlocks(fence(bad),{locale:'fa'});assert.equal(blocks[0].kind,'html');assert.match(blocks[0].html,/در دسترس نیست/);assert.doesNotMatch(blocks[0].html,/alert\(1\)|<script>/);
 }
 assert.throws(()=>validateInteractiveBlocks(fence(spec),false));
 assert.doesNotThrow(()=>validateInteractiveBlocks(fence(spec),true));
 assert.throws(()=>validateInteractiveBlocks(fence(spec).repeat(9),true));
 assert.doesNotMatch(renderMarkdown(fence(spec)),/circuit-equivalents/);
});
