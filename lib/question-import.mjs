export const importColumns=['title','summary','body','solution','field','course','topic','difficulty','language','choice1','choice2','choice3','choice4','correct','track','source_kind','exam_year','source_label','source_url','question_number','rights_note'];
export function parseQuestionTable(source){
 if(typeof source!=='string'||source.length>90000)throw Error('Table too large');
 const raw=source.replace(/^\uFEFF/,'').trim();
 if(!raw)throw Error('Empty table');
 const first=raw.split(/\r?\n/,1)[0],sep=first.includes('\t')?'\t':',';
 const rows=[];let row=[],cell='',quoted=false,afterQuote=false;
 function pushCell(){row.push(cell);cell='';afterQuote=false;}
 function pushRow(){pushCell();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>21)throw Error('At most 20 question rows');}
 for(let i=0;i<raw.length;i++){
   const c=raw[i];
   if(quoted){if(c==='"'){if(raw[i+1]==='"'){cell+='"';i++;}else{quoted=false;afterQuote=true;}}else cell+=c;continue;}
   if(c===sep){pushCell();continue;}
   if(c==='\n'||c==='\r'){if(c==='\r'&&raw[i+1]==='\n')i++;pushRow();continue;}
   if(afterQuote)throw Error('Unexpected text after closing quote');
   if(c==='"'){if(cell.length)throw Error('Invalid quote');quoted=true;continue;}
   cell+=c;
 }
 if(quoted)throw Error('Unclosed quote');pushRow();
 const header=rows.shift()?.map(s=>s.trim().toLowerCase())||[];
 if(!header.length||new Set(header).size!==header.length||header.some(x=>!importColumns.includes(x)))throw Error('Invalid header');
 for(const k of ['title','body','solution','field','course','topic'])if(!header.includes(k))throw Error('Missing column '+k);
 if(!rows.length)throw Error('No questions');
 return rows.map((r,i)=>{
   if(r.length!==header.length)throw Error('Invalid columns in row '+(i+2));
   return Object.fromEntries(header.map((k,j)=>[k,r[j].trim()]));
 });
}
export function questionTemplate(){return importColumns.join(',')+'\n'+['نمونه تمرین','خلاصه تمرین','ولتاژ ۱۲ ولت و مقاومت ۶ اهم؛ جریان چقدر است؟','I = V/R = 2 A','electrical','مدار الکتریکی ۱','قانون اهم','easy','fa','۱ A','۲ A','۳ A','۴ A','2','university','original','','تمرین تألیفی','','','تألیف خودم'].map(s=>'"'+s.replaceAll('"','""')+'"').join(',')+'\n';}
