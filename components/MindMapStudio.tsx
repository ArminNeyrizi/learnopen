import {useEffect,useRef,useState,type ChangeEvent} from 'react';
import {Background,Handle,Position,ReactFlow,ReactFlowProvider,useReactFlow,type Connection,type Edge,type Node,type NodeProps,type OnNodesChange} from '@xyflow/react';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Focus,GitBranch,Link2,Minus,Plus,Redo2,Trash2,Undo2} from 'lucide-react';
import styles from './MindMapStudio.module.css';

export type MindMapSpec={
  type:'mind-map';
  version:1;
  nodes:{id:string;label:string;x:number;y:number}[];
  edges:{source:string;target:string}[];
};
type Props={en:boolean;value:MindMapSpec;onChange:(spec:MindMapSpec)=>void;readOnly?:boolean};
type MapNode=MindMapSpec['nodes'][number];
type CanvasNode=Node<{label:string;rtl:boolean;editable:boolean},'topic'>;
type Point={x:number;y:number};

const WIDTH=180, HEIGHT=62, GRID=12, EXTENT=10_000, MAX_NODES=40, MAX_EDGES=80, MAX_LABEL=120;
const edgeKey=(edge:MindMapSpec['edges'][number])=>edge.source+'|'+edge.target;
const coordinate=(number:number)=>Math.max(-EXTENT,Math.min(EXTENT,Math.round(number)));
const equal=(a:MindMapSpec,b:MindMapSpec)=>JSON.stringify(a)===JSON.stringify(b);

