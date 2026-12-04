export type TagSummary={slug:string;kind:'discipline'|'course';title:string;en:string;description:string;description_en:string;status:'emerging'|'established'|'historical';legacy_field:string;legacy_course:string;aliases:string[];articles:number;questions:number;careerSlugs:string[]};
export type TagRelation={from_slug:string;to_slug:string;predicate:string};
export type OntologyData={tags:TagSummary[];relations:TagRelation[];selected:(TagSummary&{related:{slug:string;predicate:string}[];paths:{slug:string;title:string;en:string}[];topics:{topic:string;kind:string;n:number}[];examples:{id:number;title:string;summary:string}[]})|null};
export type EntryTag=Pick<TagSummary,'slug'|'kind'|'title'|'en'|'status'>;
export type LearningUnit={key:string;title:string;en:string;route:string;available:boolean;done:boolean};
export type PlanPath={slug:string;kind:string;title:string;en:string;description:string;enDescription:string;group:string;aliases:string[];tags:{slug:string;title:string;en:string}[];units:LearningUnit[];available:number;total:number;done:number;next:LearningUnit|null;saved:boolean;primary:boolean};
export type LearningPlan={paths:PlanPath[];primary:string;signedIn:boolean};
