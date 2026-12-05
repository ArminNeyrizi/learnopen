import MarkdownIt from 'markdown-it';
const md=new MarkdownIt({html:false});
const tag='unipedia-mindmap';
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const expect=v=>{if(!v)throw Error('Invalid mind map');};
const id=/^[A-Za-z0-9_-]{1,48}$/;
const bounded=n=>Number.isSafeInteger(n)&&Math.abs(n)<=10000;
/** @typedef {{type:'mind-map',version:1,nodes:{id:string,label:string,x:number,y:number}[],edges:{source:string,target:string}[]}} AuthoredMindMap */
/** @returns {AuthoredMindMap} */
export function parseMindMap(input){
 expect(typeof input==='string'&&input.length<=18000);
 const x=JSON.parse(input);
 expect(exact(x,['type','version','nodes','edges'])&&x.type==='mind-map'&&x.version===1);
 expect(Array.isArray(x.nodes)&&x.nodes.length>0&&x.nodes.length<=40&&Array.isArray(x.edges)&&x.edges.length<=80);
 const ids=new Set(), links=new Set();
 const nodes=x.nodes.map(n=>{
  expect(exact(n,['id','label','x','y'])&&typeof n.id==='string'&&id.test(n.id)&&!ids.has(n.id));
  expect(typeof n.label==='string'&&n.label.trim().length>0&&n.label.length<=120&&!/[\x00-\x1F\x7F]/.test(n.label)&&bounded(n.x)&&bounded(n.y));
  ids.add(n.id);return {id:n.id,label:n.label.trim(),x:n.x,y:n.y};
 });
 const edges=x.edges.map(e=>{
  expect(exact(e,['source','target'])&&ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target);
  const k=e.source+'>'+e.target;expect(!links.has(k));links.add(k);
  return {source:e.source,target:e.target};
 });
 return {type:'mind-map',version:1,nodes,edges};
}
export function isMindMapFence(token){return token.type==='fence'&&token.info.trim()===tag;}
export function emptyMindMap(label){
 return parseMindMap(JSON.stringify({type:'mind-map',version:1,nodes:[{id:'root',label,x:0,y:0}],edges:[]}));
}
export function mapBlocks(source){
 const offsets=[0];
 for(const match of source.matchAll(/\r\n|[\r\n]/g))offsets.push(match.index+match[0].length);
 return md.parse(source,{}).filter(t=>isMindMapFence(t)&&t.level===0&&t.map).map(t=>({
  start:offsets[t.map[0]]??source.length,end:offsets[t.map[1]]??source.length,content:t.content,
 }));
}
/** @param {string} source @param {AuthoredMindMap} spec @param {number|null} index */
export function insertMindMap(source,spec,index=null){
 const map=parseMindMap(JSON.stringify(spec)), blocks=mapBlocks(source);
 const newline=source.includes('\r\n')?'\r\n':'\n';
 const fence=['~~~'+tag,JSON.stringify(map),'~~~'].join(newline);
 let next;
 if(index===null){
  expect(blocks.length<8);
  next=source+(source?newline+newline:'')+fence+newline;
  // Do not accidentally insert inside a malformed, unclosed Markdown fence.
  expect(mapBlocks(next).length===blocks.length+1);
 }else{
  const b=blocks[index];expect(b);
  next=source.slice(0,b.start)+fence+newline+source.slice(b.end);
 }
 expect(next.length<=24000);
 return next;
}
