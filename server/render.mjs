import MarkdownIt from 'markdown-it';
import katex from 'katex';

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
md.disable('image');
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
md.inline.ruler.before('link','concept',(state,silent)=>{
  const match=/^\[\[([^\[\]\n]{1,120})\]\]/.exec(state.src.slice(state.pos));
  if(!match || state.linkLevel)return false;
  if(!silent){
    const term=match[1].trim();
    const link=state.push('link_open','a',1);
    link.attrSet('href',state.env.concepts?.get(term) || '/'+(state.env.locale || 'fa')+'/search?q='+encodeURIComponent(term));
    state.push('text','',0).content=term;
    state.push('link_close','a',-1);
  }
  state.pos+=match[0].length;return true;
});
export const renderMarkdown = (value,env={}) => md.render(value || '',env);
