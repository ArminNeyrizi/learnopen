import { useState } from 'react';
import { circuitEquivalents } from '../lib/circuit-equivalents.mjs';
import s from './CircuitEquivalentsLab.module.css';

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

export type CircuitLabState = {voltage:number;r1:number;r2:number;load:number};
export function CircuitEquivalentsLab({initial,language,copy}:{copy:[string,string][];initial:CircuitLabState;language:'fa'|'en'}) {
  const en=language==='en';
  const t=(fa:string,english:string)=>en?english:fa;
  const [voltage,setVoltage]=useState<number>(initial.voltage);
  const [r1,setR1]=useState<number>(initial.r1);
  const [r2,setR2]=useState<number>(initial.r2);
  const [load,setLoad]=useState<number>(initial.load);
  const [port,setPort]=useState<Port>('loaded');
  const [mode,setMode]=useState<Mode>('original');
  const x=circuitEquivalents({voltage,r1,r2,load,port});
  const selectedVoltage=mode==='original'?x.originalVoltage:mode==='thevenin'?x.theveninVoltage:x.nortonVoltage;
  const selectedCurrent=mode==='original'?x.originalCurrent:mode==='thevenin'?x.theveninCurrent:x.nortonCurrent;
  const modes:[Mode,string][]=[['original',t(...copy[0])],['thevenin',t(...copy[1])],['norton',t(...copy[2])],['resistance',t(...copy[3])]];
  const ports:[Port,string][]=[['open',t(...copy[4])],['loaded',t(...copy[5])],['short',t(...copy[6])]];
  const controls=[{label:t(...copy[7]),symbol:'Vs',value:voltage,min:0,max:30,unit:'V',set:setVoltage},{label:t(...copy[8]),symbol:'R1',value:r1,min:1,max:30,unit:'Ω',set:setR1},{label:t(...copy[9]),symbol:'R2',value:r2,min:1,max:30,unit:'Ω',set:setR2},{label:t(...copy[10]),symbol:'RL',value:load,min:1,max:30,unit:'Ω',set:setLoad}];
  const reset=()=>{setVoltage(initial.voltage);setR1(initial.r1);setR2(initial.r2);setLoad(initial.load);setPort('loaded');setMode('original');};
  return <section data-interactive="circuit-equivalents" className={s.lab} lang={en?'en':'fa'} dir={en?'ltr':'rtl'} aria-label={t(...copy[11])}>
    <div className={s.header}><div><small>{t(...copy[12])}</small><h3>{t(...copy[13])}</h3></div><button className={s.reset} type="button" onClick={reset}>{t(...copy[14])}</button></div>
    <div className={s.switches} role="group" aria-label={t(...copy[15])}>{modes.map(([value,label])=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setMode(value)}>{label}</button>)}</div>
    <div className={s.layout}>
      <div className={s.figure}>
        <CircuitDiagram mode={mode} port={port} voltage={voltage} r1={r1} r2={r2} load={load} vth={x.vth} rth={x.rth} isc={x.isc} label={modes.find(m=>m[0]===mode)![1]}/>
        {mode==='resistance'?<div className={s.formula} dir="ltr">RTh = RN = {fmt(x.rth)} Ω</div>:<><div className={s.switches} role="group" aria-label={t(...copy[16])}>{ports.map(([value,label])=><button key={value} type="button" aria-pressed={port===value} onClick={()=>setPort(value)}>{label}</button>)}</div><div className={s.readouts}><div><small>{t(...copy[17])}</small><bdi dir="ltr">{fmt(selectedVoltage)} V</bdi></div><div><small>{t(...copy[18])}</small><bdi dir="ltr">{fmt(selectedCurrent)} A</bdi></div><div><small>{t(...copy[19])}</small><bdi dir="ltr">{fmt(x.power)} W</bdi></div></div></>}
      </div>
      <div className={s.controls}>{controls.map(c=><label key={c.symbol}><span>{c.label}<bdi dir="ltr">{c.symbol} = {fmt(c.value)} {c.unit}</bdi></span><input dir="ltr" type="range" min={c.min} max={c.max} step="1" value={c.value} onChange={e=>c.set(Number(e.target.value))}/></label>)}</div>
    </div>
    <div className={s.readouts}><div><small>{t(...copy[20])}</small><bdi dir="ltr">{fmt(x.vth)} V</bdi></div><div><small>{t(...copy[21])}</small><bdi dir="ltr">{fmt(x.rth)} Ω</bdi></div><div><small>{t(...copy[22])}</small><bdi dir="ltr">{fmt(x.isc)} A</bdi></div></div>
    <div className={s.steps}><h4>{t(...copy[23])}</h4>
      <ol>
        <li><button type="button" onClick={()=>{setMode('original');setPort('open')}}>{t(...copy[24])}</button><div className={s.formula} dir="ltr">VTh = Vs × R2 / (R1 + R2) = {fmt(x.vth)} V</div></li>
        <li><button type="button" onClick={()=>setMode('resistance')}>{t(...copy[25])}</button><div className={s.formula} dir="ltr">RTh = RN = (R1 × R2) / (R1 + R2) = {fmt(x.rth)} Ω</div></li>
        <li><button type="button" onClick={()=>{setMode('original');setPort('short')}}>{t(...copy[26])}</button><div className={s.formula} dir="ltr">IN = Isc = Vs / R1 = {fmt(x.isc)} A</div></li>
        <li><button type="button" onClick={()=>{setMode('norton');setPort('loaded')}}>{t(...copy[27])}</button><div className={s.formula} dir="ltr">VTh = IN × RN = {fmt(x.isc*x.rth)} V</div></li>
      </ol>
    </div>
    <div className={s.comparison}><h4>{t(...copy[28])}</h4><p>{mode==='resistance'?t(...copy[29]):t(...copy[30])}</p><table><thead><tr><th scope="col">{t(...copy[31])}</th><th scope="col"><bdi dir="ltr">Vab (V)</bdi></th><th scope="col"><bdi dir="ltr">IL (A)</bdi></th></tr></thead><tbody>{[[t(...copy[32]),x.originalVoltage,x.originalCurrent],[t(...copy[33]),x.theveninVoltage,x.theveninCurrent],[t(...copy[34]),x.nortonVoltage,x.nortonCurrent]].map(([name,v,i])=><tr key={name}><th scope="row">{name}</th><td><bdi dir="ltr">{fmt(Number(v))}</bdi></td><td><bdi dir="ltr">{fmt(Number(i))}</bdi></td></tr>)}</tbody></table></div>
  </section>;
}
