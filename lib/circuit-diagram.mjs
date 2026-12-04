// Constrained vector circuit notation; no arbitrary SVG, URLs, CSS or HTML.
const TYPES=new Set(['wire','resistor','voltage','current','dependent-voltage','dependent-current','capacitor','inductor','node','ground','label']);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function num(n,max){if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>max)throw Error('Invalid circuit coordinate');return n;}
export function parseCircuit(source){
 const d=typeof source==='string'?JSON.parse(source):source;
 if(!d||typeof d!=='object'||!Array.isArray(d.parts)||!d.parts.length||d.parts.length>60)throw Error('Invalid circuit parts');
 const width=num(d.width,1200),height=num(d.height,800);
 if(width<100||height<100)throw Error('Invalid circuit size');
 return {width,height,parts:d.parts.map(p=>{
   if(!p||!TYPES.has(p.type)||typeof(p.label??'')!=='string'||(p.label||'').length>80)throw Error('Invalid circuit element');
   const label=p.label||'';
   if(['node','ground','label'].includes(p.type))return {type:p.type,x:num(p.x,width),y:num(p.y,height),label};
   const x1=num(p.x1,width),y1=num(p.y1,height),x2=num(p.x2,width),y2=num(p.y2,height),len=Math.hypot(x2-x1,y2-y1);
   if(len<1||p.type!=='wire'&&len<50)throw Error('Circuit element is too short');
   return {type:p.type,x1,y1,x2,y2,label};
 })};
}
export function circuitSVG(source){
 const d=parseCircuit(source);
 const line=(x1,y1,x2,y2)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
 const text=(x,y,label)=>label?'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#17212b" stroke="none" font-family="Arial,sans-serif" font-size="13">'+esc(label)+'</text>':'';
 let content='';
 for(const p of d.parts){
  const {type,label}=p;
  if(type==='node'){content+='<circle cx="'+p.x+'" cy="'+p.y+'" r="3" fill="#17212b"/>'+text(p.x,p.y-11,label);continue;}
  if(type==='ground'){content+=line(p.x,p.y,p.x,p.y+9)+line(p.x-12,p.y+9,p.x+12,p.y+9)+line(p.x-8,p.y+14,p.x+8,p.y+14)+line(p.x-4,p.y+19,p.x+4,p.y+19);continue;}
  if(type==='label'){content+=text(p.x,p.y,label);continue;}
  const dx=p.x2-p.x1,dy=p.y2-p.y1,len=Math.hypot(dx,dy),mid=len/2,a=Math.atan2(dy,dx)*180/Math.PI;
  if(type==='wire'){content+=line(p.x1,p.y1,p.x2,p.y2);continue;}
  const half=Math.min(23,len/2-5),left=mid-half,right=mid+half;
  let shape=line(0,0,left,0)+line(right,0,len,0);
  if(type==='resistor'){
   const points=[[left,0],...Array.from({length:7},(_,i)=>[left+(right-left)*(i+1)/8,i%2===0?-8:8]),[right,0]];
   shape+='<polyline points="'+points.map(x=>x.join(',')).join(' ')+'" fill="none"/>';
  }else if(type==='capacitor'){
   shape=line(0,0,mid-5,0)+line(mid+5,0,len,0)+line(mid-5,-14,mid-5,14)+line(mid+5,-14,mid+5,14);
  }else if(type==='inductor'){
   shape+='<path d="M'+left+' 0 '+Array.from({length:4},()=> 'a'+((right-left)/8)+' 9 0 0 1 '+((right-left)/4)+' 0').join(' ')+'" fill="none"/>';
  }else{
   shape+=type.startsWith('dependent')?'<polygon points="'+left+',0 '+mid+',-'+half+' '+right+',0 '+mid+','+half+'" fill="#fff"/>':'<circle cx="'+mid+'" cy="0" r="'+half+'" fill="#fff"/>';
   if(type.endsWith('voltage'))shape+=line(mid+9,-5,mid+9,5)+line(mid+4,0,mid+14,0)+line(mid-14,0,mid-4,0);
   else shape+=line(mid-12,0,mid+12,0)+'<path d="M'+(mid+5)+' -6 L'+(mid+12)+' 0 L'+(mid+5)+' 6" fill="none"/>';
  }
  content+='<g transform="translate('+p.x1+' '+p.y1+') rotate('+a+')">'+shape+'</g>';
  // Keep labels horizontal; place to the side of near-vertical branches.
  const vertical=Math.abs(dy)>Math.abs(dx);
  content+=text((p.x1+p.x2)/2+(vertical?43:0),(p.y1+p.y2)/2+(vertical?4:-15),label);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+d.width+' '+d.height+'" role="img" aria-label="Circuit diagram" style="max-width:100%;height:auto;display:block;background:white" width="'+d.width+'" height="'+d.height+'"><rect width="100%" height="100%" fill="white"/><g stroke="#17212b" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+content+'</g></svg>';
}
export function validateCircuitBlocks(markdown){
 const blocks=[...String(markdown||'').matchAll(/^\s*\x60\x60\x60circuit[ \t]*\r?\n([\s\S]*?)^\s*\x60\x60\x60[ \t]*$/gm)];
 if(blocks.length>8)throw Error('Too many circuit diagrams');
 for(const b of blocks)circuitSVG(b[1]);
}
export const circuitTemplates={
 divider:{width:460,height:220,parts:[{type:'voltage',x1:70,y1:175,x2:70,y2:55,label:'18 V'},{type:'wire',x1:70,y1:55,x2:125,y2:55},{type:'resistor',x1:125,y1:55,x2:290,y2:55,label:'3 Ω'},{type:'wire',x1:290,y1:55,x2:370,y2:55},{type:'resistor',x1:370,y1:55,x2:370,y2:175,label:'6 Ω'},{type:'wire',x1:370,y1:175,x2:70,y2:175},{type:'node',x:370,y:55,label:'a'},{type:'ground',x:250,y:175}]},
 nodal:{width:460,height:220,parts:[{type:'current',x1:75,y1:175,x2:75,y2:55,label:'4 A'},{type:'wire',x1:75,y1:55,x2:380,y2:55},{type:'resistor',x1:220,y1:55,x2:220,y2:175,label:'3 Ω'},{type:'resistor',x1:380,y1:55,x2:380,y2:175,label:'6 Ω'},{type:'wire',x1:75,y1:175,x2:380,y2:175},{type:'node',x:220,y:55,label:'v'},{type:'node',x:220,y:175},{type:'ground',x:220,y:175}]}
};
