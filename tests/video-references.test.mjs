import test from 'node:test';
import assert from 'node:assert/strict';
import {parseReference,parseReferences,videoLine,youtubeEmbed} from '../lib/video-references.mjs';
test('typed video references and approved provider canonicalization',()=>{
  const v=parseReference('video:en | MIT lecture | https://youtu.be/AfQxyVuLeCs');
  assert.equal(v.language,'en');assert.equal(v.provider,'YouTube');
  assert.equal(v.url,'https://www.youtube.com/watch?v=AfQxyVuLeCs');
  assert.equal(youtubeEmbed(v.videoId),'https://www.youtube-nocookie.com/embed/AfQxyVuLeCs');
  assert.equal(parseReferences(videoLine(v)+'\n'+videoLine(v)).length,1);
});
test('unsafe origins and malformed ids cannot supply embedded player URLs',()=>{
  for(const url of ['https://youtube.com.evil.example/watch?v=AfQxyVuLeCs','https://youtube.com@evil.example/watch?v=AfQxyVuLeCs','https://www.youtube.com:444/watch?v=AfQxyVuLeCs','https://www.youtube.com/watch?v=x','http://www.youtube.com/watch?v=AfQxyVuLeCs']){
    const v=parseReference('video:en | example | '+url);
    assert.ok(!v?.isVideo);assert.equal(youtubeEmbed(v?.videoId),null);
  }
  assert.equal(parseReference('bad | javascript:alert(1)'),null);
  assert.equal(youtubeEmbed('AfQxyVuLeCs/'),null);
});
test('MIT lesson links work as external videos, source documents stay references',()=>{
  assert.equal(parseReference('video:en | MIT | https://learn.mit.edu/video/13677/lecture-2-basic-circuit-analysis-method?playlist=13675').provider,'MIT OpenCourseWare');
  assert.equal(parseReference('MIT notes | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/').isVideo,false);
  assert.equal(parseReference('video:fa | A | https://www.aparat.com/v/abc123').provider,'Aparat');
});
