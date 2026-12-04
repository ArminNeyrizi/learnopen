export type PracticeStats={total:number;solved:number;attempts:number;everWrong:number;unresolved:number;due:number};
export type QuestionSource={track:string;source_kind:string;exam_year:number|null;source_label:string;source_url:string;question_number:string;rights_note:string};
export type ReviewRow={id:number;title:string;course:string;topic:string;difficulty:string;attempts:number;mistakes:number;last_correct:number;ever_correct:number;streak:number;due_at:string;last_at:string;changed:number};
export type ReviewQuestions={mode:string;page:number;total:number;items:ReviewRow[];stats:PracticeStats};
export type TestHistory={id:number;title:string;started_at:string;ends_at:string;submitted_at:string|null;negative:number;n:number;answered:number};
export type AssessmentData={courses:{field:string;course:string;topic:string;n:number}[];history:TestHistory[];stats:PracticeStats|null};
export type TestItem={position:number;revisionId:number;entryId:number;title:string;course:string;topic:string;difficulty:string;language:string;html:string;choices:string[];choicesHtml?:string[];format?:string;passageHtml?:string;choice:number;correct?:number;solutionHtml?:string};
export type TopicResult={course:string;topic:string;total:number;correct:number;wrong:number;blank:number;percent:number};
export type TestReport={total:number;correct:number;wrong:number;blank:number;percent:number;topics:TopicResult[]};
export type TestData={id:number;title:string;started_at:string;ends_at:string;submitted_at:string|null;negative:number;serverNow:string;items:TestItem[];report:TestReport|null};
export type Issue={id:number;author_id:number;revision_id:number|null;assignee_id:number|null;title:string;body:string;label:string;status:string;created_at:string;author:string;assignee:string|null;entry_title:string|null;entry_id:number|null};
export type IssueData={issue?:Issue;items?:Issue[];comments?:{id:number;body:string;created_at:string;author_id:number;author:string}[];events?:{id:number;action:string;note:string;created_at:string;actor_id:number;actor:string}[];staff:boolean;owner?:boolean;status?:string;label?:string;linked?:{id:number;title:string}|null;page?:number;total?:number};

export type StudyStatus='retry'|'due'|'fresh'|'written'|'correct';
export type StudyTopic={field:string;course:string;topic:string;chapter:string;chapterEn:string;total:number;written:number;fresh:number;retry:number;due:number;correct:number;firstId:number;firstTitle:string;firstState:StudyStatus;startId:number};
export type StudyData={filters:Record<string,string>;courses:{field:string;course:string;n:number}[];selected:boolean;reviewFirst:boolean;topics:StudyTopic[];recommended:{id:number;title:string;topic:string;state:StudyStatus}|null;total:number;interactive:number;correct:number;retry:number;due:number;fresh:number;written:number};
export type QuestionNavigationData={mode:'bank'|'study';filters:Record<string,string>;contextLost:boolean;reviewFirst:boolean;position:number;total:number;previous:{id:number;title:string}|null;next:{id:number;title:string}|null;reference:{id:number;title:string}|null};