function TopicCard({data,selected}:NodeProps<CanvasNode>){
  return <div className={styles.card} data-selected={selected||undefined}>
    <Handle type="target" position={data.rtl?Position.Right:Position.Left} isConnectable={data.editable}/>
    <bdi dir="auto" title={data.label}>{data.label}</bdi>
    <Handle type="source" position={data.rtl?Position.Left:Position.Right} isConnectable={data.editable}/>
  </div>;
}
const nodeTypes={topic:TopicCard};
function availablePosition(nodes:MapNode[],anchor:Point,right:boolean,index:number):Point{
  const side=right?1:-1;
  for(let n=0;n<MAX_NODES+1;n++){
    const offset=index+n;
    const dy=(offset%2===0?1:-1)*Math.ceil(offset/2)*(HEIGHT+GRID*2);
    const x=coordinate(anchor.x+side*(WIDTH+GRID*5));
    const y=coordinate(anchor.y+dy);
    if(nodes.every(node=>Math.abs(node.x-x)>=WIDTH+GRID||Math.abs(node.y-y)>=HEIGHT+GRID))return {x,y};
  }
  return {x:coordinate(anchor.x),y:coordinate(anchor.y+HEIGHT+GRID*2)};
}
function Studio({en,value,onChange,readOnly=false}:Props){
  const t=(fa:string,english:string)=>en?english:fa;
  const [picked,setPicked]=useState(value.nodes[0]?.id??'');
  const [connectTo,setConnectTo]=useState('');
  const [labelEdit,setLabelEdit]=useState<{id:string;value:string}|null>(null);
  const [notice,setNotice]=useState('');
  const [dragPositions,setDragPositions]=useState<Record<string,Point>>({});
  const [history,setHistory]=useState<{undo:MindMapSpec[];redo:MindMapSpec[]}>({undo:[],redo:[]});
  const flow=useReactFlow<CanvasNode,Edge>();
  const inputRef=useRef<HTMLInputElement>(null);
  const pendingFocus=useRef(false);
  const lastEmitted=useRef<MindMapSpec|null>(null);
  const lastInput=useRef(value);
  const pickedId=value.nodes.some(x=>x.id===picked)?picked:(value.nodes[0]?.id??'');
  const current=value.nodes.find(node=>node.id===pickedId);
  const name=labelEdit?.id===pickedId?labelEdit.value:(current?.label??'');
  const nodeById=new Map(value.nodes.map(n=>[n.id,n]));
  const editing=!readOnly;

  // If a different document replaces this component's value, old edits must
  // not leak into its history. Authorship/persistence stay with the caller.
  useEffect(()=>{
    if(lastInput.current!==value&&!equal(lastInput.current,value)){
      if(!lastEmitted.current||!equal(lastEmitted.current,value)){
        setHistory({undo:[],redo:[]});
        setLabelEdit(null);
        setDragPositions({});
        setNotice('');
      }
      lastInput.current=value;
    }
  },[value]);
  useEffect(()=>{
    if(pendingFocus.current&&current){
      pendingFocus.current=false;
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  },[pickedId,current]);

  const setSpec=(next:MindMapSpec)=>{lastEmitted.current=next;onChange(next);};
  function commit(next:MindMapSpec){
    if(!editing||equal(next,value))return;
    setHistory(h=>({undo:[...h.undo,value].slice(-30),redo:[]}));
    setSpec(next);
  }
  function restore(direction:'undo'|'redo'){
    if(!editing)return;
    const stack=history[direction];
    const next=stack.at(-1);
    if(!next)return;
    const other=direction==='undo'?'redo':'undo';
    setHistory({...history,[direction]:stack.slice(0,-1),[other]:[...history[other],value].slice(-30)});
    setLabelEdit(null);
    setDragPositions({});
    setSpec(next);
    setNotice(direction==='undo'?t('آخرین تغییر برگردانده شد.','Last change undone.'):t('تغییر دوباره اعمال شد.','Change redone.'));
  }
  function select(id:string){
    setPicked(id);
    setLabelEdit(null);
    setConnectTo('');
    setNotice('');
  }
  function center(node:MapNode){
    void flow.setCenter(node.x+WIDTH/2,node.y+HEIGHT/2,{duration:160,zoom:Math.max(flow.getZoom(),0.55)});
  }
  function add(child:boolean){
    if(!editing||value.nodes.length>=MAX_NODES||(child&&(!current||value.edges.length>=MAX_EDGES)))return;
    const stem=globalThis.crypto?.randomUUID?.().replace(/-/g,'')??Math.random().toString(36).slice(2);
    let id='n-'+stem;
    let suffix=1;
    while(nodeById.has(id))id='n-'+stem+'-'+suffix++;
    const anchor=current??value.nodes[0];
    const position=anchor?availablePosition(value.nodes,anchor,en,child?0:1):{x:0,y:0};
    const node:MapNode={id,label:child?t('شاخهٔ تازه','New branch'):t('موضوع تازه','New topic'),...position};
    pendingFocus.current=true;
    select(id);
    commit({...value,nodes:[...value.nodes,node],edges:child&&current?[...value.edges,{source:current.id,target:id}]:value.edges});
    setNotice(child?t('شاخهٔ تازه ساخته شد.','Branch added.'):t('موضوع تازه ساخته شد.','Topic added.'));
    center(node);
  }
  function rename(){
    if(!current||!editing)return;
    const label=name.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,MAX_LABEL);
    if(!label){setNotice(t('نام موضوع نمی‌تواند خالی باشد.','A topic name cannot be empty.'));return;}
    commit({...value,nodes:value.nodes.map(n=>n.id===current.id?{...n,label}:n)});
    setLabelEdit(null);
    setNotice(t('نام موضوع به‌روز شد.','Topic renamed.'));
  }
  function removeNode(){
    if(!editing||!current||value.nodes.length<=1)return;
    const nodes=value.nodes.filter(node=>node.id!==current.id);
    select(nodes[0]?.id??'');
    commit({...value,nodes,edges:value.edges.filter(edge=>edge.source!==current.id&&edge.target!==current.id)});
    setNotice(t('موضوع و پیوندهای آن حذف شدند.','Topic and its links removed.'));
  }
  function canConnect(source:string,target:string){
    return editing&&source!==target&&nodeById.has(source)&&nodeById.has(target)&&value.edges.length<MAX_EDGES&&!value.edges.some(edge=>edge.source===source&&edge.target===target);
  }
  function addLink(source:string,target:string){
    if(!canConnect(source,target))return;
    commit({...value,edges:[...value.edges,{source,target}]});
    setConnectTo('');
    setNotice(t('پیوند اضافه شد.','Link added.'));
  }
  function removeLink(target:MindMapSpec['edges'][number]){
    if(!editing)return;
    commit({...value,edges:value.edges.filter(edge=>edgeKey(edge)!==edgeKey(target))});
    setNotice(t('پیوند حذف شد.','Link removed.'));
  }
  function move(dx:number,dy:number){
    if(!editing||!current)return;
    commit({...value,nodes:value.nodes.map(node=>node.id===current.id?{...node,x:coordinate(node.x+dx),y:coordinate(node.y+dy)}:node)});
  }
  const onNodesChange:OnNodesChange<CanvasNode>=(changes)=>{
    if(!editing)return;
    const positions:Record<string,Point>={};
    const ended:Record<string,Point>={};
    for(const change of changes){
      if(change.type==='select'&&change.selected&&nodeById.has(change.id))select(change.id);
      if(change.type==='position'&&change.position&&nodeById.has(change.id)){
        const point={x:coordinate(change.position.x),y:coordinate(change.position.y)};
        if(change.dragging===true)positions[change.id]=point;
        else ended[change.id]=point;
      }
    }
    if(Object.keys(positions).length||Object.keys(ended).length){
      setDragPositions(prev=>{
        const next={...prev,...positions};
        for(const id of Object.keys(ended))delete next[id];
        return next;
      });
    }
    if(Object.keys(ended).length)commit({...value,nodes:value.nodes.map(node=>ended[node.id]?{...node,...ended[node.id]}:node)});
  };
  const nodes:CanvasNode[]=value.nodes.map(node=>({
    id:node.id,type:'topic',position:editing&&dragPositions[node.id]?dragPositions[node.id]:{x:node.x,y:node.y},
    ariaLabel:node.label,selected:editing&&node.id===pickedId,
    style:{width:WIDTH,height:HEIGHT},measured:{width:WIDTH,height:HEIGHT},data:{label:node.label,rtl:!en,editable:editing},
  }));
  const edges:Edge[]=value.edges.map(edge=>({...edge,id:edgeKey(edge),selectable:false,focusable:false,style:{stroke:'var(--muted)',strokeWidth:1.75}}));
  const links=current?value.edges.filter(edge=>edge.source===current.id||edge.target===current.id):[];
  const locale=editing?t('برای انتخاب موضوع Enter یا Space را بزنید؛ برای جابه‌جایی از کلیدهای جهت یا دکمه‌های پنل استفاده کنید.','Press Enter or Space to select the topic, then move it with arrow keys or the panel controls.'):t('موضوع نقشهٔ ذهنی.','Mind-map topic.');
  const fit=()=>void flow.fitView({padding:.24,duration:180,maxZoom:1.12});

  return <section className={styles.studio} dir={en?'ltr':'rtl'} aria-label={editing?t('ویرایشگر دیداری مایندمپ','Visual mind-map editor'):t('نمای مایندمپ','Mind-map viewer')}>
    <div className={styles.toolbar}>
      {editing&&<>
        <button type="button" className="button primary" disabled={value.nodes.length>=MAX_NODES} onClick={()=>add(false)}><Plus size={16}/>{t('موضوع تازه','Add topic')}</button>
        <button type="button" className="button white" disabled={!current||value.nodes.length>=MAX_NODES||value.edges.length>=MAX_EDGES} onClick={()=>add(true)}><GitBranch size={16}/>{t('افزودن شاخه','Add branch')}</button>
        <button type="button" className="button white" disabled={!history.undo.length} aria-label={t('بازگردانی','Undo')} title={t('بازگردانی','Undo')} onClick={()=>restore('undo')}><Undo2 size={16}/></button>
        <button type="button" className="button white" disabled={!history.redo.length} aria-label={t('انجام دوباره','Redo')} title={t('انجام دوباره','Redo')} onClick={()=>restore('redo')}><Redo2 size={16}/></button>
      </>}
      <div className={styles.viewportTools} aria-label={t('کنترل بوم','Canvas controls')}>
        <button type="button" className="button white" aria-label={t('کوچک‌نمایی','Zoom out')} title={t('کوچک‌نمایی','Zoom out')} onClick={()=>void flow.zoomOut()}><Minus size={16}/></button>
        <button type="button" className="button white" aria-label={t('بزرگ‌نمایی','Zoom in')} title={t('بزرگ‌نمایی','Zoom in')} onClick={()=>void flow.zoomIn()}><Plus size={16}/></button>
        <button type="button" className="button white" onClick={fit}><Focus size={16}/>{t('نمای کل نقشه','Fit map')}</button>
      </div>
    </div>
    <div className={editing?styles.workspace:styles.viewer}>
      <div className={styles.canvas} dir="ltr" role="region" aria-label={t('بوم مایندمپ','Mind-map canvas')}>
        <ReactFlow<CanvasNode,Edge> nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={editing?onNodesChange:undefined}
          onNodeClick={editing?(_event,node)=>select(node.id):undefined}
          onConnect={editing?(c:Connection)=>addLink(c.source,c.target):undefined}
          isValidConnection={editing?(c)=>canConnect(c.source,c.target):undefined}
          nodesConnectable={editing} nodesDraggable={editing} nodesFocusable elementsSelectable={editing}
          edgesFocusable={false} edgesReconnectable={false} deleteKeyCode={null}
          fitView fitViewOptions={{padding:.24,maxZoom:1.12}} minZoom={.12} maxZoom={2.2}
          zoomOnScroll={false} zoomOnDoubleClick={false} snapToGrid={editing} snapGrid={[GRID,GRID]}
          ariaLabelConfig={{'node.a11yDescription.default':locale,'node.a11yDescription.keyboardDisabled':locale,'edge.a11yDescription.default':t('پیوند بین دو موضوع.','Link between topics.'),'handle.ariaLabel':t('نقطهٔ پیوند','Connection point')}}>
          <Background gap={24} size={1} color="var(--line-strong)"/>
        </ReactFlow>
      </div>
      {editing&&<aside className={styles.inspector} aria-label={t('تنظیمات موضوع','Topic settings')}>
        <label>{t('موضوع انتخاب‌شده','Selected topic')}
          <select value={pickedId} disabled={!value.nodes.length} onChange={(e:ChangeEvent<HTMLSelectElement>)=>{select(e.target.value);const n=nodeById.get(e.target.value);if(n)center(n);}}>
            {!value.nodes.length&&<option value="">{t('موضوعی نیست','No topics')}</option>}
            {value.nodes.map(n=><option key={n.id} value={n.id}>{n.label}</option>)}
          </select>
        </label>
        {current&&<>
          <div className={styles.row}>
            <label>{t('نام موضوع','Topic name')}<input ref={inputRef} value={name} dir="auto" maxLength={MAX_LABEL} onChange={e=>setLabelEdit({id:current.id,value:e.target.value})} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();rename();}}}/></label>
            <button type="button" className="button white" disabled={name.trim()===current.label} onClick={rename}>{t('ثبت نام','Rename')}</button>
          </div>
          <div className={styles.nudge} role="group" aria-label={t('جابه‌جایی موضوع بدون کشیدن','Move topic without dragging')}>
            <button type="button" className="button white" aria-label={t('جابه‌جایی به چپ','Move left')} onClick={()=>move(-GRID,0)}><ArrowLeft size={16}/></button>
            <button type="button" className="button white" aria-label={t('جابه‌جایی به بالا','Move up')} onClick={()=>move(0,-GRID)}><ArrowUp size={16}/></button>
            <button type="button" className="button white" aria-label={t('جابه‌جایی به پایین','Move down')} onClick={()=>move(0,GRID)}><ArrowDown size={16}/></button>
            <button type="button" className="button white" aria-label={t('جابه‌جایی به راست','Move right')} onClick={()=>move(GRID,0)}><ArrowRight size={16}/></button>
          </div>
          <div className={styles.row}>
            <label>{t('پیوند به موضوع','Link to topic')}<select value={connectTo} onChange={e=>setConnectTo(e.target.value)}>
              <option value="">{t('انتخاب موضوع','Choose a topic')}</option>
              {value.nodes.filter(n=>canConnect(current.id,n.id)).map(n=><option key={n.id} value={n.id}>{n.label}</option>)}
            </select></label>
            <button type="button" className="button white" disabled={!canConnect(current.id,connectTo)} onClick={()=>addLink(current.id,connectTo)}><Link2 size={16}/>{t('پیوند','Link')}</button>
          </div>
          {links.length>0&&<ul className={styles.links}>
            {links.map(edge=><li key={edgeKey(edge)}><span><bdi>{nodeById.get(edge.source)?.label}</bdi> <span aria-hidden="true">{en?'→':'←'}</span> <bdi>{nodeById.get(edge.target)?.label}</bdi></span><button type="button" className="button white" aria-label={t('حذف پیوند','Remove link')+': '+nodeById.get(edge.source)?.label+' / '+nodeById.get(edge.target)?.label} onClick={()=>removeLink(edge)}><Trash2 size={14}/></button></li>)}
          </ul>}
          <button type="button" className="button white" disabled={value.nodes.length<=1} onClick={removeNode}><Trash2 size={15}/>{t('حذف موضوع','Remove topic')}</button>
        </>}
        {value.nodes.length===MAX_NODES&&<small>{t('سقف ۴۰ موضوع رسیده است.','This map has reached the 40-topic limit.')}</small>}
      </aside>}
    </div>
    {editing?<div className={styles.footer}><p>{t('موضوع را بکش یا با دکمه‌های جهت حرکت بده. برای پیوند، از نقطهٔ کنار موضوع یا پنل تنظیمات استفاده کن.','Drag a topic or use the arrow controls. Connect via a topic handle or the settings panel.')}</p><small role="status">{notice}</small></div>:<details className={styles.outline}>
      <summary>{t('نمای متنی موضوع‌ها و پیوندها','Text list of topics and links')}</summary>
      <ul>{value.nodes.map(node=><li key={node.id}><bdi>{node.label}</bdi>{value.edges.filter(edge=>edge.source===node.id).length>0&&<ul>{value.edges.filter(edge=>edge.source===node.id).map(edge=><li key={edgeKey(edge)}><bdi>{nodeById.get(edge.target)?.label}</bdi></li>)}</ul>}</li>)}</ul>
    </details>}
  </section>;
}
export default function MindMapStudio(props:Props){
  return <ReactFlowProvider><Studio {...props}/></ReactFlowProvider>;
}
