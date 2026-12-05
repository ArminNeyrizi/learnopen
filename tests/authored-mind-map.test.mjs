import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyMindMap,insertMindMap,mapBlocks,parseMindMap} from '../lib/authored-mind-map.mjs';
import {renderArticleBlocks,validateInteractiveBlocks,renderMarkdown} from '../server/render.mjs';

const root=emptyMindMap('تحلیل مدار');
const sample={...root,nodes:[...root.nodes,{id:'branch',label:'قانون اهم',x:-240,y:0}],edges:[{source:'root',target:'branch'}]};
test('round trip, local block replacement and legacy Markdown stay intact',()=>{
 const original='## عنوان\r\n\r\n$x=2$ و [[عنوان]]\r\n\r\n~~~text\r\nاین کد تغییر نمی‌کند\r\n~~~\r\n';
 let body=insertMindMap(original,sample);
 assert(body.startsWith(original));
 assert.equal(mapBlocks(body).length,1);
 assert.deepEqual(parseMindMap(mapBlocks(body)[0].content),sample);
 body=insertMindMap(body,root,0);
 assert(body.startsWith(original));
 assert.equal(mapBlocks(body).length,1);
 assert.deepEqual(parseMindMap(mapBlocks(body)[0].content),root);
 assert.throws(()=>insertMindMap('~~~text\nباز مانده',sample));
});
test('valid maps are immutable article blocks; no raw payload leaks elsewhere',()=>{
 const body=insertMindMap('نوشته',sample)+'\nپایان';
 const blocks=renderArticleBlocks(body,{locale:'fa'});
 assert.deepEqual(blocks.map(x=>x.kind),['html','mind-map','html']);
 assert.deepEqual(blocks[1].spec,sample);
 assert.doesNotMatch(renderMarkdown(body),/"edges"/);
 assert.doesNotThrow(()=>validateInteractiveBlocks(body,true));
 assert.throws(()=>validateInteractiveBlocks(body));
 assert.throws(()=>validateInteractiveBlocks(body.split('\n').map(l=>'> '+l).join('\n'),true));
});
test('strict bounds, referential integrity and safe failure',()=>{
 const bad=[
  {...sample,nodes:[]},{...sample,version:2},{...sample,style:'evil'},
  {...sample,nodes:[...sample.nodes,sample.nodes[0]]},
  {...sample,nodes:[{...sample.nodes[0],x:10001}]},
  {...sample,nodes:[{...sample.nodes[0],label:'bad\nlabel'}]},
  {...sample,edges:[{source:'root',target:'missing'}]},
  {...sample,edges:[...sample.edges,...sample.edges]},
  {...sample,edges:[{source:'root',target:'root'}]},
 ];
 for(const x of bad){
  const str=JSON.stringify(x); assert.throws(()=>parseMindMap(str));
  const body=['~~~unipedia-mindmap',str,'~~~'].join('\n');
  assert.throws(()=>validateInteractiveBlocks(body,true));
  assert.deepEqual(renderArticleBlocks(body).map(x=>x.kind),['html']);
  assert.doesNotMatch(renderMarkdown(body),/"edges"/);
 }
});
