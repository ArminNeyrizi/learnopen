export const CARD_WIDTH=188, CARD_HEIGHT=64;
const X_STEP=258, Y_STEP=92;
const at=(x,index,n)=>({x:x-CARD_WIDTH/2,y:(index-(n-1)/2)*Y_STEP-CARD_HEIGHT/2});

/** @param {{id:string,title:string,children?:{id:string,title:string,kind:'topic'|'lesson',href?:string,topic?:string}[]}[]} branches */
export function mindTree(branches,selected='',focus=false,rtl=true){
  const shown=focus&&branches.some(b=>b.id===selected)?branches.filter(b=>b.id===selected):branches;
  const left=shown.filter((_,i)=>Boolean(i%2)===rtl);
  const right=shown.filter((_,i)=>Boolean(i%2)!==rtl);
  return [...left.map((b,i)=>({b,i,n:left.length,side:-1})),...right.map((b,i)=>({b,i,n:right.length,side:1}))].flatMap(({b,i,n,side})=>{
    const id='branch:'+b.id;
    const branch={id,parent:'root',side,kind:'branch',title:b.title,branch:b.id,href:undefined,topic:undefined,position:at(side*X_STEP,i,n)};
    const children=b.id===selected?(b.children??[]).slice(0,20):[];
    return [branch,...children.map((c,j)=>({...c,id:id+':'+c.id,parent:id,side,branch:b.id,position:at(side*X_STEP*2,j,children.length)}))];
  });
}
export function normalizeMapTerm(value){
  return String(value).normalize('NFKC').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\u200d\u064b-\u065f]/g,'').trim();
}
