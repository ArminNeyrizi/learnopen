// Declarative, allowlisted educational interaction contract. No executable content.
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
/** @returns {{type:'circuit-equivalents',version:1,state:{voltage:number,r1:number,r2:number,load:number}}} */
export function parseInteractive(source){
 if(typeof source!=='string'||source.length>2048)throw Error('Invalid interaction payload');
 const spec=JSON.parse(source);
 if(!exact(spec,['type','version','state'])||spec.type!=='circuit-equivalents'||spec.version!==1)throw Error('Unsupported interaction type or version');
 const s=spec.state;
 if(!exact(s,['voltage','r1','r2','load']))throw Error('Invalid interaction state');
 for(const key of ['voltage','r1','r2','load']){
   const min=key==='voltage'?0:1;
   if(!Number.isInteger(s[key])||s[key]<min||s[key]>30)throw Error('Invalid interaction parameter');
 }
 return {type:'circuit-equivalents',version:1,state:{voltage:s.voltage,r1:s.r1,r2:s.r2,load:s.load}};
}
