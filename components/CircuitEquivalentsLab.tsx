import { useState } from 'react';
import { circuitEquivalents, equivalentDefaults } from '../lib/circuit-equivalents.mjs';
import { useSite } from './shared';
import s from './CircuitEquivalentsLab.module.css';
import {EquivalentLessonIntro,EquivalentPractice} from './CircuitEquivalentsLesson';

type Mode = 'original' | 'thevenin' | 'norton' | 'resistance';
type Port = 'open' | 'loaded' | 'short';
const fmt = (n:number) => new Intl.NumberFormat('en-US',{maximumFractionDigits:3,useGrouping:false}).format(Math.abs(n)<1e-10?0:n);
const horizontal = 'M50 55 H100 L107 47 L117 63 L127 47 L137 63 L147 47 L157 63 L164 55 H330';
function VerticalResistor({x,label}:{x:number;label:string}) {
  return <><path d={'M'+x+' 55 V108 l-8 7 16 10 -16 10 16 10 -16 10 8 7 V210'}/><text x={x===420?x-16:x+17} y="137" textAnchor={x===420?'end':'start'}>{label}</text></>;
}
function CircuitDiagram({mode,port,voltage,r1,r2,load,vth,rth,isc,label}:{mode:Mode;port:Port;voltage:number;r1:number;r2:number;load:number;vth:number;rth:number;isc:number;label:string}) {
  const killed=mode==='resistance', norton=mode==='norton', original=mode==='original'||killed;
  return <svg className={s.diagram} viewBox="0 0 470 250" role="img" aria-label={label} direction="ltr">
    <g stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={norton?'M50 55 H330':horizontal}/>
      <path d="M50 210 H330"/>
      {killed?<path d="M50 55 V210"/>:<><path d="M50 55 V109 M50 157 V210"/><circle cx="50" cy="133" r="24"/>{norton?<path d="M50 146 V120 M43 127 L50 120 L57 127"/>:<path d="M43 122 H57 M50 115 V129 M43 143 H57"/>}</>}
      {(original||norton)&&<><VerticalResistor x={220} label={original?'R2 = '+fmt(r2)+' Ω':'RN = '+fmt(rth)+' Ω'}/><circle cx="220" cy="55" r="3" fill="currentColor"/><circle cx="220" cy="210" r="3" fill="currentColor"/></>}
      {!killed&&port!=='open'&&<g className={s.load}><path d="M330 55 H420 M330 210 H420"/>{port==='short'?<path d="M420 55 V210"/>:<VerticalResistor x={420} label={'RL = '+fmt(load)+' Ω'}/>}<path d="M443 76 V104 M437 98 L443 104 L449 98"/><text x="445" y="69" textAnchor="middle">IL</text></g>}
      <circle cx="330" cy="55" r="4" fill="var(--surface)"/><circle cx="330" cy="210" r="4" fill="var(--surface)"/>
    </g>
    <g className={s.labels}>
      {!norton&&<text x="132" y="36" textAnchor="middle">{original?'R1 = '+fmt(r1)+' Ω':'RTh = '+fmt(rth)+' Ω'}</text>}
      <text x="80" y="137">{killed?'0 V':norton?'IN = '+fmt(isc)+' A':original?'Vs = '+fmt(voltage)+' V':'VTh = '+fmt(vth)+' V'}</text>
      <text x="330" y="39" textAnchor="middle">a</text><text x="330" y="231" textAnchor="middle">b</text>
    </g>
  </svg>;
}

