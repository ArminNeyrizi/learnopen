import {useEffect,useId,useRef,useState,type ChangeEvent,type KeyboardEvent as ReactKeyboardEvent} from 'react';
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
type Point={x:number;y:number};
type Link=MindMapSpec['edges'][number];
type CanvasNode=Node<{
  label:string;rtl:boolean;editable:boolean;helpId:string;drop?:'valid'|'blocked';
  activate:()=>void;key:(event:ReactKeyboardEvent<HTMLButtonElement>)=>void;
},'topic'>;
type DropTarget={id:string;valid:boolean};
type DragSession={id:string;target:DropTarget|null};


const WIDTH=180, HEIGHT=62, GRID=12, EXTENT=10_000, MAX_NODES=40, MAX_EDGES=80, MAX_LABEL=120;
const edgeKey=(edge:MindMapSpec['edges'][number])=>edge.source+'|'+edge.target;
const coordinate=(number:number)=>Math.max(-EXTENT,Math.min(EXTENT,Math.round(number)));
const equal=(a:MindMapSpec,b:MindMapSpec)=>JSON.stringify(a)===JSON.stringify(b);

function TopicCard({id,data,selected}:NodeProps<CanvasNode>){
  return <div className={styles.card} data-selected={selected||undefined} data-drop-target={data.drop}>
    <Handle type="target" position={data.rtl?Position.Right:Position.Left} isConnectable={data.editable}/>
    {data.editable?<button type="button" className={styles.topicButton} data-mind-topic={id}
      aria-pressed={selected} aria-describedby={data.helpId} aria-keyshortcuts="Enter Tab F2 Escape"
      onClick={data.activate} onKeyDown={data.key}>
      <bdi dir="auto" title={data.label}>{data.label}</bdi>
    </button>:<bdi dir="auto" title={data.label}>{data.label}</bdi>}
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
// A node's first incoming link is its structural parent. Later incoming
// links are cross-links; changing the parent does not delete those links.
function parentLink(edges:Link[],id:string){return edges.find(edge=>edge.target===id);}
function descendants(edges:Link[],id:string){
  const found=new Set<string>(),stack=[id];
  while(stack.length){
    const from=stack.pop()!;
    if(found.has(from))continue;
    found.add(from);
    for(const edge of edges)if(edge.source===from)stack.push(edge.target);
  }
  return found;
}
function replaceParent(edges:Link[],node:string,parent:string){
  const previous=parentLink(edges,node);
  const next={source:parent,target:node};
  if(!previous)return [...edges,next];
  // Promote an existing cross-link in place when it becomes the parent,
  // and replace only the first incoming edge.
  return edges.flatMap(edge=>edge===previous?[next]:edgeKey(edge)===edgeKey(next)?[]:[edge]);
}
function clientPoint(event:MouseEvent|TouchEvent):Point|null{
  const pointer='clientX' in event?event:(event.touches[0]??event.changedTouches[0]);
  return pointer?{x:pointer.clientX,y:pointer.clientY}:null;
}
function Studio({en,value,onChange,readOnly=false}:Props){
  const t=(fa:string,english:string)=>en?english:fa;
  const [picked,setPicked]=useState(value.nodes[0]?.id??'');
  const [connectTo,setConnectTo]=useState('');
  const [labelEdit,setLabelEdit]=useState<{id:string;value:string}|null>(null);
  const [notice,setNotice]=useState('');
  const [dragPositions,setDragPositions]=useState<Record<string,Point>>({});
  const [hoverDrop,setHoverDrop]=useState<DropTarget|null>(null);
  const nodeDrag=useRef<DragSession|null>(null);
  const [history,setHistory]=useState<{undo:MindMapSpec[];redo:MindMapSpec[]}>({undo:[],redo:[]});
  const flow=useReactFlow<CanvasNode,Edge>();
  const inputRef=useRef<HTMLInputElement>(null);
  const toolbarRef=useRef<HTMLButtonElement>(null);
  const canvasRef=useRef<HTMLDivElement>(null);
  const helpId=useId();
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
        resetDrag();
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
  function focusTopic(id:string){
    canvasRef.current?.querySelector<HTMLButtonElement>('[data-mind-topic="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
  }
  function focusRename(id:string){
    if(id===pickedId){
      inputRef.current?.focus();
      inputRef.current?.select();
    }else{
      pendingFocus.current=true;
      select(id);
    }
  }
  function add(kind:'topic'|'child'|'sibling',anchorId=pickedId){
    const anchor=nodeById.get(anchorId)??value.nodes[0];
    const parent=kind==='child'?anchor:kind==='sibling'&&anchor?nodeById.get(parentLink(value.edges,anchor.id)?.source??''):undefined;
    if(!editing||value.nodes.length>=MAX_NODES||(kind==='child'&&!parent)||(parent&&value.edges.length>=MAX_EDGES)){
      setNotice(t('جایی برای افزودن موضوع یا پیوند تازه نیست.','There is no room for another topic or link.'));
      return;
    }
    const stem=globalThis.crypto?.randomUUID?.().replace(/-/g,'')??Math.random().toString(36).slice(2);
    let id='n-'+stem;
    let suffix=1;
    while(nodeById.has(id))id='n-'+stem+'-'+suffix++;
    const position=parent?availablePosition(value.nodes,parent,en,0):anchor?
      (kind==='sibling'?availablePosition(value.nodes,{x:anchor.x+(en?-1:1)*(WIDTH+GRID*5),y:anchor.y},en,1):
        availablePosition(value.nodes,anchor,en,1)):{x:0,y:0};
    const label=kind==='child'?t('شاخهٔ تازه','New branch'):t('موضوع تازه','New topic');
    const node:MapNode={id,label,...position};
    pendingFocus.current=true;
    select(id);
    commit({...value,nodes:[...value.nodes,node],edges:parent?[...value.edges,{source:parent.id,target:id}]:value.edges});
    setNotice(t('موضوع ساخته شد. نامش را بنویس.','Topic added. Give it a name.'));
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
  function move(dx:number,dy:number,id=pickedId){
    if(!editing||!nodeById.has(id))return;
    commit({...value,nodes:value.nodes.map(node=>node.id===id?{...node,x:coordinate(node.x+dx),y:coordinate(node.y+dy)}:node)});
  }
  function handleTopicKey(event:ReactKeyboardEvent<HTMLButtonElement>,id:string){
    if(!editing||event.nativeEvent.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key=event.key;
    if(!['Tab','Enter','Escape','F2','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))return;
    if(key==='Tab'&&(value.nodes.length>=MAX_NODES||value.edges.length>=MAX_EDGES))return;
    event.preventDefault();
    event.stopPropagation();
    if(event.repeat&&!key.startsWith('Arrow'))return;
    if(key==='Tab')add('child',id);
    else if(key==='Enter')add('sibling',id);
    else if(key==='Escape')toolbarRef.current?.focus({preventScroll:true});
    else if(key==='F2')focusRename(id);
    else move(key==='ArrowLeft'?-GRID:key==='ArrowRight'?GRID:0,key==='ArrowUp'?-GRID:key==='ArrowDown'?GRID:0,id);
  }
  function dropAt(event:MouseEvent|TouchEvent,id:string){
    if(!editing||event.type==='touchcancel')return null;
    const client=clientPoint(event);
    if(!client)return null;
    const bounds=canvasRef.current?.getBoundingClientRect();
    if(!bounds||client.x<bounds.left||client.x>bounds.right||client.y<bounds.top||client.y>bounds.bottom)return null;
    const point=flow.screenToFlowPosition(client,{snapToGrid:false});
    const candidate=[...value.nodes].reverse().find(node=>node.id!==id&&point.x>=node.x&&point.x<=node.x+WIDTH&&point.y>=node.y&&point.y<=node.y+HEIGHT);
    if(!candidate)return null;
    const before=parentLink(value.edges,id);
    if(before?.source===candidate.id)return {id:candidate.id,valid:false};
    const hasLink=value.edges.some(edge=>edge.source===candidate.id&&edge.target===id);
    return {id:candidate.id,valid:!descendants(value.edges,id).has(candidate.id)&&(Boolean(before)||value.edges.length<MAX_EDGES||hasLink)};
  }
  function resetDrag(){
    nodeDrag.current=null;
    setHoverDrop(null);
    setDragPositions({});
  }
  function moveBranch(_event:MouseEvent|TouchEvent,node:CanvasNode){
    if(!editing)return;
    nodeDrag.current={id:node.id,target:null};
    if(pickedId!==node.id)select(node.id);
  }
  function hoverBranch(event:MouseEvent|TouchEvent,node:CanvasNode){
    const drag=nodeDrag.current;
    if(!drag||drag.id!==node.id)return;
    const next=dropAt(event,node.id);
    if(drag.target?.id!==next?.id||drag.target?.valid!==next?.valid){
      drag.target=next;
      setHoverDrop(next);
    }
  }
  function dropBranch(event:MouseEvent|TouchEvent,node:CanvasNode){
    if(!editing||nodeDrag.current?.id!==node.id)return;
    const from=nodeById.get(node.id);
    const target=dropAt(event,node.id);
    resetDrag();
    if(!from||event.type==='touchcancel')return;
    if(!target){
      commit({...value,nodes:value.nodes.map(n=>n.id===node.id?{...n,x:coordinate(node.position.x),y:coordinate(node.position.y)}:n)});
      return;
    }
    const parent=nodeById.get(target.id);
    if(!target.valid||!parent){
      setNotice(t('این موضوع نمی‌تواند والد تازهٔ شاخه باشد.', 'This topic cannot be the branch’s new parent.'));
      return;
    }
    const structural=value.edges.filter(edge=>edge===parentLink(value.edges,edge.target));
    const subtree=descendants(structural,node.id);
    const position=availablePosition(value.nodes.filter(n=>!subtree.has(n.id)),parent,en,0);
    const dx=position.x-from.x,dy=position.y-from.y;
    commit({...value,edges:replaceParent(value.edges,node.id,parent.id),nodes:value.nodes.map(n=>subtree.has(n.id)?{...n,x:coordinate(n.x+dx),y:coordinate(n.y+dy)}:n)});
    setNotice(t('شاخه با زیرشاخه‌هایش به موضوع تازه منتقل شد.', 'Branch moved to the new parent with its descendants.'));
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
        else if(nodeDrag.current?.id===change.id){
          const session=nodeDrag.current;
          // React Flow emits the final position just before onNodeDragStop.
          // Cancel the transient drag if the library aborts before that callback.
          queueMicrotask(()=>{if(nodeDrag.current===session)resetDrag();});
        }else ended[change.id]=point;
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
    style:{width:WIDTH,height:HEIGHT},measured:{width:WIDTH,height:HEIGHT},data:{
      label:node.label,rtl:!en,editable:editing,helpId,drop:hoverDrop?.id===node.id?(hoverDrop.valid?'valid':'blocked'):undefined,
      activate:()=>select(node.id),key:event=>handleTopicKey(event,node.id),
    },
  }));
  const edges:Edge[]=value.edges.map(edge=>({...edge,id:edgeKey(edge),selectable:false,focusable:false,style:{stroke:'var(--muted)',strokeWidth:1.75}}));
  const links=current?value.edges.filter(edge=>edge.source===current.id||edge.target===current.id):[];
  const locale=t('موضوع نقشهٔ ذهنی.','Mind-map topic.');
  const fit=()=>void flow.fitView({padding:.24,duration:180,maxZoom:1.12});

  return <section className={styles.studio} dir={en?'ltr':'rtl'} aria-label={editing?t('ویرایشگر دیداری مایندمپ','Visual mind-map editor'):t('نمای مایندمپ','Mind-map viewer')}>
    <div className={styles.toolbar}>
      {editing&&<>
        <button type="button" className="button primary" disabled={value.nodes.length>=MAX_NODES} onClick={()=>add('topic')}><Plus size={16}/>{t('موضوع تازه','Add topic')}</button>
        <button type="button" className="button white" disabled={!current||value.nodes.length>=MAX_NODES||value.edges.length>=MAX_EDGES} onClick={()=>add('child')}><GitBranch size={16}/>{t('افزودن شاخه','Add branch')}</button>
        <button type="button" className="button white" disabled={!history.undo.length} aria-label={t('بازگردانی','Undo')} title={t('بازگردانی','Undo')} onClick={()=>restore('undo')}><Undo2 size={16}/></button>
        <button type="button" className="button white" disabled={!history.redo.length} aria-label={t('انجام دوباره','Redo')} title={t('انجام دوباره','Redo')} onClick={()=>restore('redo')}><Redo2 size={16}/></button>
      </>}
      <div className={styles.viewportTools} aria-label={t('کنترل بوم','Canvas controls')}>
        <button type="button" className="button white" aria-label={t('کوچک‌نمایی','Zoom out')} title={t('کوچک‌نمایی','Zoom out')} onClick={()=>void flow.zoomOut()}><Minus size={16}/></button>
        <button type="button" className="button white" aria-label={t('بزرگ‌نمایی','Zoom in')} title={t('بزرگ‌نمایی','Zoom in')} onClick={()=>void flow.zoomIn()}><Plus size={16}/></button>
        <button ref={toolbarRef} type="button" className="button white" onClick={fit}><Focus size={16}/>{t('نمای کل نقشه','Fit map')}</button>
      </div>
    </div>
    {editing&&<div className={styles.shortcuts} id={helpId}>
      <strong>{t('وقتی موضوع در بوم انتخاب است:', 'When a canvas topic has focus:')}</strong>
      <span><kbd>Enter</kbd> {t('موضوع هم‌سطح','Sibling')}</span>
      <span><kbd>Tab</kbd> {t('زیرشاخه','Child')}</span>
      <span><kbd>F2</kbd> {t('تغییر نام','Rename')}</span>
      <span><kbd>Esc</kbd> {t('بازگشت به نوار ابزار','Back to toolbar')}</span>
      <span><kbd>Shift + Tab</kbd> {t('عنصر قبلی','Previous control')}</span>
    </div>}
    <div className={editing?styles.workspace:styles.viewer}>
      <div ref={canvasRef} className={styles.canvas} dir="ltr" role="region" aria-label={t('بوم مایندمپ','Mind-map canvas')}>
        <ReactFlow<CanvasNode,Edge> nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={editing?onNodesChange:undefined}
          onNodeClick={editing?(_event,node)=>select(node.id):undefined}
          onNodeDragStart={editing?moveBranch:undefined} onNodeDrag={editing?hoverBranch:undefined} onNodeDragStop={editing?dropBranch:undefined}
          onConnect={editing?(c:Connection)=>addLink(c.source,c.target):undefined}
          isValidConnection={editing?(c)=>canConnect(c.source,c.target):undefined}
          nodesConnectable={editing} nodesDraggable={editing} nodesFocusable={!editing} elementsSelectable={editing}
          multiSelectionKeyCode={null} selectionKeyCode={null} panActivationKeyCode={null} nodeDragThreshold={3}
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
            <label>{t('نام موضوع','Topic name')}<input ref={inputRef} value={name} dir="auto" maxLength={MAX_LABEL} onChange={e=>setLabelEdit({id:current.id,value:e.target.value})} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;if(e.key==='Enter'){e.preventDefault();rename();focusTopic(current.id);}else if(e.key==='Escape'){e.preventDefault();setLabelEdit(null);focusTopic(current.id);}}}/></label>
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
    {editing?<div className={styles.footer}><p>{t('روی یک موضوع رها کن تا والد شاخه عوض شود؛ رها کردن روی فضای خالی تنها خود موضوع را جابه‌جا می‌کند.','Drop onto a topic to move the branch under it. Drop on empty space to move just the topic.')}</p><small role="status">{notice}</small></div>:<details className={styles.outline}>
      <summary>{t('نمای متنی موضوع‌ها و پیوندها','Text list of topics and links')}</summary>
      <ul>{value.nodes.map(node=><li key={node.id}><bdi>{node.label}</bdi>{value.edges.filter(edge=>edge.source===node.id).length>0&&<ul>{value.edges.filter(edge=>edge.source===node.id).map(edge=><li key={edgeKey(edge)}><bdi>{nodeById.get(edge.target)?.label}</bdi></li>)}</ul>}</li>)}</ul>
    </details>}
  </section>;
}
export default function MindMapStudio(props:Props){
  return <ReactFlowProvider><Studio {...props}/></ReactFlowProvider>;
}
