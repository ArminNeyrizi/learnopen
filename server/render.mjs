import {isMindMapFence,parseMindMap} from '../lib/authored-mind-map.mjs';
import {parseInteractive} from '../lib/interactive-content.mjs';
import {circuitSVG} from '../lib/circuit-diagram.mjs';
import MarkdownIt from 'markdown-it';
import katex from 'katex';

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
// Only a revision's validated, authorized raster attachment can appear inline.
md.renderer.rules.image=(tokens,i,options,env,self)=>{
  const token=tokens[i],src=token.attrGet('src')||'',alt=md.utils.escapeHtml(token.content||'');
  if(env.questionContent&&env.questionImageUrl&&src==='attachment'&&alt.trim()){
    return '<img class="question-image" src="'+md.utils.escapeHtml(env.questionImageUrl)+'" alt="'+alt+'" loading="lazy" decoding="async" />';
  }
  // No remote images, data URLs, or arbitrary local resources in authored Markdown.
  return md.utils.escapeHtml('!['+(token.content||'')+']('+src+')');
};
const interactiveFallback=env=>'<p class="circuit-error">'+(env.locale==='en'?'Interactive block is unavailable in this view.':'نمایش تعاملی این بخش در این نما در دسترس نیست.')+'</p>';
const interactiveFence=t=>t.type==='fence'&&t.info.trim()==='interactive';
const originalFence=md.renderer.rules.fence;
md.renderer.rules.fence=(tokens,i,options,env,self)=>{
 if(interactiveFence(tokens[i])||isMindMapFence(tokens[i]))return interactiveFallback(env);
 if(tokens[i].info.trim()==='circuit'){
  try{return '<figure class="circuit-figure" dir="ltr">'+circuitSVG(tokens[i].content)+'</figure>';}catch{return '<p class="circuit-error">Invalid circuit diagram / دیاگرام نامعتبر</p>';}
 }
 const html=originalFence(tokens,i,options,env,self);
 return env.questionContent?'<div class="question-code-block" dir="ltr">'+html+'</div>':html;
};
function formula(source, displayMode) {
  return katex.renderToString(source, {
    displayMode,
    throwOnError: false,
    trust: false,
    strict: 'ignore',
    maxExpand: 250,
    maxSize: 12,
    output: 'htmlAndMathml',
  });
}
md.inline.ruler.before('escape', 'math', (state, silent) => {
  const pos = state.pos;
  if (state.src[pos] !== '$') return false;
  const display = state.src[pos + 1] === '$';
  const marker = display ? '$$' : '$';
  let end = state.src.indexOf(marker, pos + marker.length);
  while (end !== -1 && state.src[end - 1] === '\\')
    end = state.src.indexOf(marker, end + marker.length);
  if (end < 0 || end === pos + marker.length) return false;
  if (!silent) {
    const token = state.push(display ? 'display_math' : 'inline_math', 'math', 0);
    token.content = state.src.slice(pos + marker.length, end);
  }
  state.pos = end + marker.length;
  return true;
});
md.renderer.rules.inline_math = (tokens, i) => formula(tokens[i].content, false);
md.renderer.rules.display_math = (tokens, i) => formula(tokens[i].content, true);
// Document links reuse wiki syntax. Aliases and scoped targets are enabled
// only in the documentation renderer; existing article links remain compatible.
export function wikiTarget(raw,documents=false) {
  const divider=documents?raw.indexOf('|'):-1;
  return divider<0?{target:raw.trim(),label:raw.trim()}:{target:raw.slice(0,divider).trim(),label:raw.slice(divider+1).trim()};
}
md.inline.ruler.before('link','concept',(state,silent)=>{
  const match=/^\[\[([^\[\]\n]{1,120})\]\]/.exec(state.src.slice(state.pos));
  if(!match || state.linkLevel)return false;
  const docs=Boolean(state.env.documentLinks);
  const {target,label}=wikiTarget(match[1],docs);
  if(!target||!label)return false;
  if(!silent){
    const internal=docs?state.env.documentLinks.get(target):null;
    const concept=state.env.concepts?.get(target);
    const locale=state.env.locale==='en'?'en':'fa';
    const href=internal||concept||'/'+locale+'/search?q='+encodeURIComponent(target);
    const link=state.push('link_open','a',1);
    link.attrSet('href',href);
    if(docs){
      link.attrSet('class',internal?'doc-crosslink':concept?'doc-concept-link':'doc-search-link');
      link.attrSet('title',internal?(locale==='en'?'Related page':'صفحه مرتبط'):concept?(locale==='en'?'Encyclopedia article':'مقاله دانشنامه'):(locale==='en'?'Search this concept in learnopen':'جست‌وجوی این مفهوم در لرن‌اوپن'));
    }
    state.push('text','',0).content=label;
    state.push('link_close','a',-1);
  }
  state.pos+=match[0].length;return true;
});
md.core.ruler.push('document_headings',state=>{
  if(!Array.isArray(state.env.headings))return;
  for(let i=0;i<state.tokens.length;i++){
    const tok=state.tokens[i];
    if(tok.type!=='heading_open'||!['h2','h3'].includes(tok.tag))continue;
    const inline=state.tokens[i+1];
    const title=(inline?.children||[]).filter(t=>t.type==='text'||t.type==='code_inline').map(t=>t.content).join('')||inline?.content||'';
    const id='section-'+(state.env.headings.length+1);
    tok.attrSet('id',id);
    state.env.headings.push({id,title,level:Number(tok.tag[1])});
  }
});
export const renderMarkdown = (value,env={}) => md.render(value || '',env);

// Server-only rendering: no author-supplied HTML or external image requests.
export function renderQuestionMarkdown(value,options={}){
 const id=Number(options.revisionId);
 const questionImageUrl=options.hasImage&&Number.isSafeInteger(id)&&id>0?'/api/question-image/'+id:undefined;
 return renderMarkdown(value,{...options,questionContent:true,questionImageUrl});
}

// Split only at standalone parsed fences, not raw text, lists, quotes or escaped code.
// All HTML is still rendered through the existing sanitized Markdown rules.
export function renderArticleBlocks(value,env={}){
 const tokens=md.parse(value||'',env);
 /** @type {({kind:'html',html:string}|{kind:'interactive',spec:ReturnType<typeof parseInteractive>}|{kind:'mind-map',spec:ReturnType<typeof parseMindMap>})[]} */
 const blocks=[];
 let start=0,count=0;
 for(let i=0;i<tokens.length;i++){
  const token=tokens[i];
  const mind=isMindMapFence(token);
  if((!mind&&!interactiveFence(token))||token.level!==0)continue;
  let block;try{
   if(count>=8)throw Error('Too many interactions');
   block=mind?{kind:/** @type {const} */('mind-map'),spec:parseMindMap(token.content)}:{kind:/** @type {const} */('interactive'),spec:parseInteractive(token.content)};
  }catch{continue;}
  if(i>start)blocks.push({kind:'html',html:md.renderer.render(tokens.slice(start,i),md.options,env)});
  blocks.push(block);count++;start=i+1;
 }
 if(start<tokens.length)blocks.push({kind:'html',html:md.renderer.render(tokens.slice(start),md.options,env)});
 return blocks;
}
export function validateInteractiveBlocks(value,allow=false){
 const tokens=md.parse(value||'',{}).filter(t=>interactiveFence(t)||isMindMapFence(t));
 if(tokens.length>8||(!allow&&tokens.length))throw Error('Interactive block not permitted');
 for(const token of tokens){if(token.level!==0)throw Error('Interactive block must stand alone');(isMindMapFence(token)?parseMindMap:parseInteractive)(token.content);}
}