export function CircuitEquivalentsLab() {
  const {t,en}=useSite();
  const [voltage,setVoltage]=useState<number>(equivalentDefaults.voltage);
  const [r1,setR1]=useState<number>(equivalentDefaults.r1);
  const [r2,setR2]=useState<number>(equivalentDefaults.r2);
  const [load,setLoad]=useState<number>(equivalentDefaults.load);
  const [port,setPort]=useState<Port>('loaded');
  const [mode,setMode]=useState<Mode>('original');
  const x=circuitEquivalents({voltage,r1,r2,load,port});
  const selectedVoltage=mode==='original'?x.originalVoltage:mode==='thevenin'?x.theveninVoltage:x.nortonVoltage;
  const selectedCurrent=mode==='original'?x.originalCurrent:mode==='thevenin'?x.theveninCurrent:x.nortonCurrent;
  const modes:[Mode,string][]=[['original',t('مدار اصلی','Original')],['thevenin',t('تونن','Thévenin')],['norton',t('نورتن','Norton')],['resistance',t('محاسبهٔ مقاومت معادل','Equivalent resistance')]];
  const ports:[Port,string][]=[['open',t('مدار باز','Open')],['loaded',t('بار مقاومتی','Resistive load')],['short',t('اتصال کوتاه','Short')]];
  const controls=[{label:t('ولتاژ منبع','Source voltage'),symbol:'Vs',value:voltage,min:0,max:30,unit:'V',set:setVoltage},{label:t('مقاومت سری','Series resistor'),symbol:'R1',value:r1,min:1,max:30,unit:'Ω',set:setR1},{label:t('مقاومت موازی خروجی','Shunt resistor'),symbol:'R2',value:r2,min:1,max:30,unit:'Ω',set:setR2},{label:t('مقاومت بار','Load resistance'),symbol:'RL',value:load,min:1,max:30,unit:'Ω',set:setLoad}];
  const reset=()=>{setVoltage(12);setR1(4);setR2(8);setLoad(6);setPort('loaded');setMode('original');};
  return <section className={s.lab} lang={en?'en':'fa'} dir={en?'ltr':'rtl'} aria-label={t('آزمایشگاه تعاملی تونن و نورتن','Interactive Thévenin and Norton lab')}>
    <div className={s.header}><div><small>{t('آزمایشگاه تعاملی · مدارهای مقاومتی DC','Interactive lab · DC resistive circuits')}</small><h3>{t('تونن و نورتن؛ یک مدار، سه نمایش','Thévenin and Norton: one circuit, three representations')}</h3></div><button className={s.reset} type="button" onClick={reset}>{t('بازنشانی','Reset')}</button></div>
    <p>{t('مقادیر را تغییر بده، مدار باز و اتصال کوتاه را آزمایش کن و ببین چرا سه مدار از دید بار رفتار یکسانی دارند.','Change parameters, test open and short circuits, and see why all three representations behave identically at the load.')}</p>
    <EquivalentLessonIntro/>
    <div className={s.switches} role="group" aria-label={t('نمایش مدار','Circuit representation')}>{modes.map(([value,label])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setMode(value)}>{label}</button>)}</div>
    <div className={s.layout}>
      <div className={s.figure}>
        <CircuitDiagram mode={mode} port={port} voltage={voltage} r1={r1} r2={r2} load={load} vth={x.vth} rth={x.rth} isc={x.isc} label={modes.find(m=>m[0]===mode)![1]}/>
        {mode==='resistance'?<p>{t('منبع ولتاژ مستقل با اتصال کوتاه جایگزین شده و بار جداست. از دید a و b، مقاومت‌ها موازی‌اند.','The independent voltage source is shorted and the load removed. From a and b the two resistors are in parallel.')}</p>:<><div className={s.switches} role="group" aria-label={t('وضعیت خروجی','Port condition')}>{ports.map(([value,label])=><button key={value} type="button" aria-pressed={port===value} onClick={()=>setPort(value)}>{label}</button>)}</div><div className={s.readouts}><div><small>{t('ولتاژ خروجی','Port voltage')}</small><bdi dir="ltr">{fmt(selectedVoltage)} V</bdi></div><div><small>{t('جریان بار','Load current')}</small><bdi dir="ltr">{fmt(selectedCurrent)} A</bdi></div><div><small>{t('توان بار','Load power')}</small><bdi dir="ltr">{fmt(x.power)} W</bdi></div></div></>}
      </div>
      <div className={s.controls}>{controls.map(c=><label key={c.symbol}><span>{c.label}<bdi dir="ltr">{c.symbol} = {fmt(c.value)} {c.unit}</bdi></span><input dir="ltr" type="range" min={c.min} max={c.max} step="1" value={c.value} onChange={e=>c.set(Number(e.target.value))}/></label>)}</div>
    </div>
    <div className={s.readouts}><div><small>{t('ولتاژ تونن (مدار باز)','Thévenin open-circuit voltage')}</small><bdi dir="ltr">{fmt(x.vth)} V</bdi></div><div><small>{t('مقاومت مشترک تونن و نورتن','Common Thévenin/Norton resistance')}</small><bdi dir="ltr">{fmt(x.rth)} Ω</bdi></div><div><small>{t('جریان نورتن (اتصال کوتاه)','Norton short-circuit current')}</small><bdi dir="ltr">{fmt(x.isc)} A</bdi></div></div>
    <div className={s.steps}><h4>{t('تحلیل مرحله‌به‌مرحله','Step-by-step analysis')}</h4>
      <ol>
        <li><button type="button" onClick={()=>{setMode('original');setPort('open')}}>{t('۱. خروجی را باز کن','1. Open the port')}</button><p>{t('با تقسیم ولتاژ، ولتاژ تونن را پیدا می‌کنیم.','Use voltage division to find the open-circuit voltage.')}</p><div className={s.formula} dir="ltr">VTh = Vs × R2 / (R1 + R2) = {fmt(x.vth)} V</div></li>
        <li><button type="button" onClick={()=>setMode('resistance')}>{t('۲. منبع مستقل را صفر کن','2. Turn off the independent source')}</button><p>{t('بار را جدا کن؛ دو مقاومت از دید خروجی موازی هستند.','Remove the load; the two resistors are in parallel.')}</p><div className={s.formula} dir="ltr">RTh = RN = (R1 × R2) / (R1 + R2) = {fmt(x.rth)} Ω</div></li>
        <li><button type="button" onClick={()=>{setMode('original');setPort('short')}}>{t('۳. خروجی را اتصال کوتاه کن','3. Short the port')}</button><p>{t('ولتاژ دو سر مقاومت موازی صفر است؛ جریان اتصال کوتاه همان جریان نورتن است. منبع فعال است.','The shunt resistor has zero voltage; the short-circuit current is the Norton current. The source is active.')}</p><div className={s.formula} dir="ltr">IN = Isc = Vs / R1 = {fmt(x.isc)} A</div></li>
        <li><button type="button" onClick={()=>{setMode('norton');setPort('loaded')}}>{t('۴. بار را وصل و معادل‌ها را مقایسه کن','4. Reconnect the load and compare')}</button><p>{t('در تونن منبع ولتاژ سری است؛ در نورتن منبع جریان موازی است.','Thévenin uses a series voltage source; Norton uses a parallel current source.')}</p><div className={s.formula} dir="ltr">VTh = IN × RN = {fmt(x.isc*x.rth)} V</div></li>
      </ol>
    </div>
    <div className={s.comparison}><h4>{t('آزمایش برابری خروجی‌ها','Verify port equivalence')}</h4><p>{mode==='resistance'?t('جدول، رفتار مدار فعال را برای وضعیت انتخاب‌شدهٔ بار نشان می‌دهد.','The table shows the energized circuits for the selected port condition.'):t('وضعیت خروجی را تغییر بده؛ سه نتیجه همیشه برابرند.','Change the port condition; all three results remain equal.')}</p><table><thead><tr><th scope="col">{t('مدار','Circuit')}</th><th scope="col"><bdi dir="ltr">Vab (V)</bdi></th><th scope="col"><bdi dir="ltr">IL (A)</bdi></th></tr></thead><tbody>{[[t('اصلی','Original'),x.originalVoltage,x.originalCurrent],[t('تونن','Thévenin'),x.theveninVoltage,x.theveninCurrent],[t('نورتن','Norton'),x.nortonVoltage,x.nortonCurrent]].map(([name,v,i])=><tr key={name}><th scope="row">{name}</th><td><bdi dir="ltr">{fmt(Number(v))}</bdi></td><td><bdi dir="ltr">{fmt(Number(i))}</bdi></td></tr>)}</tbody></table></div>
    <EquivalentPractice/>
    <small>{t('دامنهٔ این آزمایش: مدار خطی DC با یک منبع ولتاژ مستقل و مقاومت‌های مثبت. برای منابع وابسته از روش منبع آزمایشی استفاده می‌شود.','Scope: linear DC divider with one independent voltage source and positive resistances. Dependent-source networks require a test-source method.')}</small>
  </section>;
}
