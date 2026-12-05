import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mindTree,normalizeMapTerm,CARD_WIDTH,CARD_HEIGHT} from '../lib/mind-tree.mjs';
const groups=Array.from({length:6},(_,i)=>({id:String(i),title:'Branch '+i,children:[{id:'one',title:'KCL',kind:'topic'},{id:'two',title:'KVL',kind:'topic'}]}));
test('balanced layout mirrors RTL and only fans out the selected branch',()=>{
 const rtl=mindTree(groups,'0',false,true),ltr=mindTree(groups,'0',false,false);
 assert.equal(rtl.length,8);
 assert.equal(rtl.find(n=>n.id==='branch:0').side,1);
 assert.equal(ltr.find(n=>n.id==='branch:0').side,-1);
 assert(rtl.filter(n=>n.kind==='topic').every(n=>n.parent==='branch:0'));
 assert.equal(mindTree(groups,'2',true).length,3);
 assert.equal(mindTree(groups,'missing',true).length,6);
});
test('node bounds stay separate while expansion is capped',()=>{
 const large=[{...groups[0],children:Array.from({length:40},(_,i)=>({id:String(i),title:String(i),kind:'topic'}))},...groups.slice(1)];
 const nodes=mindTree(large,'0');
 assert.equal(nodes.length,26);
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const a=nodes[i].position,b=nodes[j].position;
  assert(Math.abs(a.x-b.x)>=CARD_WIDTH||Math.abs(a.y-b.y)>=CARD_HEIGHT);
 }
 assert.equal(normalizeMapTerm('  كِيرشِهف '),normalizeMapTerm('کیرشهف'));
 assert.equal(normalizeMapTerm('پيش‌نياز'),normalizeMapTerm('پیشنیاز'));
});
