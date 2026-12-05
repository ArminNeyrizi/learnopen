import {useEffect,useMemo,useRef,useState} from 'react';
import {Background,Handle,MiniMap,Position,ReactFlow,ReactFlowProvider,useReactFlow,type Edge,type Node,type NodeProps} from '@xyflow/react';
import {Expand,LocateFixed,Minus,Plus,Search,Waypoints} from 'lucide-react';
import {CARD_HEIGHT,CARD_WIDTH,mindTree,normalizeMapTerm} from '../lib/mind-tree.mjs';

export type MapChild={id:string;title:string;kind:'topic'|'lesson';href?:string;topic?:string;lesson?:string;exercise?:string};
export type MapBranch={id:string;title:string;children?:MapChild[]};
type MindNode=Node<{label:string;kind:string;side:number;active?:boolean;tag:string;onClick:()=>void},'mind'>;
type Props={root:string;branches:MapBranch[];selected:string;topic?:string;onBranch:(id:string)=>void;onTopic:(branch:string,topic:string)=>void;en:boolean};

function Card({data}:NodeProps<MindNode>){
  return <div className={'mind-node mind-node-'+data.kind} data-active={data.active?'true':undefined}>
    {data.kind!=='root'&&<Handle id="in" type="target" position={data.side<0?Position.Right:Position.Left} isConnectable={false}/>}
    <button className="nodrag nopan" type="button" onClick={data.onClick} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)data.onClick();}}} aria-pressed={data.kind==='branch'?Boolean(data.active):undefined} title={data.label}><small>{data.tag}</small><bdi>{data.label}</bdi></button>
    {(data.kind==='root'||data.side<0)&&<Handle id="left" type="source" position={Position.Left} isConnectable={false}/>}
    {(data.kind==='root'||data.side>0)&&<Handle id="right" type="source" position={Position.Right} isConnectable={false}/>}
  </div>;
}
const types={mind:Card};
const size={width:CARD_WIDTH,height:CARD_HEIGHT};
function View({root,branches,selected,topic,onBranch,onTopic,en}:Props){
  const t=(fa:string,english:string)=>en?english:fa;
  const flow=useReactFlow<MindNode,Edge>();
  const screen=useRef<HTMLDivElement>(null);
  const [focus,setFocus]=useState(false),[search,setSearch]=useState(''),[map,setMap]=useState(false),[isFull,setFull]=useState(false);
  const effectiveFocus=focus&&Boolean(selected);
  const activeBranch=branches.find(b=>b.id===selected);
  const activeTopic=activeBranch?.children?.find(c=>c.kind==='topic'&&c.topic===topic);
  const matched=useMemo(()=>{
    const q=normalizeMapTerm(search);
    if(!q)return [];
    return branches.flatMap(b=>[
      ...(normalizeMapTerm(b.title).includes(q)?[{title:b.title,branch:b.id}]:[]),
      ...(b.children??[]).filter(c=>normalizeMapTerm(c.title).includes(q)).map(c=>({...c,branch:b.id})),
    ]).slice(0,8) as {title:string;branch:string;href?:string;topic?:string}[];
  },[branches,search]);
  const fit=()=>void flow.fitView({padding:0.22,duration:180,maxZoom:1.05});
  const graph=mindTree(branches,selected,effectiveFocus,!en);
  const reset=()=>{setFocus(false);onBranch('');};
  const nodes:MindNode[]=[{id:'root',type:'mind',position:{x:-CARD_WIDTH/2,y:-CARD_HEIGHT/2},style:size,data:{label:root,kind:'root',tag:t('مسیر یادگیری','Learning path'),side:0,onClick:reset}},
    ...graph.map(n=>({id:n.id,type:'mind' as const,position:n.position,style:size,data:{label:n.title,kind:n.kind,side:n.side,active:n.kind==='branch'?n.branch===selected:!!n.topic&&n.topic===topic,tag:n.kind==='branch'?t('شاخه','Branch'):n.kind==='topic'?t('مفهوم','Topic'):t('درسنامه','Lesson'),onClick:()=>{
      if(n.kind==='branch')onBranch(n.branch===selected?'':n.branch);
      else if(n.href)window.location.assign(n.href);
      else if(n.topic)onTopic(n.branch,n.topic);
    }}}))];
  const edges:Edge[]=graph.map(n=>({id:'edge:'+n.id,source:n.parent,target:n.id,sourceHandle:n.side<0?'left':'right',targetHandle:'in',type:'default',focusable:false,selectable:false,style:{stroke:'var(--mind-edge)',strokeWidth:n.branch===selected?2.4:1.5}}));
  useEffect(()=>{
    const raf=requestAnimationFrame(()=>void flow.fitView({padding:.24,duration:160,maxZoom:1.05}));
    return ()=>cancelAnimationFrame(raf);
  },[selected,effectiveFocus,flow.fitView]);
  useEffect(()=>{
    const changed=()=>setFull(document.fullscreenElement===screen.current);
    document.addEventListener('fullscreenchange',changed);
    return ()=>document.removeEventListener('fullscreenchange',changed);
  },[]);
  const fullscreen=async()=>{try{if(document.fullscreenElement===screen.current)await document.exitFullscreen();else await screen.current?.requestFullscreen();}catch{fit();}};
  return <div className="mind-canvas-card" ref={screen}>
    <div className="mind-toolbar">
      <label className="mind-search"><Search size={16} aria-hidden="true"/><input type="search" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setSearch('');}} placeholder={t('جست‌وجوی شاخه یا مبحث','Find a branch or topic')} aria-label={t('جست‌وجو در نقشه','Search the map')}/></label>
      <div className="mind-actions">
        <button type="button" onClick={()=>void flow.zoomOut()} aria-label={t('کوچک‌نمایی','Zoom out')}><Minus size={16}/></button>
        <button type="button" onClick={()=>void flow.zoomIn()} aria-label={t('بزرگ‌نمایی','Zoom in')}><Plus size={16}/></button>
        <button type="button" onClick={fit}><LocateFixed size={16}/>{t('جا دادن نقشه','Fit map')}</button>
        <button type="button" disabled={!selected} aria-pressed={effectiveFocus} onClick={()=>setFocus(!focus)}><Waypoints size={16}/>{t('تمرکز روی شاخه','Focus branch')}</button>
        <button type="button" aria-pressed={map} onClick={()=>setMap(!map)}>{t('نقشهٔ کوچک','Overview map')}</button>
        <button type="button" aria-pressed={isFull} onClick={()=>void fullscreen()}><Expand size={16}/>{t('تمام‌صفحه','Full screen')}</button>
      </div>
    </div>
    {search.trim()&&<div className="mind-results" aria-live="polite">
      {matched.length?matched.map((x,i)=>x.href?<a key={i} href={x.href} className="button white" dir="auto">{x.title}</a>:<button key={i} type="button" className="button white" dir="auto" onClick={()=>{setSearch('');if(x.topic)onTopic(x.branch,x.topic);else onBranch(x.branch);}}>{x.title}</button>):<small>{t('نتیجه‌ای پیدا نشد.','No matching nodes.')}</small>}
    </div>}
    <div className="mind-surface" dir="ltr" role="region" aria-label={t('بوم تعاملی مایندمپ','Interactive mind-map canvas')}>
      <ReactFlow<MindNode,Edge> nodes={nodes} edges={edges} nodeTypes={types} fitView fitViewOptions={{padding:.24,maxZoom:1.05}} minZoom={.12} maxZoom={2.2} nodesConnectable={false} nodesDraggable={false} nodesFocusable={false} elementsSelectable={false} zoomOnScroll={false} zoomOnDoubleClick={false} proOptions={{hideAttribution:false}}>
        <Background gap={23} size={1} color="var(--line-strong)"/>
        {map&&<MiniMap pannable zoomable ariaLabel={t('نمای کلی نقشه','Map overview')} nodeColor="var(--muted)" maskColor="var(--overlay)" style={{background:'var(--surface)'}}/>}
      </ReactFlow>
    </div>
    {activeTopic&&<div className="mind-active-topic"><strong dir="auto">{activeTopic.title}</strong><div className="mind-actions">
       {activeTopic.lesson&&<a className="button primary" href={activeTopic.lesson}>{t('مطالعهٔ درسنامه','Read lesson')}</a>}
       {activeTopic.exercise&&<a className={'button '+(activeTopic.lesson?'white':'primary')} href={activeTopic.exercise}>{t('حل یک تمرین','Solve one exercise')}</a>}
       {!activeTopic.lesson&&!activeTopic.exercise&&<small>{t('محتوای برنامه‌ریزی‌شده','Planned content')}</small>}
    </div></div>}
    <p className="mind-caption">{t('بوم را بکش یا روی یک شاخه بزن. برای خواندن محتوای همان شاخه، پایین نقشه را ببین.','Drag the canvas or select a branch. Its study content appears below the map.')}</p>
  </div>;
}
export default function MindCanvas(props:Props){return <ReactFlowProvider><View {...props}/></ReactFlowProvider>;}
