import https from 'node:https';
import {resolve4} from 'node:dns/promises';
import {isIP} from 'node:net';
import {createHash} from 'node:crypto';

export const MAX_PAGES=32;
const MAX_PAGE_BYTES=192*1024, MAX_INDEX_BYTES=128*1024, MAX_TOTAL_BYTES=1536*1024;
const sha=s=>createHash('sha256').update(s).digest('hex');
const unsupported=msg=>Object.assign(new Error(msg),{code:'unsupported_source'});

export function publicIPv4(ip){
  if(isIP(ip)!==4)return false;
  const [a,b,c]=ip.split('.').map(Number);
  return !(a===0||a===10||a===127||a>=224||
    a===100&&b>=64&&b<=127||a===169&&b===254||
    a===172&&b>=16&&b<=31||a===192&&b===168||
    a===192&&b===0&&(c===0||c===2)||a===192&&b===88&&c===99||
    a===198&&(b===18||b===19)||a===198&&b===51&&c===100||
    a===203&&b===0&&c===113);
}
export function checkedUrl(value,origin){
  const u=new URL(value,origin);
  if(u.protocol!=='https:'||u.port||u.username||u.password||u.search||u.hash||
     !u.hostname.includes('.')||isIP(u.hostname)||u.hostname.startsWith('[')||
     u.hostname.endsWith('.')||/\.(local|internal|localhost|test|invalid|example|home|lan)$/i.test(u.hostname))
    throw new Error('Public HTTPS URL required');
  if(origin&&u.origin!==new URL(origin).origin)throw new Error('Cross-origin source link');
  if(u.href.length>1000||/%(?:2f|5c|00)/i.test(u.pathname))throw new Error('Unsafe source path');
  return u;
}
// Resolve DNS, reject non-public answers, and pin the approved address in the
// TLS connection. No redirects, cookies, credentials, proxy or IPv6 fallback.
export async function fetchText(value,{origin,limit=MAX_PAGE_BYTES,timeout=8000}={}){
  const u=checkedUrl(value,origin);
  const started=Date.now();
  let timer;
  const addresses=await Promise.race([
    resolve4(u.hostname),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('DNS deadline')),Math.min(timeout,3000));})
  ]).finally(()=>clearTimeout(timer));
  if(!addresses.length||addresses.some(ip=>!publicIPv4(ip)))throw new Error('Non-public DNS answer');
  const ip=addresses[0];
  const remaining=timeout-(Date.now()-started);
  if(remaining<=0)throw new Error('Network deadline');
  return new Promise((resolve,reject)=>{
    let deadline;
    const finish=(error,result)=>{clearTimeout(deadline);error?reject(error):resolve(result);};
    const req=https.request(u,{
      method:'GET',agent:false,family:4,autoSelectFamily:false,
      lookup:(_hostname,opts,cb)=>opts?.all?cb(null,[{address:ip,family:4}]):cb(null,ip,4),
      headers:{Accept:'text/markdown, text/plain;q=0.9','Accept-Encoding':'identity',
        'User-Agent':'Unipedia-DocumentationSync/0.1'}
    },res=>{
      if(res.statusCode!==200){res.destroy();return finish(Object.assign(new Error('Source HTTP '+res.statusCode),{status:res.statusCode}));}
      const type=String(res.headers['content-type']||'').split(';')[0].trim().toLowerCase();
      if(!['text/plain','text/markdown','text/x-markdown','text/mdx'].includes(type)||
         (res.headers['content-encoding']&&res.headers['content-encoding']!=='identity')){
        res.destroy();return finish(unsupported('Source must serve plain Markdown'));
      }
      if(Number(res.headers['content-length']||0)>limit){res.destroy();return finish(new Error('Source byte limit'));}
      const chunks=[];let size=0;
      res.on('data',chunk=>{size+=chunk.length;if(size>limit){res.destroy();req.destroy();finish(new Error('Source byte limit'));}else chunks.push(chunk);});
      res.on('error',error=>finish(error));
      res.on('end',()=>{try{const result=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));if(/^\s*(?:<!doctype\s+html|<html\b)/i.test(result))throw unsupported('HTML is not Markdown');finish(null,result);}catch(e){finish(e);}});
    });
    req.on('error',error=>finish(error));
    deadline=setTimeout(()=>{req.destroy();finish(new Error('Source request deadline'));},remaining);
    req.end();
  });
}

function canonicalPage(u){
  let p=u.pathname.replace(/^\/llms\.mdx(?=\/)/,'').replace(/\.mdx?$/i,'');
  p=p.replace(/\/index$/,'').replace(/\/$/,'')||'/';
  return new URL(p,u.origin).href;
}
function inside(path,prefix){return prefix==='/'||path===prefix||path.startsWith(prefix+'/');}

