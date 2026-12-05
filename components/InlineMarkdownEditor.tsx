import {useEffect,useRef} from 'react';
import {Annotation,EditorState,Transaction,type Range} from '@codemirror/state';
import {Decoration,EditorView,ViewPlugin,WidgetType,drawSelection,keymap,type DecorationSet,type ViewUpdate} from '@codemirror/view';
import {defaultKeymap,history,historyKeymap} from '@codemirror/commands';
import {ensureSyntaxTree} from '@codemirror/language';
import {markdown} from '@codemirror/lang-markdown';
import katex from 'katex';
import styles from './InlineMarkdownEditor.module.css';

type Props={value:string;onChange:(value:string)=>void;en:boolean;maxLength:number};
const external=Annotation.define<boolean>();
const hidden=Decoration.replace({});
const format=Object.fromEntries(['strong','em','inlinecode','link','wiki'].map(k=>[k,Decoration.mark({class:'cm-unipedia-'+k})]));
const lineStyle=(name:string)=>Decoration.line({class:'cm-unipedia-'+name});
class MathWidget extends WidgetType {
 constructor(readonly formula:string){super();}
 eq(other:MathWidget){return this.formula===other.formula;}
 toDOM(){
  const span=document.createElement('span');span.className='cm-unipedia-math';span.dir='ltr';
  try{katex.render(this.formula,span,{trust:false,throwOnError:false,maxExpand:150,maxSize:10,strict:'ignore'});}
  catch{span.textContent=this.formula;}
  return span;
 }
}
class BulletWidget extends WidgetType {
 toDOM(){const span=document.createElement('span');span.className='cm-unipedia-bullet';span.textContent='•';return span;}
}
const bullet=Decoration.replace({widget:new BulletWidget()});
export function sourceSeparator(value:string){return value.includes('\r\n')&&!value.replace(/\r\n/g,'').includes('\n')?'\r\n':'\n';}
function preview(view:EditorView):DecorationSet {
 const {state}=view, doc=state.doc;
 const ranges:Range<Decoration>[]=[];
 const selected=view.hasFocus?state.selection.ranges.map(r=>[doc.lineAt(r.from).number,doc.lineAt(r.to).number]):[];
 const active=(at:number)=>selected.some(([a,b])=>{const n=doc.lineAt(at).number;return n>=a&&n<=b;});
 const add=(d:Decoration,from:number,to=from)=>{if(from<=to)ranges.push(d.range(from,to));};
 const top=view.visibleRanges[0]?.from??0, bottom=view.visibleRanges.at(-1)?.to??doc.length;
 const tree=ensureSyntaxTree(state,bottom,40);
 if(!tree)return Decoration.none;
 const skipped:[number,number][]=[];
 const codeLines=new Set<number>();
 function repositionBlock(from:number,to:number){
  const first=doc.lineAt(Math.max(from,top)).number,last=doc.lineAt(Math.min(to,bottom)).number;
  for(let n=first;n<=last;n++)if(!codeLines.has(n)){codeLines.add(n);add(lineStyle('codeline'),doc.line(n).from);}
 }
 tree.iterate({from:top,to:bottom,enter(node){
  const {name,from,to}=node;
  if(name==='FencedCode'||name==='CodeBlock'){
   skipped.push([from,to]);repositionBlock(from,to);return false;
  }
  if(name==='Image'||name==='HTMLBlock'||name==='HTMLTag'){skipped.push([from,to]);return false;}
  if(name==='InlineCode'||name==='Link')skipped.push([from,to]);
  const heading=/^ATXHeading([1-6])$/.exec(name);
  if(heading)add(lineStyle('h'+heading[1]),doc.lineAt(from).from);
  if(name==='StrongEmphasis'||name==='Emphasis'||name==='InlineCode'){
   add(format[name==='StrongEmphasis'?'strong':name==='Emphasis'?'em':'inlinecode'],from,to);
  }
  if(name==='Link'&&!active(from)&&doc.lineAt(from).number===doc.lineAt(to).number){
   const marks=node.node.getChildren('LinkMark');
   if(marks.length>=4&&marks[0].to<=marks[1].from){
    add(hidden,marks[0].from,marks[0].to);add(format.link,marks[0].to,marks[1].from);add(hidden,marks[1].from,to);
    return false;
   }
  }
  if(active(from))return;
  if(name==='EmphasisMark'||name==='CodeMark'||name==='QuoteMark')add(hidden,from,to);
  if(name==='HeaderMark'){
   const suffix=doc.sliceString(to,doc.lineAt(to).to).match(/^[ \t]+/)?.[0].length??0;
   add(hidden,from,to+suffix);
  }
  if(name==='ListMark'&&/^[-*+]$/.test(doc.sliceString(from,to)))add(bullet,from,to);
 }});
 for(let n=doc.lineAt(top).number;n<=doc.lineAt(bottom).number;n++){
  const line=doc.line(n);if(active(line.from)||codeLines.has(n))continue;
  const reg=/(?<![\\$])\$([^$\n]{1,250})\$(?!\$)|\[\[([^\[\]\n]{1,120})\]\]/g;
  for(const match of line.text.matchAll(reg)){
   const from=line.from+match.index,to=from+match[0].length;
   if(skipped.some(([a,b])=>from<b&&to>a))continue;
   if(match[1])add(Decoration.replace({widget:new MathWidget(match[1])}),from,to);
   else{add(hidden,from,from+2);add(format.wiki,from+2,to-2);add(hidden,to-2,to);}
  }
 }
 return Decoration.set(ranges,true);
}
const live=ViewPlugin.fromClass(class{
 decorations:DecorationSet;
 constructor(view:EditorView){this.decorations=preview(view);}
 update(change:ViewUpdate){if(change.docChanged||change.viewportChanged||change.selectionSet||change.focusChanged)this.decorations=preview(change.view);}
},{decorations:v=>v.decorations});
export default function InlineMarkdownEditor(props:Props){
 const {value,en,maxLength}=props;
 const host=useRef<HTMLDivElement>(null),editor=useRef<EditorView|null>(null),latest=useRef(props);
 latest.current=props;
 const label=en?'Live Markdown editor':'ویرایشگر درجا';
 useEffect(()=>{
  if(!host.current)return;
  const dep=latest.current;
  const view=new EditorView({parent:host.current,state:EditorState.create({
   doc:dep.value,
   extensions:[
    EditorState.lineSeparator.of(sourceSeparator(dep.value)),markdown(),history(),drawSelection(),
    keymap.of([...defaultKeymap,...historyKeymap]),EditorView.lineWrapping,
    EditorView.contentAttributes.of({'aria-label':dep.en?'Live Markdown editor':'ویرایشگر درجا',dir:dep.en?'ltr':'rtl',lang:dep.en?'en':'fa',spellcheck:'true'}),
    EditorState.transactionFilter.of(tr=>!tr.docChanged||tr.annotation(external)||tr.newDoc.sliceString(0,tr.newDoc.length,tr.state.lineBreak).length<=latest.current.maxLength?tr:[]),
    live,
    EditorView.updateListener.of(u=>{
     if(u.docChanged&&!u.transactions.some(t=>t.annotation(external)))latest.current.onChange(u.state.sliceDoc());
    }),
   ],
  })});
  editor.current=view;
  return ()=>{editor.current=null;view.destroy();};
 },[en]);
 useEffect(()=>{
  const v=editor.current;
  if(v&&v.state.sliceDoc()!==value)v.dispatch({changes:{from:0,to:v.state.doc.length,insert:value},annotations:[external.of(true),Transaction.addToHistory.of(false)]});
 },[value]);
 return <section className={styles.mode} aria-label={label}>
  <p>{en?'Type in the document. The active line shows Markdown; the surrounding text renders in place.':'مستقیم داخل متن بنویس. نشانه‌های Markdown روی خطی که ویرایش می‌کنی دیده می‌شوند و بقیهٔ متن درجا رندر می‌شود.'}</p>
  <div ref={host} className={styles.host}/>
 </section>;
}
