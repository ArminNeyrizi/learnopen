import dynamic from 'next/dynamic';
const InlineMarkdownEditor=dynamic(()=>import('./InlineMarkdownEditor'),{ssr:false,loading:()=>null});
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {ArrowDown,ArrowUp,Bold,BookOpen,Code2,GripVertical,Heading2,Italic,List,Network,PenLine,Plus,Quote,Trash2} from 'lucide-react';
import MarkdownIt from 'markdown-it';
import katex from 'katex';
import styles from './VisualLessonEditor.module.css';

type Kind='paragraph'|'heading'|'list'|'callout'|'asset'|'mindmap'|'legacy';
type EditableKind='paragraph'|'heading'|'list'|'callout';
type Block={id:number;kind:Kind;raw:string};
type VisualDocument={blocks:Block[];gaps:string[]};
type Props={
 value:string;
 onChange:(markdown:string)=>void;
 en:boolean;
 onAddMindMap:()=>void;
 onEditMindMap?:(index:number)=>void;
 allowMindMap?:boolean;
 maxLength?:number;
};
const md=new MarkdownIt({html:false,linkify:false,typographer:false});
// The preview never loads image URLs or navigates external links, even from a legacy document.
md.renderer.rules.image=(tokens,i)=>md.utils.escapeHtml(tokens[i].content||'');
md.renderer.rules.link_open=()=>'<span class="editor-preview-link">';
md.renderer.rules.link_close=()=>'</span>';
const math=(s:string,displayMode:boolean)=>katex.renderToString(s,{displayMode,throwOnError:false,trust:false,maxExpand:150,maxSize:10,strict:'ignore'});
md.inline.ruler.before('escape','lesson_math',(state,silent)=>{
 if(state.src[state.pos]!=='$')return false;
 const marker=state.src[state.pos+1]==='$'?'$$':'$';
 let end=state.src.indexOf(marker,state.pos+marker.length);
 while(end>=0&&state.src[end-1]==='\\')end=state.src.indexOf(marker,end+marker.length);
 if(end<=state.pos+marker.length)return false;
 if(!silent){
  const token=state.push('lesson_math','math',0);
  token.content=state.src.slice(state.pos+marker.length,end);
  token.markup=marker;
 }
 state.pos=end+marker.length;
 return true;
});
md.renderer.rules.lesson_math=(tokens,i)=>math(tokens[i].content,tokens[i].markup==='$$');
// A display-math region is never split into draggable blocks, even when it contains blank lines.
md.block.ruler.before('blockquote','lesson_display_math',(state,start,end,silent)=>{
 if(state.sCount[start]-state.blkIndent>=4)return false;
 const row=(line:number)=>state.src.slice(state.bMarks[line]+state.tShift[line],state.eMarks[line]);
 if(row(start).trim()!=='$$')return false;
 let stop=start+1;
 while(stop<end&&row(stop).trim()!=='$$')stop++;
 if(stop>=end)return false;
 if(silent)return true;
 const token=state.push('lesson_display_math','math',0);
 token.content=state.src.slice(state.bMarks[start+1],state.bMarks[stop]);
 token.map=[start,stop+1];
 state.line=stop+1;
 return true;
},{alt:['paragraph']});
md.renderer.rules.lesson_display_math=(tokens,i)=>math(tokens[i].content,true);

