import {useEffect,useState} from 'react';
import dynamic from 'next/dynamic';
import {emptyMindMap,parseMindMap} from '../lib/authored-mind-map.mjs';
import {canWriteArticle} from '../server/catalog.mjs';
import {useSite,Heading} from './shared';
import type {MindMapSpec} from './MindMapStudio';

export const MindMapEditor=dynamic(()=>import('./MindMapStudio'),{ssr:false,loading:()=>null});
export const draftMapKey=(id:number)=>'unipedia:diagram-transfer:v1:'+id;
export function MindMapWorkshop(){
 const {t,en,href,user}=useSite();
 const [map,setMap]=useState<MindMapSpec>(()=>emptyMindMap(en?'Central idea':'ایدهٔ مرکزی'));
 const [notice,setNotice]=useState('');
 const key='unipedia:mind-map-workshop:v1:'+(user?.id??'guest');
 useEffect(()=>{try{const raw=sessionStorage.getItem(key);if(raw)setMap(parseMindMap(raw));}catch{}},[key]);
 function save(transfer=false){
   try{
    const value=JSON.stringify(parseMindMap(JSON.stringify(map)));
    sessionStorage.setItem(key,value);
    if(transfer&&user){sessionStorage.setItem(draftMapKey(user.id),value);location.assign(href('new',{kind:'article',mindmap:'import'}));}
    else setNotice(t('پیش‌نویس در همین تب ذخیره شد.','Draft saved in this tab.'));
   }catch{setNotice(t('ذخیره نشد. عنوان گره‌ها و فضای ذخیرهٔ مرورگر را بررسی کن.','Could not save. Check node labels and available browser storage.'));}
 }
 return <div className="workspace-stack">
  <Heading description={t('موضوع‌ها را بکش، ویرایش کن و به هم وصل کن. برای درج در درسنامه به کد احتیاج نیست.','Drag, edit, and connect topics. No code needed to embed a map in a lesson.')}>{t('استودیوی مایندمپ','Mind-map studio')}</Heading>
  <div className="panel workspace-stack"><MindMapEditor en={en} value={map} onChange={setMap}/>
   <div className="workspace-actions"><button type="button" className="button white" onClick={()=>save()}>{t('ذخیره در همین تب','Save in this tab')}</button>
   {canWriteArticle(user?.role)&&<button type="button" className="button primary" onClick={()=>save(true)}>{t('درج در مقالهٔ جدید','Insert into a new article')}</button>}</div>
   {!canWriteArticle(user?.role)&&<p className="social-muted">{t('برای افزودن مایندمپ به یک مقالهٔ موجود، آن مقاله را باز کن و «پیشنهاد ویرایش» را بزن.','To add a map to an existing article, open it and choose “Suggest an edit.”')}</p>}
   {notice&&<p role="status">{notice}</p>}
  </div>
 </div>;
}
