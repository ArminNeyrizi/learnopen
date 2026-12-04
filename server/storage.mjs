import { randomUUID } from 'node:crypto';
import {isStaging} from './runtime.mjs';
let session;
async function request(method,key,body,mime) {
  if(isStaging())throw Error('Production object storage is disabled in staging');
  const url=process.env.UNIPEDIA_SUPABASE_URL;
  const apikey=process.env.UNIPEDIA_SUPABASE_KEY;
  if(!session || session.until<Date.now()){
    const response=await fetch(url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify({email:process.env.UNIPEDIA_STORAGE_EMAIL,password:process.env.UNIPEDIA_STORAGE_PASSWORD})});
    if(!response.ok)throw Error('Storage identity unavailable');
    const payload=await response.json();session={token:payload.access_token,until:Date.now()+1000*(payload.expires_in-60)};
  }
  const response=await fetch(url+'/storage/v1/object/unipedia-attachments/'+encodeURIComponent(key),{method,headers:{apikey,Authorization:'Bearer '+session.token,...(mime?{'content-type':mime}:{})},body});
  if(!response.ok)throw Error('Storage operation failed');
  return response;
}
export async function uploadObject(file){const key=randomUUID();await request('POST',key,file.bytes,file.mime);return key;}
export async function downloadObject(key){return Buffer.from(await (await request('GET',key)).arrayBuffer());}
export async function removeObject(key){await request('DELETE',key);}
