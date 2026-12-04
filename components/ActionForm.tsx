import {useState,useEffect,type FormEvent,type ReactNode} from 'react';
import {useSite} from './shared';
export function useMutation(){
 const {t}=useSite();const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function send(action:string,body:Record<string,unknown>|FormData,done:(r:any)=>void=()=>location.reload()){
   if(busy)return;setBusy(true);setError('');
   try{
     const multipart=body instanceof FormData;
     const r=await fetch('/api/'+action,{method:'POST',headers:{'x-unipedia-request':'1',...(multipart?{}:{'Content-Type':'application/json'})},body:multipart?body:JSON.stringify(body)});
     const data=await r.json();if(!r.ok)throw Error(data.error||'server');done(data);
   }catch(e){const code=e instanceof Error?e.message:'server';setError(code==='signin'?t('ابتدا وارد حساب شوید.','Sign in first.'):code==='forbidden'||code==='missing'?t('دسترسی ندارید یا مورد پیدا نشد.','Access denied or item not found.'):code==='conflict'?t('مهلت، وضعیت یا ظرفیت اجازه انجام این کار را نمی‌دهد.','Deadline, status or capacity does not allow this action.'):code==='rate_limit'?t('تعداد درخواست‌ها زیاد است.','Too many requests.'):code==='too_large'||code==='file_type'||code==='file_invalid'?t('فایل معتبر PDF یا تصویر تا ۲ مگابایت انتخاب کنید.','Choose a valid PDF or image up to 2 MB.'):code==='invalid_fields'?t('اطلاعات واردشده را بررسی کنید.','Check the entered information.'):t('ذخیره درخواست ناموفق بود.','Could not save your request.'));}
   finally{setBusy(false);}
 }return {busy,error,send};
}
export function ActionForm({action,children,label,extra={},multipart=false,dates=[],done,className=''}:{action:string;children:ReactNode;label:string;extra?:Record<string,unknown>;multipart?:boolean;dates?:string[];done?:(r:any)=>void;className?:string}){
 const {t}=useSite();const m=useMutation();const [invalid,setInvalid]=useState('');
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setInvalid('');const f=new FormData(e.currentTarget);
  try{
   for(const name of dates){const v=f.get(name);if(typeof v!=='string'||!v)throw Error('date');f.set(name,new Date(v).toISOString());}
   if(multipart){for(const [k,v] of Object.entries(extra))f.set(k,String(v));const file=f.get('attachment');if(file instanceof File){if(!file.size)f.delete('attachment');else if(file.size>2*1024*1024)throw Error('size');}void m.send(action,f,done);}
   else void m.send(action,{...Object.fromEntries(f.entries()),...extra},done);
  }catch{setInvalid(t('زمان یا فایل واردشده معتبر نیست.','Invalid date or file.'));}
 }
 return <form className={'workspace-form '+className} onSubmit={submit}>{children}{(m.error||invalid)&&<p role="alert" className="social-error">{m.error||invalid}</p>}<button disabled={m.busy} className="button primary">{m.busy?t('در حال ثبت','Saving'):label}</button></form>;
}
export function MutateButton({action,body,children,done,confirm:prompt,primary=false}:{action:string;body:Record<string,unknown>;children:ReactNode;done?:(r:any)=>void;confirm?:string;primary?:boolean}){
 const m=useMutation();
 return <span className="workspace-mutation"><button type="button" className={'button '+(primary?'primary':'white')} disabled={m.busy} onClick={()=>{if(!prompt||window.confirm(prompt))void m.send(action,body,done);}}>{children}</button>{m.error&&<small className="social-error" role="alert">{m.error}</small>}</span>;
}
export function When({value}:{value:string}){const {en}=useSite();const [local,setLocal]=useState('');const utc=value.replace(' ','T')+(value.endsWith('Z')?'':'Z');useEffect(()=>{const d=new Date(utc);if(Number.isFinite(d.getTime()))setLocal(new Intl.DateTimeFormat(en?'en-GB':'fa-IR',{dateStyle:'medium',timeStyle:'short'}).format(d));},[utc,en]);return <time dateTime={utc} title={value.slice(0,16).replace('T',' ')+' UTC'}>{local||value.slice(0,16).replace('T',' ')+' UTC'}</time>;}
