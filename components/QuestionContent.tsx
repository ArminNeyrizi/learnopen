import { useId, useState } from 'react';
import { useSite } from './shared';

type Format='written'|'single'|'true-false'|'reading';
type Spec={choices:string[];correct:number;format?:string;passage?:string};
type OptionsProps={choices:string[];rendered?:string[];language:string;selected?:number;correct?:number;onSelect?:(value:number)=>void;disabled?:boolean;title?:string};

export function QuestionPassage({html,language}:{html?:string;language:string}){
 const {t}=useSite();
 if(!html)return null;
 return <section className="question-passage" aria-label={t('متن مشترک / درک مطلب','Reading passage')}>
   <h3>{t('متن درک مطلب','Reading passage')}</h3>
   <div className="prose question-rich" lang={language} dir={language==='en'?'ltr':'rtl'} dangerouslySetInnerHTML={{__html:html}}/>
 </section>;
}

// Layout follows the interface locale; rich content follows the question language.
// Native radios retain arrow-key navigation, focus, and screen-reader semantics.
export function QuestionOptions({choices,rendered,language,selected=0,correct,onSelect,disabled=false,title}:OptionsProps){
 const {t,en,number}=useSite(),id=useId();
 const interactive=!!onSelect;
 const rows=choices.map((choice,i)=>{
   const n=i+1,picked=selected===n,right=correct===n,wrong=correct!==undefined&&picked&&!right;
   const control=id+'-option-'+n,label=control+'-label',content=control+'-content';
   const status=right?t('پاسخ صحیح','Correct answer'):wrong?t('پاسخ انتخابی نادرست','Incorrect selection'):'';
   return <div key={n} role={interactive?undefined:'listitem'} className={'question-option'+(picked?' is-selected':'')+(right?' is-correct':'')+(wrong?' is-wrong':'')} onClick={interactive?e=>{
     if(!disabled&&!(e.target as HTMLElement).closest?.('a,button,input,label,textarea,select')&&!window.getSelection()?.toString())onSelect?.(n);
   }:undefined}>
     {interactive?<input id={control} className="question-radio" type="radio" name={id} value={n} checked={picked} disabled={disabled} aria-labelledby={label+' '+content} onChange={()=>onSelect?.(n)}/>:null}
     {interactive?<label id={label} className="question-option-number" htmlFor={control}>{number(n)}</label>:<span id={label} className="question-option-number">{number(n)}</span>}
     <div id={content} className="question-option-content prose question-rich" lang={language} dir={language==='en'?'ltr':'rtl'}>
       {rendered?.[i]!==undefined?<div dangerouslySetInnerHTML={{__html:rendered[i]}}/>:<bdi>{choice}</bdi>}
       {status&&<span className="question-option-status" dir={en?'ltr':'rtl'}>{status}</span>}
     </div>
   </div>;
 });
 return interactive?<fieldset className="question-options" dir={en?'ltr':'rtl'} disabled={disabled}><legend>{title||t('یک گزینه را انتخاب کنید','Select one answer')}</legend>{rows}</fieldset>:<div role="list" aria-label={title||t('گزینه‌ها','Options')} className="question-options question-options-static" dir={en?'ltr':'rtl'}>{rows}</div>;
}

export function QuestionSpecEditor({initial,language}:{initial:Spec|null;language:string}){
 const {t,number}=useSite();
 const [format,setFormat]=useState<Format>(initial?.format==='reading'?'reading':initial?.format==='true-false'?'true-false':initial?'single':'written');
 const [count,setCount]=useState(initial?.choices.length||4);
 const [choices,setChoices]=useState<string[]>(()=>Array.from({length:4},(_,i)=>initial?.choices[i]||''));
 const [correct,setCorrect]=useState(initial?.correct||1);
 const [passage,setPassage]=useState(initial?.passage||'');
 const n=format==='true-false'?2:count;
 const displayed=format==='true-false'?(language==='en'?['True','False']:['درست','نادرست']):choices.slice(0,n);
 const spec=format==='written'?'':JSON.stringify({format,choices:displayed,correct:Math.min(correct,n),...(format==='reading'?{passage}:{})});
 return <section className="question-authoring">
   <h3>{t('قالب و گزینه‌های سؤال','Question format and options')}</h3>
   <label>{t('نوع سؤال','Question type')}<select value={format} onChange={e=>setFormat(e.target.value as Format)}>
     <option value="written">{t('تشریحی / پاسخ آزاد','Written / open response')}</option>
     <option value="single">{t('تک‌پاسخی (۲ تا ۴ گزینه)','Single choice (2–4 options)')}</option>
     <option value="true-false">{t('درست / نادرست','True / false')}</option>
     <option value="reading">{t('درک مطلب / Reading','Reading comprehension')}</option>
   </select></label>
   <input type="hidden" name="questionSpec" value={spec}/>
   {format==='reading'&&<label>{t('متن درک مطلب (جدا از صورت سؤال)','Reading passage (separate from prompt)')}<textarea required rows={7} maxLength={12000} dir="auto" value={passage} onChange={e=>setPassage(e.target.value)}/></label>}
   {(format==='single'||format==='reading')&&<label>{t('تعداد گزینه‌ها','Number of options')}<select value={count} onChange={e=>{const next=Number(e.target.value);setCount(next);setCorrect(v=>Math.min(v,next));}}>{[2,3,4].map(v=><option key={v} value={v}>{number(v)}</option>)}</select></label>}
   {format!=='written'&&<>
     <p className="career-note">{t('هر گزینه مستقل است: متن چندخطی، Markdown، فرمول، تصویر پیوست و بلوک کد یا مدار را می‌پذیرد.','Each option supports multiline Markdown, formulas, the attached image, code blocks and circuit diagrams.')}</p>
     {displayed.map((choice,i)=><div className="question-authoring-option" key={i}>
       <label>{t('گزینه','Option')} {number(i+1)}{format==='true-false'?<span dir="auto">{choice}</span>:<textarea required rows={3} maxLength={1600} dir="auto" value={choice} onChange={e=>setChoices(old=>old.map((v,j)=>j===i?e.target.value:v))}/>}</label>
       <label className="question-authoring-correct"><input type="radio" name="question-correct-ui" checked={Math.min(correct,n)===i+1} onChange={()=>setCorrect(i+1)}/>{t('پاسخ صحیح','Correct answer')}</label>
     </div>)}
   </>}
 </section>;
}
