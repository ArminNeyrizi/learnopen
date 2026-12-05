import {test} from 'node:test';
import assert from 'node:assert/strict';
import {studyMap,lessonStep} from '../server/study-map.mjs';
const chapters=[{id:'one',title:'One',en:'One',topics:['a','b','c','d']}];
const row=(id,topic,kind='article',language='fa')=>({id,topic,kind,language});
test('retains the declared order and includes unmapped published topics',()=>{
  const map=studyMap(chapters,[row(1,'external'),row(2,'b','question')]);
  assert.deepEqual(map.map(x=>x.id),['one','other']);
  assert.deepEqual(map[0].nodes.map(x=>x.topic),['a','b','c','d']);
  assert.deepEqual(map[0].nodes[1].exercises.map(x=>x.id),[2]);
  assert.equal(map[1].nodes[0].lessons[0].id,1);
});
test('coherent lesson navigation skips unavailable topics, prefers locale and keeps exercises scoped',()=>{
  const items=[row(1,'a'),row(2,'b'),row(3,'b','question','en'),row(4,'b','question'),row(5,'c','question'),row(6,'d','article','en'),row(7,'d')];
  const current=lessonStep(chapters,items,items[1]);
  assert.equal(current.previous.id,1);
  assert.equal(current.next.id,7);
  assert.equal(current.exercise.id,4);
  assert.equal(lessonStep(chapters,items,items[0]).previous,null);
});
