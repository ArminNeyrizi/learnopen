import {useState} from 'react';
import {useSite} from './shared';
import s from './CircuitEquivalentsLab.module.css';

type Pair = [string,string];
type Question = {prompt:Pair; data?:string; choices:Pair[]; correct:number; explanation:Pair; equation?:string};
const both=(text:string):Pair=>[text,text];
const questions:Question[]=[
 {prompt:['در مدار تقسیم ولتاژ زیر، پس از جدا کردن بار، ولتاژ تونن چقدر است؟','For the divider below, what is the Thévenin voltage after removing the load?'],data:'Vs = 12 V, R1 = 4 Ω, R2 = 8 Ω',choices:['4 V','8 V','12 V','0 V'].map(both),correct:1,explanation:['در مدار باز از بار جریانی نمی‌گذرد، اما از دو مقاومت داخلی جریان عبور می‌کند. ولتاژ خروجی برابر افت ولتاژ مقاومت دوم است.','No current enters the open port, but current flows through both internal resistors. The port voltage equals the drop across the second resistor.'],equation:'VTh = 12 × 8 / (4 + 8) = 8 V'},
 {prompt:['مقاومت معادل تونن و نورتن همان مدار چقدر است؟','What is the common Thévenin and Norton resistance of the same circuit?'],data:'R1 = 4 Ω, R2 = 8 Ω',choices:['12 Ω','4 Ω','8/3 Ω','2 Ω'].map(both),correct:2,explanation:['منبع ولتاژ مستقل را اتصال کوتاه و بار را جدا می‌کنیم. اکنون هر دو مقاومت بین دو گره خروجی قرار دارند؛ پس موازی‌اند.','Short the independent voltage source and remove the load. Both resistors are now connected across the same two nodes, so they are in parallel.'],equation:'RTh = RN = 4 × 8 / (4 + 8) = 8/3 Ω'},
 {prompt:['اگر خروجی مدار اول را اتصال کوتاه کنیم، جریان نورتن چقدر می‌شود؟','If the output of the first circuit is shorted, what is its Norton current?'],data:'Vs = 12 V, R1 = 4 Ω, R2 = 8 Ω',choices:['1 A','1.5 A','0 A','3 A'].map(both),correct:3,explanation:['اتصال کوتاه مقاومت دوم را بای‌پس می‌کند؛ منبع فعال است و جریان خروجی فقط به مقاومت اول بستگی دارد.','The short bypasses the second resistor. The source stays active and the output current depends only on the first resistor.'],equation:'IN = Isc = 12 / 4 = 3 A'},
 {prompt:['اگر بار ۶ اهمی را به معادل تونن مدار اول وصل کنیم، جریان بار چقدر است؟','What is the load current when a 6 Ω load is connected to the first circuit’s equivalent?'],data:'VTh = 8 V, RTh = 8/3 Ω, RL = 6 Ω',choices:['12/13 A','4/3 A','3 A','8/3 A'].map(both),correct:0,explanation:['مقاومت تونن با بار سری است؛ جریان از مجموع این دو مقاومت به دست می‌آید.','The Thévenin resistance is in series with the load; use the total series resistance.'],equation:'IL = 8 / (8/3 + 6) = 12/13 A'},
 {prompt:['معادل نورتن یک منبع ولتاژ ۱۵ ولتی در سری با مقاومت ۵ اهمی چیست؟','What is the Norton equivalent of a 15 V source in series with 5 Ω?'],data:'VTh = 15 V, RTh = 5 Ω',choices:[['۳ آمپر و ۵ اهم سری','3 A and 5 Ω in series'],['۳ آمپر و ۵ اهم موازی','3 A and 5 Ω in parallel'],['۱۵ آمپر و ۵ اهم موازی','15 A and 5 Ω in parallel'],['۷۵ آمپر و ۵ اهم سری','75 A and 5 Ω in series']],correct:1,explanation:['در تبدیل منبع، مقدار مقاومت ثابت می‌ماند ولی اتصال آن از سری به موازی تغییر می‌کند.','Source conversion preserves the resistance value but changes its connection from series to parallel.'],equation:'IN = VTh / RTh = 15 / 5 = 3 A'},
 {prompt:['در محاسبه مقاومت توننِ مداری که منبع وابسته دارد، چه باید کرد؟','How should dependent sources be handled when calculating Thévenin resistance?'],choices:[['همه منابع را خاموش می‌کنیم.','Turn off every source.'],['منبع وابسته را با مقاومت جایگزین می‌کنیم.','Replace the dependent source with a resistor.'],['منابع مستقل را صفر و منابع وابسته را فعال نگه می‌داریم.','Deactivate independent sources and retain dependent sources.'],['همیشه ولتاژ تونن صفر است.','Thévenin voltage is always zero.']],correct:2,explanation:['منبع وابسته بخشی از رفتار مدار است. با اعمال منبع آزمایشی به پورت و محاسبه نسبت ولتاژ به جریان ورودی، مقاومت معادل را می‌یابیم.','A dependent source is part of the circuit behavior. Apply a test source to the port and divide the test voltage by the current entering the network.'],equation:'RTh = Vtest / Itest'},
 {prompt:['در مثال پیشرفته، مقاومت ۲ اهمی با خروجی سری است. معادل تونن از دید a و b چیست؟','In the advanced example, a 2 Ω resistor is in series with the port. What is the Thévenin equivalent?'],data:'Vs = 24 V, R1 = 6 Ω, R2 = 12 Ω, R3 = 2 Ω',choices:['VTh = 16 V, RTh = 4 Ω','VTh = 24 V, RTh = 6 Ω','VTh = 12 V, RTh = 20 Ω','VTh = 16 V, RTh = 6 Ω'].map(both),correct:3,explanation:['در حالت مدار باز، جریان مقاومت سوم صفر است. با خاموش کردن منبع، دو مقاومت اول موازی و مقاومت سوم با حاصل آن‌ها سری است.','With an open port, no current flows through the third resistor. With the source off, the first two resistors are in parallel, in series with the third.'],equation:'VTh = 24 × 12 / 18 = 16 V; RTh = 2 + 6 × 12 / 18 = 6 Ω'},
];
export function EquivalentLessonIntro(){
 const {t}=useSite();
 return <div className={s.lesson}>
   <h4>{t('درسنامه: چرا تونن و نورتن معادل‌اند؟','Lesson: why Thévenin and Norton are equivalent')}</h4>
   <p>{t('از دید دو ترمینال، رفتار یک شبکه خطی را می‌توان با رابطه ولتاژ و جریان توصیف کرد. جریان خروجی را از a به b و ولتاژ را از a نسبت به b در نظر می‌گیریم. در تونن یک منبع ولتاژ با مقاومت سری و در نورتن یک منبع جریان با مقاومت موازی داریم.','A linear network can be described at its two terminals by a voltage-current relation. Define outgoing current from a to b and voltage at a relative to b. Thévenin uses a voltage source in series with a resistance; Norton uses a current source in parallel.')}</p>
   <div className={s.formula} dir="ltr">Vab = VTh − RTh × IL = RN × (IN − IL)</div>
   <p>{t('دو مدار معادل‌اند اگر برای هر بار مجاز همین رابطه را داشته باشند. این برابری به معنای برابری جریان شاخه‌های داخلی یا توان داخلی نیست.','They are equivalent when they have this same relation for every admissible load. Internal branch currents and internal power need not match.')}</p>
   <p>{t('ترتیب حل: بار را جدا کن، ولتاژ مدار باز را با منابع فعال به دست بیاور، مقاومت دیده‌شده از خروجی را حساب کن و جریان اتصال کوتاه را پیدا کن. برای محاسبه مقاومت در مدارهای دارای منبع وابسته، آن منابع را فعال نگه دار و از منبع آزمایشی استفاده کن.','Solution order: remove the load, find open-circuit voltage with sources active, find the resistance seen at the port, then find short-circuit current. For dependent sources, retain those sources and use a test source when finding resistance.')}</p>
   <div className={s.formula} dir="ltr">VTh = Voc; IN = Isc; RN = RTh; IN = VTh / RTh (RTh ≠ 0)</div>
 </div>;
}
export function EquivalentPractice(){
 const {t,number}=useSite();
 const [answers,setAnswers]=useState<Record<number,number>>({});
 const [revealed,setRevealed]=useState<Record<number,boolean>>({});
 const correct=questions.filter((q,i)=>answers[i]===q.correct).length;
 return <div className={s.lesson}>
   <h4>{t('مثال پیشرفته: مقاومت سری در مسیر خروجی','Advanced example: series resistance at the port')}</h4>
   <svg className={s.diagram} viewBox="0 0 470 230" role="img" aria-label={t('مدار ۲۴ ولتی با مقاومت سری ۶، موازی ۱۲ و خروجی سری ۲ اهم','24 V divider with 6, 12 and 2 ohm resistors')} direction="ltr">
     <g stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M45 85 V45 H87 l8 -8 10 16 10 -16 10 16 10 -16 10 16 8 -8 H244 H289 l8 -8 10 16 10 -16 10 16 10 -16 10 16 8 -8 H430 M45 133 V190 H430 M244 45 V85 l-8 8 16 10 -16 10 16 10 -16 10 8 8 V190"/><circle cx="45" cy="109" r="24"/><path d="M38 100 H52 M45 93 V107 M38 120 H52"/><circle cx="244" cy="45" r="3" fill="currentColor"/><circle cx="244" cy="190" r="3" fill="currentColor"/><circle cx="430" cy="45" r="4" fill="var(--surface)"/><circle cx="430" cy="190" r="4" fill="var(--surface)"/></g>
     <g className={s.labels}><text x="76" y="114">24 V</text><text x="121" y="24" textAnchor="middle">6 Ω</text><text x="262" y="116">12 Ω</text><text x="322" y="24" textAnchor="middle">2 Ω</text><text x="442" y="49">a</text><text x="442" y="194">b</text></g>
   </svg>
   <p>{t('در مدار باز جریان مقاومت ۲ اهمی صفر است، ولی جریان حلقه داخلی صفر نیست. پس ولتاژ خروجی از تقسیم ولتاژ به دست می‌آید.','When the port is open, current through the 2 Ω resistor is zero but current in the internal loop is not. Use voltage division to find the open-circuit voltage.')}</p>
   <div className={s.formula} dir="ltr">VTh = 24 × 12 / (6 + 12) = 16 V</div>
   <p>{t('برای مقاومت تونن، منبع ولتاژ را اتصال کوتاه می‌کنیم. مقاومت ۲ اهمی با ترکیب موازی ۶ و ۱۲ اهم سری است.','Short the source to find the equivalent resistance. The 2 Ω resistor is in series with the parallel combination of 6 Ω and 12 Ω.')}</p>
   <div className={s.formula} dir="ltr">RTh = 2 + (6 × 12)/(6 + 12) = 6 Ω; IN = 16 / 6 = 8/3 A</div>
   <div className={s.header}><h4>{t('تمرین‌های جدید · ۷ سؤال تألیفی','New practice · 7 original questions')}</h4><button type="button" className={s.reset} onClick={()=>{setAnswers({});setRevealed({});}}>{t('شروع مجدد تمرین','Restart practice')}</button></div>
   <p aria-live="polite">{t('پاسخ صحیح فعلی:','Current correct answers:')} {number(correct)} {t('از','of')} {number(questions.length)}</p>
   {questions.map((q,i)=><div key={i} className={s.question}>
     <h5>{number(i+1)}. {t(...q.prompt)}</h5>
     {q.data&&<div className={s.formula} dir="ltr">{q.data}</div>}
     <div className={s.options} role="group" aria-label={t(...q.prompt)}>
       {q.choices.map((choice,j)=><button key={j} type="button" aria-pressed={answers[i]===j} onClick={()=>{setAnswers(a=>({...a,[i]:j}));setRevealed(a=>({...a,[i]:true}));}}><span dir="auto">{t(...choice)}</span></button>)}
     </div>
     {answers[i]!==undefined&&<strong className={answers[i]===q.correct?s.correct:s.incorrect} role="status">{answers[i]===q.correct?t('درست است.','Correct.'):t('پاسخ درست نیست؛ روش حل را بررسی کن.','Not correct; review the method.')}</strong>}
     <button type="button" className={s.reset} onClick={()=>setRevealed(a=>({...a,[i]:!a[i]}))} aria-expanded={!!revealed[i]}>{revealed[i]?t('پنهان کردن پاسخ','Hide answer'):t('مشاهده پاسخ تشریحی','Show worked answer')}</button>
     {revealed[i]&&<div className={s.answer}><strong>{t('پاسخ درست:','Correct answer:')} <bdi dir="auto">{t(...q.choices[q.correct])}</bdi></strong><p>{t(...q.explanation)}</p>{q.equation&&<div className={s.formula} dir="ltr">{q.equation}</div>}</div>}
   </div>)}
   <small>{t('تمرین‌ها تألیفی هستند؛ این بخش خودارزیابی درس است و نتیجه آن در بانک سؤال یا آزمون‌های رسمی ذخیره نمی‌شود.','Original self-study exercises; scores are not saved to the question bank or formal tests.')}</small>
 </div>;
}
