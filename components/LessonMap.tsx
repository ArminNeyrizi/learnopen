import { useEffect, useState, type ReactNode } from 'react';
import { useSite, type Page } from './shared';
import dynamic from 'next/dynamic';
import type {MapBranch} from './MindCanvas';
const MindCanvas=dynamic(()=>import('./MindCanvas'),{ssr:false});

export function BranchMap({title,root,branches,initial,initialTopic,list=false}:{title:string;root?:string;branches:(MapBranch&{body:ReactNode|((topic:string,list:boolean)=>ReactNode)})[];initial?:string;initialTopic?:string;list?:boolean}) {
  const {t,en}=useSite();
  const [branch,setBranch]=useState(branches.some(b=>b.id===initial)?initial||'':'');
  const [topic,setTopic]=useState(initialTopic||'');
  const [mode,setMode]=useState(list?'list':'map');
  const [desktop,setDesktop]=useState(false);
  const [tree,setTree]=useState(false);
  useEffect(()=>{
    const mq=matchMedia('(min-width: 900px)');
    const sync=()=>setDesktop(mq.matches);
    sync();mq.addEventListener('change',sync);
    return ()=>mq.removeEventListener('change',sync);
  },[]);
  const canvas=desktop&&!tree;
  const select=(value:string)=>{setBranch(value);setTopic('');};
  return <section className="panel learning-map" aria-label={t('نقشهٔ یادگیری','Learning map')}>
    <div className="learning-map-top"><h2>{title}</h2><div className="mind-actions">
      {desktop&&mode==='map'&&<button className="button white" type="button" onClick={()=>setTree(!tree)}>{canvas?t('نمای درختی','Tree view'):t('بوم تعاملی','Interactive canvas')}</button>}
      <button className="button white" type="button" onClick={()=>setMode(mode==='map'?'list':'map')} aria-pressed={mode==='list'}>{mode==='map'?t('نمای فهرست','List view'):t('نمای مایندمپ','Mind map view')}</button>
    </div></div>
    {mode==='map'?<>
      {canvas?<MindCanvas root={root||title} branches={branches} selected={branch} topic={topic} onBranch={select} onTopic={(id,value)=>{setBranch(id);setTopic(value);}} en={en}/>:<div className="learning-map-branches">{branches.map(b=><button type="button" className={'learning-map-branch'+(branch===b.id?' selected':'')} key={b.id} aria-expanded={branch===b.id} aria-controls={'map-branch-'+b.id} onClick={()=>select(branch===b.id?'':b.id)}><bdi>{b.title}</bdi><span aria-hidden="true">{branch===b.id?'−':'+'}</span></button>)}</div>}
      {!branch&&!canvas&&<p className="social-muted">{t('یک شاخه را باز کن تا فقط درس‌ها و تمرین‌های همان بخش را ببینی.','Open one branch to see just its lessons and exercises.')}</p>}
      {branches.map(b=><div key={b.id} id={'map-branch-'+b.id} hidden={branch!==b.id}>{branch===b.id&&(typeof b.body==='function'?b.body(topic,false):b.body)}</div>)}
    </>:branches.map(b=><section key={b.id} className="learning-map-list"><h3 dir="auto">{b.title}</h3>{typeof b.body==='function'?b.body('',true):b.body}</section>)}
  </section>;
}

export function LessonMap({map,title,topic}:{map:NonNullable<Page['lessonMap']>;title:string;topic:string}) {
  const {t,href}=useSite();
  const course='course/circuits-1';
  return <nav className="panel lesson-mini-map" aria-label={t('جایگاه درس در مسیر','Lesson position in the path')}>
    <div className="lesson-mini-context"><a href={href(course,{chapter:map.chapter.id,topic})+'#course-map'}>{t('نقشهٔ مدار ۱','Circuits I map')}</a><span aria-hidden="true"> / </span><bdi>{t(map.chapter.title,map.chapter.en)}</bdi></div>
    <div className="lesson-mini-nodes">
      {map.previous&&<a href={href('entry/'+map.previous.id)}><small>{t('مرور درس قبلی','Review previous lesson')}</small><bdi>{map.previous.title}</bdi></a>}
      <div className="lesson-mini-current" aria-current="step"><small>{t('اینجایی','You are here')}</small><bdi>{title}</bdi></div>
      {map.next&&<a href={href('entry/'+map.next.id)}><small>{t('درس بعد در مسیر پیشنهادی','Next in the suggested path')}</small><bdi>{map.next.title}</bdi></a>}
    </div>
    <div className="lesson-mini-actions">
      <a className="button primary" href="#lesson-content">{t('شروع مطالعه','Start reading')}</a>
      {map.exercise&&<a className="button white" href={href('entry/'+map.exercise.id,{practice:'study',field:map.exercise.field,course:map.exercise.course,topic:map.exercise.topic})}>{t('یک تمرین از همین مبحث','One exercise on this topic')}</a>}
    </div>
  </nav>;
}