// Supported index subset: Markdown list links to pages, not recursive indexes.
// External references and pages outside the selected docs prefix are excluded.
export function parseIndex(text,indexUrl,prefix){
  const index=checkedUrl(indexUrl);
  const base=checkedUrl(prefix,index.origin);
  const scope=base.pathname.replace(/\/$/,'')||'/';
  const pages=new Map();let section='Documentation';
  for(const line of text.split(/\r?\n/)){
    const heading=line.match(/^#{1,4}\s+(.+)$/);
    if(heading){section=heading[1].trim().slice(0,100);continue;}
    const match=line.match(/^\s*[-*]\s+\[([^\]\n]+)\]\(([^)\s]+)\)\s*(?::\s*(.*))?$/);
    if(!match)continue;
    let u;try{u=checkedUrl(match[2],index.origin);}catch{continue;}
    if(/\/llms(?:-full)?\.txt$/i.test(u.pathname)){
      if(inside(u.pathname,scope))throw unsupported('Nested index not supported in MVP; choose a leaf collection');
      continue;
    }
    const canonical=canonicalPage(u);
    if(!inside(new URL(canonical).pathname,scope))continue;
    if(/\.(?:pdf|zip|png|jpe?g|svg|json|xml|html|txt)$/i.test(u.pathname))continue;
    if(pages.has(canonical))continue;
    const title=match[1].trim().slice(0,240);
    if(!title)continue;
    pages.set(canonical,{url:u.href,canonical,title,summary:(match[3]||'').trim().slice(0,600),section});
    if(pages.size>MAX_PAGES)throw new Error('Collection exceeds 32 pages; split by docs prefix');
  }
  if(!pages.size)throw unsupported('No supported documentation pages in llms.txt');
  return [...pages.values()];
}
function sourceLinks(body,canonical){
  let fenced=false,mark='';
  return body.split('\n').map(line=>{
    const f=line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if(f){if(!fenced){fenced=true;mark=f[1][0];}else if(f[1][0]===mark)fenced=false;return line;}
    if(fenced)return line;
    return line.replace(/\]\(([^)\s]+)\)/g,(m,target)=>{
      if(/^(?:https?:|mailto:|#)/i.test(target))return m;
      try{const u=new URL(target,canonical.endsWith('/')?canonical:canonical+'/');return u.protocol==='https:'?']('+u.href+')':m;}catch{return m;}
    });
  }).join('\n');
}
async function readPage(page,read,origin){
  try{return await read(page.url,{origin,limit:MAX_PAGE_BYTES});}
  catch(error){
    if(/\.mdx?$/i.test(new URL(page.url).pathname)||!(error.status===404||error.status===406||error.code==='unsupported_source'))throw error;
    const u=new URL(page.url);u.pathname=u.pathname.replace(/\/$/,'')+'.md';
    return read(u.href,{origin,limit:MAX_PAGE_BYTES});
  }
}
export async function collectFumadocs(config,{read=fetchText}={}){
  const deadline=Date.now()+45000;
  const sourceRead=read;
  read=(url,options)=>{const left=deadline-Date.now();if(left<=0)throw new Error('Snapshot deadline');return sourceRead(url,{...options,timeout:Math.min(8000,left)});};
  const index=checkedUrl(config.index_url);
  if(!/\/llms\.txt$/i.test(index.pathname))throw new Error('Use an llms.txt index URL');
  if(typeof config.proof_token!=='string'||!/^[a-f0-9]{64}$/.test(config.proof_token))throw new Error('Publisher proof is required');
  const proof=await read(index.origin+'/.well-known/unipedia-docs.txt',{origin:index.origin,limit:4096});
  if(!proof.split(/\r?\n/).some(line=>line.trim()==='unipedia-docs:'+config.proof_token))throw new Error('Publisher authorization missing or withdrawn');
  const list=await read(index.href,{origin:index.origin,limit:MAX_INDEX_BYTES});
  const pages=parseIndex(list,index.href,config.docs_prefix);
  let total=0;const items=[];
  for(const page of pages){
    const raw=await readPage(page,read,index.origin);
    total+=Buffer.byteLength(raw,'utf8');
    if(!raw.trim()||total>MAX_TOTAL_BYTES)throw new Error('Empty page or total byte limit');
    const body=sourceLinks(raw.replace(/^\uFEFF/,'').trim(),page.canonical)+'\n\n---\n\n[Original documentation / منبع اصلی]('+page.canonical+')';
    const item={canonical:page.canonical,title:page.title,summary:page.summary,section:page.section,body};
    items.push({...item,digest:sha(JSON.stringify(item)),slug:'external-'+sha(page.canonical).slice(0,24)});
  }
  // Reject a snapshot if index changed mid-run, rather than importing a partial collection.
  const finalIndex=await read(index.href,{origin:index.origin,limit:MAX_INDEX_BYTES});
  if(finalIndex!==list)throw new Error('Source index changed during sync; retry later');
  return items;
}