const editable=(kind:Kind):kind is EditableKind=>kind==='paragraph'||kind==='heading'||kind==='list'||kind==='callout';
const headingPattern=/^([ ]{0,3}#{1,6}[\t ]+)([^\r\n]*?)([\t ]+#+[\t ]*)?$/;
const kindOf=(type:string,info:string,raw:string):Kind=>{
 if(type==='fence')return info==='unipedia-mindmap'?'mindmap':info==='interactive'||info==='circuit'?'asset':'legacy';
 if(type==='heading_open'&&headingPattern.test(raw))return 'heading';
 if(type==='bullet_list_open'&&raw.split(/\r\n|[\r\n]/).every(row=>/^-[\t ]+\S/.test(row)))return 'list';
 if(type==='blockquote_open'&&raw.split(/\r\n|[\r\n]/).every(row=>/^> ?(?!>)/.test(row)))return 'callout';
 if(type==='paragraph_open')return 'paragraph';
 return 'legacy';
};

export function parseVisualMarkdown(source:string,firstId=0):VisualDocument{
 if(!source)return {blocks:[],gaps:['']};
 const offsets=[0];
 for(const match of source.matchAll(/\r\n|[\r\n]/g))offsets.push(match.index!+match[0].length);
 const tokens=md.parse(source,{});
 const blocks:Block[]=[],gaps:string[]=[];
 let cursor=0;
 for(const token of tokens){
  if(token.level!==0||!token.map)continue;
  const [a,b]=token.map;
  const start=offsets[a]??source.length;
  let end=offsets[b]??source.length;
  if(start<cursor||end<=start)continue;
  // Markdown-it reports some trailing blank lines as part of a list. Keep separators separate
  // from the atomic block so they stay fixed when the block is dragged.
  const part=source.slice(start,end);
  const marker=part.match(/(?:\r\n|[\r\n])(?:[\t ]*(?:\r\n|[\r\n]))*$/);
  if(marker)end-=marker[0].length;
  if(end<=start)continue;
  const raw=source.slice(start,end);
  gaps.push(source.slice(cursor,start));
  blocks.push({id:firstId+blocks.length,raw,kind:kindOf(token.type,token.info.trim(),raw)});
  cursor=end;
 }
 gaps.push(source.slice(cursor));
 return {blocks,gaps};
}
export function serializeVisualMarkdown(doc:VisualDocument){
 return doc.blocks.map((block,i)=>doc.gaps[i]+block.raw).join('')+(doc.gaps[doc.blocks.length]||'');
}

function plain(block:Block){
 const rows=block.raw.split(/\r\n|[\r\n]/);
 if(block.kind==='heading')return headingPattern.exec(block.raw)?.[2]??block.raw;
 if(block.kind==='list')return rows.map(row=>row.replace(/^-[\t ]+/,'')).join('\n');
 if(block.kind==='callout')return rows.map(row=>row.replace(/^> ?/,'')).join('\n');
 return block.raw;
}
function encoded(block:Block,value:string){
 const eol=block.raw.includes('\r\n')?'\r\n':'\n';
 if(!value.trim())return '';
 if(block.kind==='heading'){
  const prior=headingPattern.exec(block.raw);
  return (prior?.[1]??'## ')+value.replace(/[\r\n]+/g,' ')+(prior?.[3]??'');
 }
 if(block.kind==='list')return value.split('\n').filter(row=>row.trim()).map(row=>'- '+row).join(eol);
 if(block.kind==='callout')return value.split('\n').map(row=>'> '+row).join(eol);
 return value.replace(/\r\n|[\r\n]/g,eol);
}
function padForMove(doc:VisualDocument){
 const nl=doc.gaps.some(gap=>gap.includes('\r\n'))?'\r\n':'\n';
 return {...doc,gaps:doc.gaps.map((gap,i)=>i>0&&i<doc.blocks.length&&/^\s*$/.test(gap)&&(gap.match(/\r\n|[\r\n]/g)?.length??0)<2?nl+nl:gap)};
}
function visualHTML(raw:string){
 try{return md.render(raw)}catch{return md.utils.escapeHtml(raw);}
}

export default function VisualLessonEditor({value,onChange,en,onAddMindMap,onEditMindMap,allowMindMap=true,maxLength=24000}:Props){
 const t=(fa:string,english:string)=>en?english:fa;
 const uid=useId();
 const [mode,setMode]=useState<'visual'|'live'|'markdown'>('visual');
 const [doc,setDoc]=useState(()=>parseVisualMarkdown(value));
 const nextId=useRef(doc.blocks.length+1);
 const latest=useRef(value);
 const current=useRef(doc);
 current.current=doc;
 const [editing,setEditing]=useState<number|null>(null);
 const [notice,setNotice]=useState('');
 const [dragging,setDragging]=useState<number|null>(null);
 const [dropTarget,setDropTarget]=useState<number|null>(null);
 const draggingRef=useRef<number|null>(null);
 const field=useRef<HTMLInputElement|HTMLTextAreaElement|null>(null);
 const [typing,setTyping]=useState<{id:number;text:string}|null>(null);
 const count=new Intl.NumberFormat(en?'en':'fa');
 const modeId=uid+'-blocks';
 useEffect(()=>{
  if(value===latest.current)return;
  const incoming=parseVisualMarkdown(value,nextId.current);
  nextId.current+=incoming.blocks.length+1;
  const previous=current.current.blocks.slice();
  incoming.blocks=incoming.blocks.map(block=>{
   const index=previous.findIndex(old=>old.raw===block.raw&&old.kind===block.kind);
   if(index<0)return block;
   const [old]=previous.splice(index,1);
   return {...block,id:old.id};
  });
  latest.current=value;
  setDoc(incoming);
  setTyping(null);
  setEditing(null);
 },[value]);
 useEffect(()=>{if(editing!==null)field.current?.focus();},[editing]);

 const labels:Record<Kind,string>={
  paragraph:t('پاراگراف','Paragraph'),heading:t('عنوان','Heading'),list:t('فهرست','List'),callout:t('نکته','Callout'),
  asset:t('دیاگرام یا آزمایش تعاملی','Diagram or interactive lab'),mindmap:t('مایندمپ','Mind map'),legacy:t('محتوای پیشرفته','Advanced block'),
 };
 const actions=[
  {kind:'paragraph',Icon:Plus},
  {kind:'heading',Icon:Heading2},
  {kind:'list',Icon:List},
  {kind:'callout',Icon:Quote},
 ] as const;
 const mindOrdinals=useMemo(()=>{
  const map=new Map<number,number>();let index=0;
  for(const block of doc.blocks)if(block.kind==='mindmap')map.set(block.id,index++);
  return map;
 },[doc.blocks]);

 function publish(next:VisualDocument){
  const markdown=serializeVisualMarkdown(next);
  if(markdown.length>maxLength){
   setNotice(t('به سقف طول متن رسیدی. برای افزودن متن بیشتر، بخشی از متن را کوتاه کن.','The text limit has been reached. Shorten something before adding more.'));
   return false;
  }
  setDoc(next);
  if(latest.current!==markdown){
   latest.current=markdown;
   onChange(markdown);
  }
  return true;
 }
 function add(kind:EditableKind){
  const pending=doc.blocks.find(block=>!block.raw&&block.kind===kind);
  if(pending){setEditing(pending.id);field.current?.focus();return;}
  const block={id:nextId.current++,kind,raw:''};
  const tail=doc.gaps.at(-1)??'';
  setDoc({blocks:[...doc.blocks,block],gaps:[...doc.gaps.slice(0,-1),'',tail]});
  setTyping({id:block.id,text:''});
  setEditing(block.id);
  setNotice(t('بخش تازه اضافه شد.','New block added.'));
 }
 function edit(block:Block,value:string){
  const index=doc.blocks.findIndex(b=>b.id===block.id);
  const raw=encoded(block,value);
  const gaps=doc.gaps.slice();
  if(!block.raw&&raw){
   const nl=doc.gaps.some(gap=>gap.includes('\r\n'))?'\r\n':'\n';
   if(index>0&&!gaps[index])gaps[index]=nl+nl;
   if(index===doc.blocks.length-1&&gaps[index+1]?.trim()&&!/^(?:\r\n|[\r\n])/.test(gaps[index+1]))gaps[index+1]=nl+nl+gaps[index+1];
  }
  if(publish({blocks:doc.blocks.map(b=>b.id===block.id?{...b,raw}:b),gaps})){
   setTyping({id:block.id,text:value});
   setNotice('');
  }
 }
 function format(block:Block,text:string,marker:string){
  const node=field.current;
  if(!node)return;
  const start=node.selectionStart??text.length,end=node.selectionEnd??start;
  edit(block,text.slice(0,start)+marker+text.slice(start,end)+marker+text.slice(end));
  requestAnimationFrame(()=>{node.focus();node.setSelectionRange(start+marker.length,end+marker.length);});
 }
 function reorder(id:number,to:number){
  const from=doc.blocks.findIndex(b=>b.id===id);
  if(from<0||to<0||to>=doc.blocks.length||from===to)return;
  const blocks=doc.blocks.slice();
  const [block]=blocks.splice(from,1);blocks.splice(to,0,block);
  if(publish(padForMove({...doc,blocks})))setNotice(t('بخش به جایگاه ','Block moved to position ')+count.format(to+1));
 }
 function remove(index:number){
  const block=doc.blocks[index];
  if(!block)return;
  const gaps=doc.gaps.slice();
  const left=gaps[index]??'',right=gaps[index+1]??'';
  gaps.splice(index,2,!left.trim()&&!right.trim()?(left.length>=right.length?left:right):left+right);
  if(publish({blocks:doc.blocks.filter(b=>b.id!==block.id),gaps})){
   setEditing(null);
   setTyping(null);
   setNotice(t('بخش حذف شد. برای برگرداندن، «بازگردانی» را بزن.','Block removed. Choose Undo to restore it.'));
   setUndo({before:doc,after:latest.current});
  }
 }
 const [undo,setUndo]=useState<{before:VisualDocument;after:string}|null>(null);
 const clearDrag=()=>{draggingRef.current=null;setDragging(null);setDropTarget(null);};
 const enableEdit=(block:Block)=>{setTyping({id:block.id,text:plain(block)});setEditing(block.id);};
 const textLabel=t('متن درسنامه','Lesson text');
 const hints=t('برای تغییر ترتیب، دستگیره را بکش یا از دکمه‌های بالا و پایین استفاده کن.','Drag a handle to reorder blocks, or use the Move up and Move down buttons.');
 return <section className={styles.editor} dir={en?'ltr':'rtl'} aria-label={t('ویرایشگر درسنامه','Lesson editor')}>
  <div className={styles.toolbar}>
   <div className={styles.barGroup}>
    <strong>{textLabel}</strong>
    <div className={styles.switch} aria-label={t('حالت ویرایش','Editing mode')}>
     <button type="button" className={styles.button} aria-pressed={mode==='visual'} aria-controls={modeId} onClick={()=>setMode('visual')}><BookOpen size={16} aria-hidden="true"/>{t('دیداری','Visual')}</button>
     <button type="button" className={styles.button} aria-pressed={mode==='live'} aria-controls={modeId} onClick={()=>{setEditing(null);setMode('live');}}>{t('رندر درجا','Live preview')}</button>
     <button type="button" className={styles.button} aria-pressed={mode==='markdown'} aria-controls={modeId} onClick={()=>{setEditing(null);setMode('markdown');}}><Code2 size={16} aria-hidden="true"/>Markdown</button>
    </div>
   </div>
   {mode==='visual'&&<div className={styles.barGroup} aria-label={t('افزودن بخش','Add a block')}>
    {actions.map(({kind,Icon})=><button type="button" key={kind} className={styles.button} onClick={()=>add(kind)}><Icon size={16} aria-hidden="true"/>{labels[kind]}</button>)}
    {allowMindMap&&<button type="button" className={styles.button} onClick={onAddMindMap}><Network size={16} aria-hidden="true"/>{t('افزودن مایندمپ','Add a mind map')}</button>}
   </div>}
  </div>
  {mode==='live'?<div id={modeId} className={styles.source}><InlineMarkdownEditor value={value} onChange={onChange} en={en} maxLength={maxLength}/></div>:mode==='markdown'?<div id={modeId} className={styles.source}>
   <label>{t('کد Markdown متن','Markdown source')}<textarea value={value} rows={11} maxLength={maxLength} dir="auto" onChange={event=>{
    const md=event.target.value,incoming=parseVisualMarkdown(md,nextId.current);
    nextId.current+=incoming.blocks.length+1;
    setDoc(incoming);
    latest.current=md;
    onChange(md);
    setUndo(null);
    setNotice('');
   }}/></label>
  </div>:<div id={modeId} className={styles.visual}>
   <p className={styles.hint}>{hints}</p>
   {!doc.blocks.length&&<div className={styles.empty}>
    <p>{t('متن را با یک پاراگراف یا عنوان شروع کن.','Start writing with a paragraph or a heading.')}</p>
    <button className={styles.button} type="button" onClick={()=>add('paragraph')}>{t('نوشتن اولین پاراگراف','Write the first paragraph')}</button>
   </div>}
   {doc.blocks.map((block,i)=>{
    const editingBlock=editing===block.id&&editable(block.kind);
    const text=typing?.id===block.id?typing.text:plain(block);
    const title=labels[block.kind];
    return <article className={styles.block} data-dragging={dragging===block.id?'true':undefined} data-drop-target={dropTarget===block.id?'true':undefined} key={block.id} onDragOver={e=>{
     if(draggingRef.current===null||draggingRef.current===block.id)return;
     e.preventDefault();e.dataTransfer.dropEffect='move';setDropTarget(block.id);
    }} onDrop={e=>{
     if(draggingRef.current===null)return;
     e.preventDefault();reorder(draggingRef.current,i);clearDrag();
    }}>
     <div className={styles.blockHeader}>
      <div className={styles.blockId}>
       <span className={styles.drag} draggable onDragStart={e=>{
        draggingRef.current=block.id;setDragging(block.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(block.id));
       }} onDragEnd={clearDrag} aria-hidden="true" title={t('برای جابه‌جایی بکش','Drag to reorder')}><GripVertical size={17}/></span>
       <strong>{title}</strong><small>{count.format(i+1)}</small>
      </div>
      <div className={styles.barGroup}>
       {editable(block.kind)&&!editingBlock&&<button type="button" className={styles.button} onClick={()=>enableEdit(block)}><PenLine size={15} aria-hidden="true"/>{t('ویرایش','Edit')}</button>}
       {block.kind==='mindmap'&&allowMindMap&&onEditMindMap&&<button type="button" className={styles.button} onClick={()=>onEditMindMap(mindOrdinals.get(block.id)!)}><PenLine size={15} aria-hidden="true"/>{t('باز کردن مایندمپ','Open mind map')}</button>}
       <button type="button" className={styles.iconButton} aria-label={t('انتقال به بالا','Move up')+' '+count.format(i+1)} disabled={i===0} onClick={()=>reorder(block.id,i-1)}><ArrowUp size={16} aria-hidden="true"/></button>
       <button type="button" className={styles.iconButton} aria-label={t('انتقال به پایین','Move down')+' '+count.format(i+1)} disabled={i===doc.blocks.length-1} onClick={()=>reorder(block.id,i+1)}><ArrowDown size={16} aria-hidden="true"/></button>
       <button type="button" className={styles.iconButton} aria-label={t('حذف بخش','Remove block')+' '+count.format(i+1)} onClick={()=>remove(i)}><Trash2 size={16} aria-hidden="true"/></button>
      </div>
     </div>
     {editingBlock&&<div className={styles.inputArea}>
      {(block.kind==='paragraph'||block.kind==='heading')&&<div className={styles.barGroup} aria-label={t('قالب‌بندی متن','Text formatting')}>
       <button type="button" className={styles.iconButton} aria-label={t('پررنگ','Bold')} onClick={()=>format(block,text,'**')}><Bold size={15} aria-hidden="true"/></button>
       <button type="button" className={styles.iconButton} aria-label={t('مورب','Italic')} onClick={()=>format(block,text,'*')}><Italic size={15} aria-hidden="true"/></button>
      </div>}
      <label>{title}{block.kind==='heading'?<input dir="auto" value={text} ref={node=>{field.current=node;}} onChange={event=>edit(block,event.target.value)}/>:<textarea dir="auto" rows={block.kind==='list'?4:3} value={text} ref={node=>{field.current=node;}} placeholder={block.kind==='list'?t('هر گزینه را در یک خط بنویس','Write one item per line'):undefined} onChange={event=>edit(block,event.target.value)}/>}</label>
      <button type="button" className={styles.button} onClick={()=>{setTyping(null);setEditing(null);}}>{t('پایان ویرایش این بخش','Done editing this block')}</button>
     </div>}
     {block.kind==='mindmap'?<div className={styles.asset}><Network size={20} aria-hidden="true"/><p>{t('مایندمپ داخل درسنامه','Mind map embedded in this lesson')}</p></div>:
      block.kind==='asset'?<div className={styles.asset}><Network size={20} aria-hidden="true"/><p>{t('شکل یا آزمایش تعاملی حفظ می‌شود. برای تغییر کد آن از حالت Markdown استفاده کن.','The diagram or lab is preserved. Use Markdown mode to change its source.')}</p></div>:
      block.raw?<div className={styles.preview} dir="auto" dangerouslySetInnerHTML={{__html:visualHTML(block.raw)}}/>:
      !editingBlock?<p className={styles.hint}>{t('این بخش هنوز متنی ندارد.','This block does not have any text yet.')}</p>:null}
    </article>;
   })}
  </div>}
  <div className={styles.footer}>
   <div role="status" aria-live="polite">{notice}</div>
   {undo&&undo.after===value&&<button type="button" className={styles.button} onClick={()=>{if(publish(undo.before)){setUndo(null);setNotice(t('بخش برگردانده شد.','Block restored.'));}}}>{t('بازگردانی','Undo')}</button>}
   <small>{count.format(value.length)} / {count.format(maxLength)} {t('نویسه','characters')}</small>
  </div>
 </section>;
}
