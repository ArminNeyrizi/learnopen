export const questionFilterKeys=['field','course','topic','difficulty','format','track','year','source','language','q','midterm','disciplines','lessons','book','bookPage'];
export function questionFilters(query={}){
 return Object.fromEntries(questionFilterKeys.filter(k=>typeof query[k]==='string'&&query[k]).map(k=>[k,query[k]]));
}
