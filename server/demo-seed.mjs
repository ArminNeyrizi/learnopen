// Synthetic scenarios for an isolated, newly created SQLite database ONLY.
// Never import this into a production route or use it against a real dataset.
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync} from 'node:crypto';
import {PDFDocument} from 'pdf-lib';
import {classWrite} from './classroom.mjs';
import {networkWrite} from './network.mjs';
import {socialWrite} from './social.mjs';
import {propose,review} from './workflow.mjs';

const label='[آزمایشی] ';
const day=86400000;
const at=(n,h=0)=>new Date(Date.now()+n*day+h*3600000).toISOString();
const accents=['aurora','ocean','sunset','violet','forest','graphite'];
const cohorts=[
 {key:'circuits',field:'electrical',course:'مدار الکتریکی ۱',goal:'electrical-engineering',teacher:'مدرس برق',assistant:'دستیار مدار',people:['دانشجوی برق ۱','دانشجوی برق ۲','دانشجوی برق ۳','دانشجوی برق ۴','دانشجوی برق ۵','دانشجوی برق ۶'],topics:[
  {title:'قانون اهم',topic:'قانون اهم',body:'برای مقاومت اهمی، V=RI است. اگر ولتاژ ۱۲ ولت و مقاومت ۴ اهم باشد، جریان ۳ آمپر خواهد بود.',questions:[['جریان مقاومت ۴ اهمی با ولتاژ ۱۲ ولت چقدر است؟',['۱ آمپر','۲ آمپر','۳ آمپر','۴ آمپر'],3,'I=12/4=3 A.'],['جریان مقاومت ۵ اهمی با ولتاژ ۱۰ ولت چقدر است؟',['۲ آمپر','۵ آمپر','۱۰ آمپر','۱۵ آمپر'],1,'I=10/5=2 A.']]},
  {title:'قوانین کیرشهف',topic:'قوانین کیرشهف',body:'در مدل مدار متمرکز، مجموع جبری جریان‌های یک گره صفر است. مجموع جبری ولتاژها در یک حلقه بسته نیز صفر است.',questions:[['۵ آمپر وارد گره و ۲ آمپر از یکی از شاخه‌ها خارج می‌شود. جریان خروجی شاخه دیگر؟',['۱','۲','۳','۷'],3,'از قانون جریان کیرشهف: ۵ منهای ۲ برابر ۳ آمپر است.']]},
  {title:'تحلیل گره',topic:'تحلیل گره',body:'یک گره مرجع انتخاب کنید و برای ولتاژ گره‌های دیگر معادله جریان کیرشهف بنویسید.',questions:[['اگر ولتاژ یک گره نسبت به مرجع ۸ ولت و مقاومت متصل به مرجع ۴ اهم باشد، جریان به سمت مرجع؟',['۲ آمپر','۳ آمپر','۴ آمپر','۸ آمپر'],1,'جریان برابر ۸ تقسیم بر ۴ است.']]}
 ]},
 {key:'computing',field:'computing',course:'ساختمان داده',goal:'computer-engineering',teacher:'مدرس کامپیوتر',assistant:'دستیار الگوریتم',people:['دانشجوی کامپیوتر ۱','دانشجوی کامپیوتر ۲','دانشجوی کامپیوتر ۳','دانشجوی کامپیوتر ۴','دانشجوی کامپیوتر ۵','دانشجوی کامپیوتر ۶'],topics:[
  {title:'آشنایی با نظریهٔ گراف',topic:'گراف',body:'گراف مجموعه رأس‌ها و یال‌هاست. در گراف بدون جهت، مجموع درجه‌ها دو برابر تعداد یال‌هاست.',questions:[['گراف بدون جهت با ۴ رأس و درجه ۲ برای هر رأس چند یال دارد؟',['۲','۴','۶','۸'],2,'مجموع درجه‌ها ۸ است؛ هر یال دو بار شمرده می‌شود.'],['مجموع درجه‌های گراف بدون جهت با ۵ یال؟',['۵','۸','۱۰','۱۵'],3,'مجموع درجه‌ها ۲ ضربدر ۵ است.']]},
  {title:'جست‌وجوی دودویی',topic:'جست‌وجو',body:'در آرایه مرتب، مقایسه با عنصر میانی در هر مرحله حدود نیمی از بازه جست‌وجو را حذف می‌کند.',questions:[['پیش‌شرط معمول جست‌وجوی دودویی در آرایه؟',['تصادفی بودن','مرتب بودن','خالی بودن','تکراری بودن'],2,'ترتیب عناصر تعیین می‌کند کدام نیمه قابل حذف است.']]},
  {title:'پیچیدگی زمانی',topic:'پیچیدگی زمانی',body:'مرتبه رشد تعداد عملیات بر حسب اندازه ورودی به مقایسه الگوریتم‌ها کمک می‌کند. یک حلقه ساده با n تکرار زمان خطی دارد.',questions:[['مرتبه زمانی یک حلقه با n تکرار و کار ثابت در هر تکرار؟',['O(1)','O(log n)','O(n)','O(n²)'],3,'تعداد عملیات با n متناسب است.']]}
 ]},
 {key:'statistics',field:'statistics',course:'احتمال مقدماتی',goal:'mlops',teacher:'مدرس آمار',assistant:'دستیار احتمال',people:['دانشجوی آمار ۱','دانشجوی آمار ۲','دانشجوی آمار ۳','دانشجوی آمار ۴','دانشجوی آمار ۵','دانشجوی آمار ۶'],topics:[
  {title:'احتمال شرطی و قاعدهٔ بیز',topic:'احتمال شرطی',body:'احتمال A به شرط B، در صورت احتمال مثبت B، برابر احتمال اشتراک تقسیم بر احتمال B است.',questions:[['در تاس سالم به شرط زوج بودن، احتمال آمدن ۶ چقدر است؟',['۱/۲','۱/۳','۱/۶','۲/۳'],2,'از سه حالت زوج، فقط یکی برابر ۶ است.'],['اگر P(A∩B)=0.2 و P(B)=0.4، احتمال A به شرط B؟',['۰٫۱','۰٫۲','۰٫۵','۰٫۸'],3,'۰٫۲ تقسیم بر ۰٫۴ برابر ۰٫۵ است.']]},
  {title:'استقلال رویدادها',topic:'استقلال',body:'رویدادهای مستقل A و B شرط P(A∩B)=P(A)P(B) را برآورده می‌کنند.',questions:[['برای دو رویداد مستقل با احتمال‌های ۰٫۵ و ۰٫۴، احتمال اشتراک؟',['۰٫۱','۰٫۲','۰٫۴','۰٫۹'],2,'۰٫۵ ضربدر ۰٫۴ برابر ۰٫۲ است.']]},
  {title:'متغیر تصادفی',topic:'متغیر تصادفی',body:'متغیر تصادفی به خروجی‌های فضای نمونه مقدار عددی نسبت می‌دهد. امید ریاضی گسسته میانگین وزنی مقادیر با احتمال‌هاست.',questions:[['امید ریاضی تعداد شیر در یک پرتاب سکه سالم؟',['۰','۰٫۲۵','۰٫۵','۱'],3,'۰ ضربدر ۰٫۵ به‌علاوه ۱ ضربدر ۰٫۵.']]}
 ]}
];
function assertFreshLocal(db){
 if(!(db instanceof DatabaseSync))throw Error('Demo seeding requires a SQLite DatabaseSync instance');
 const path=db.prepare('PRAGMA database_list').all().find(r=>r.name==='main')?.file||'';
 if(path&&!path.replaceAll('\\','/').match(/\/\.data\/demo-[A-Za-z0-9_-]+\/unipedia-demo\.sqlite$/))throw Error('Refusing to seed a non-demo database');
 if(db.prepare('SELECT count(*) AS n FROM users WHERE email IS NOT NULL').get().n!==0||
    db.prepare('SELECT count(*) AS n FROM entries WHERE demo=0').get().n!==0||
    ['classrooms','opportunities','discussion_posts'].some(t=>db.prepare('SELECT count(*) AS n FROM '+t).get().n!==0))throw Error('Refusing to seed a non-empty dataset; create a fresh demo database');
}
export async function seedDemo(db,{password=randomBytes(18).toString('base64url')}={}){
 assertFreshLocal(db);
 if(typeof password!=='string'||password.length<12||password.length>128)throw Error('Use a local demo password of at least 12 characters');
 const accounts=[];
 const user=(alias,name,role,headline,accent)=>{
   const email=alias+'@unipedia.invalid',salt=randomBytes(16).toString('hex');
   const digest=scryptSync(password,salt,64).toString('hex');
   const id=Number(db.prepare('INSERT INTO users(name,email,password,role,bio) VALUES(?,?,?,?,?)').run(label+name,email,salt+':'+digest,role,'حساب کاملاً مصنوعی برای آزمون محصول؛ نماینده شخص یا سازمان واقعی نیست.').lastInsertRowid);
   db.prepare('INSERT INTO profile_appearance(user_id,headline,accent,show_connections) VALUES(?,?,?,1)').run(id,label+headline,accent);
   const item={id,alias,name:label+name,email,role};accounts.push(item);return item;
 };
 const reviewer=user('reviewer','بازبین علمی','reviewer','بازبینی مقاله و گزارش','graphite');
 const outsider=user('outsider','کاربر خارج از کلاس','student','آزمون کنترل دسترسی','aurora');
 const results=[];
 const pdf=await PDFDocument.create();
 const page=pdf.addPage([420,180]);page.drawText('LEARNOPEN DEMO - synthetic submission',{x:25,y:120,size:14});page.drawText('For local testing only.',{x:25,y:92,size:12});
 const attachment={filename:'demo-submission.pdf',mime:'application/pdf',bytes:Buffer.from(await pdf.save())};
 for(const [groupIndex,g] of cohorts.entries()){
   const teacher=user(g.key+'.teacher',g.teacher,'contributor','مدرس — '+g.course,accents[groupIndex]);
   const assistant=user(g.key+'.ta',g.assistant,'contributor','دستیار آموزشی — '+g.course,accents[groupIndex+2]);
   const students=g.people.map((name,i)=>user(g.key+'.student'+(i+1),name,'student',g.goal,accents[i]));
   const articles=[],questions=[];
   const c=await classWrite(db,teacher,'class-create',0,{title:label+g.course,term:'ترم نمونه',description:'محیط آموزشی شبیه‌سازی‌شده برای تست درسنامه، تکالیف و جلسات؛ کلاس واقعی نیست.'});
   const invite=await classWrite(db,teacher,'class-invite',c.id,{});
   for(const member of [assistant,...students])await classWrite(db,member,'class-join',0,{code:invite.code});
   await classWrite(db,teacher,'class-member',c.id,{userId:assistant.id,action:'assistant'});
   for(const [ti,topic] of g.topics.entries()){
     let article=db.prepare("SELECT e.id,r.id AS revisionId,r.field,r.course,r.topic FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.title=? AND r.status='approved' ORDER BY e.id LIMIT 1").get(topic.title);
     if(!article){
       const a=await propose(db,teacher,{kind:'article',field:g.field,course:g.course,topic:topic.topic,title:topic.title,summary:'درسنامه نمونه محیط آزمایشی',body:topic.body+'\n\nاین مقاله برای آزمون محصول در محیط جداگانه تهیه شده است.',language:'fa',refs:'',solution:''},null);
       await review(db,reviewer,a.id,'approved','تأیید مصنوعی برای سناریوی تست');
       db.prepare('UPDATE entries SET demo=1 WHERE id=?').run(a.entryId);
       article={id:a.entryId,revisionId:a.id,field:g.field,course:g.course,topic:topic.topic};
     }
     articles.push(article);
     await classWrite(db,teacher,'class-material',c.id,{entryId:article.id,module:ti===0?'فصل ۱ — مبانی':'فصل ۲ — کاربرد',note:'درسنامه انتخاب‌شده توسط مدرس نمونه'});
     for(const [prompt,choices,correct,solution] of topic.questions){
       const q=await propose(db,assistant,{kind:'question',field:article.field,course:article.course,topic:article.topic,title:label+prompt,summary:'تمرین چهارگزینه‌ای مصنوعی',body:prompt,solution,language:'fa',refs:'',choices:choices.join('\n'),correct,difficulty:'easy'},null);
       await review(db,reviewer,q.id,'approved','تأیید مصنوعی برای آزمون');
       questions.push({id:q.entryId,revisionId:q.id,correct,topic:article.topic});
     }
   }
   for(const [i,s] of students.entries()){
     await socialWrite(db,s,'preferences',0,{goal:g.goal,personalize:i!==5,shareRank:i!==5});
     const selected=i===0?articles.slice(0,2):articles;
     for(const [j,a] of selected.entries()){
       await socialWrite(db,s,'read',a.id,{completed:true});
       db.prepare('UPDATE learning_reads SET recorded_at=? WHERE user_id=? AND entry_id=?').run(at(-((i+j)%7)).slice(0,19).replace('T',' '),s.id,a.id);
       if((i+j)%3===0)await socialWrite(db,s,'reaction',a.id,{revisionId:a.revisionId,value:1});
     }
     // First learner misses question 1, leaves question 2 untouched; peers
     // share the first two articles and finish the third. This triggers CF
     // only with enough opted-in neighbours, while adaptive has a new exercise.
     const taken=i===0?[questions[0],questions[2]]:[questions[0],questions[1],questions[2],...(i%2?[questions[3]]:[])];
     for(const [j,q] of taken.entries()){
       const wrong=(i===0&&j===0)||(i>0&&(i+j)%4===0);
       await socialWrite(db,s,'attempt',q.id,{revisionId:q.revisionId,choice:wrong?(q.correct%4)+1:q.correct});
       db.prepare('UPDATE practice_attempts SET recorded_at=? WHERE user_id=? AND entry_id=?').run(at(-((i+j+1)%7)).slice(0,19).replace('T',' '),s.id,q.id);
     }
   }
   for(let i=1;i<=3;i++){
     await socialWrite(db,students[0],'friend',students[i].id,{action:'request'});
     await socialWrite(db,students[i],'friend',students[0].id,{action:'accept'});
   }
   await socialWrite(db,students[4],'friend',students[0].id,{action:'request'});
   const contribution=await propose(db,students[1],{kind:'question',field:g.field,course:g.course,topic:articles[0].topic,title:label+'تمرین مفهومی پیشنهادی — '+g.course,summary:'مشارکت مصنوعی دانشجو',body:'مفهوم نخست این درس را با یک مثال عددی توضیح دهید.',solution:'یک مثال با فرض‌های مشخص و نتیجه قابل بررسی ارائه شود.',refs:'',language:'fa'},null);
   await review(db,reviewer,contribution.id,'approved','نمونه مشارکت دانشجو');
   await propose(db,students[2],{kind:'question',field:g.field,course:g.course,topic:articles[1].topic,title:label+'پرسش در انتظار بازبینی — '+g.course,summary:'نمونه صف بازبینی',body:'توضیح دهید چگونه می‌توان نتیجه یک مثال را مستقل بررسی کرد.',solution:'با بررسی فرض‌ها و محاسبه مجدد نتیجه.',refs:'',language:'fa'},null);
   const assignments=[];
   for(let j=0;j<3;j++){
     const a=await classWrite(db,teacher,'class-assignment',c.id,{title:label+'تکلیف '+(j+1)+' — '+g.topics[j].title,body:'یکی از مثال‌های این مبحث را مرحله‌به‌مرحله حل کنید و روش بررسی پاسخ را توضیح دهید.',maxPoints:20,dueAt:at(j+2)});
     assignments.push(a.id);
     for(const [i,s] of students.entries()){
       if(j===0&&i===5||j===1&&i>2||j===2&&i>1)continue;
       await classWrite(db,s,'class-submit',c.id,{assignmentId:a.id,body:'ارسال نمونه دانشجو '+(i+1)+': ابتدا فرض‌ها را مشخص می‌کنم و سپس نتیجه را بررسی می‌کنم.'},j===0&&i===0?attachment:null);
       if(j===0&&i<3||j===2&&i===0){
         const row=db.prepare('SELECT id FROM class_submissions WHERE assignment_id=? AND student_id=?').get(a.id,s.id);
         await classWrite(db,i===1?assistant:teacher,'class-grade',c.id,{submissionId:row.id,score:14+(i*3+j)%7,feedback:'بازخورد مصنوعی: مراحل پاسخ را دقیق‌تر مستند کنید.'});
       }
     }
     if(j===2)await classWrite(db,teacher,'class-assignment-close',c.id,{assignmentId:a.id});
   }
   for(let j=0;j<3;j++){
     await classWrite(db,teacher,'class-session',c.id,{title:label+'جلسه '+(j+1)+' — '+g.topics[j].title,startsAt:at(j+1,2),endsAt:at(j+1,3),meetUrl:''});
   }
   const lastSession=db.prepare('SELECT MAX(id) AS id FROM class_sessions WHERE classroom_id=?').get(c.id);
   await classWrite(db,teacher,'class-session-cancel',c.id,{sessionId:lastSession.id});
   const publicPosts=[];
   for(let j=0;j<3;j++){
     const p=await networkWrite(db,students[j],'network-post',0,{category:g.field,kind:j===0?'question':j===1?'discussion':'resource',title:label+['چطور این مفهوم را بهتر بفهمم؟','روش دیگر برای حل مسئله','خلاصه تمرین و درسنامه'][j]+' — '+g.topics[j].title,body:'این پست کاملاً مصنوعی است. '+g.topics[j].body,entryId:articles[j].id});
     publicPosts.push(p.id);
     if(j!==1){
       const reply=await networkWrite(db,teacher,'network-reply',p.id,{body:'پاسخ نمونه: ابتدا تعریف و فرض‌های مسئله را بررسی کنید.'});
       await networkWrite(db,students[3],'network-reply',p.id,{parentId:reply.id,body:'نظر نمونه: یک مثال عددی نیز مفید است.'});
       if(j===0)await networkWrite(db,students[j],'network-accept',p.id,{replyId:reply.id});
     }
     for(const s of students.slice(3,6))await networkWrite(db,s,'network-vote',p.id,{value:s===students[5]&&j===2?-1:1});
   }
   const privatePost=await networkWrite(db,students[0],'network-post',0,{classId:c.id,kind:'question',title:label+'رفع اشکال تکلیف اول',body:'پرسش خصوصی و مصنوعی برای آزمون دسترسی کلاس.',entryId:articles[0].id});
   const reply=await networkWrite(db,assistant,'network-reply',privatePost.id,{body:'پاسخ نمونه دستیار آموزشی؛ به درسنامه فصل اول مراجعه کنید.'});
   await networkWrite(db,students[0],'network-accept',privatePost.id,{replyId:reply.id});
   await networkWrite(db,teacher,'network-post',0,{classId:c.id,kind:'announcement',title:label+'برنامه جلسه بعدی',body:'اطلاعیه نمونه: پیش از جلسه، فصل اول را مطالعه کنید.'});
   await networkWrite(db,students[4],'network-report',privatePost.id,{targetType:'post',reason:'other'});
   await networkWrite(db,students[4],'network-report',publicPosts[2],{targetType:'post',reason:'incorrect'});
   results.push({key:g.key,classId:c.id,teacher,assistant,students,articles,questions,assignments,publicPosts,privatePost:privatePost.id,inviteCode:invite.code});
 }
 await socialWrite(db,outsider,'preferences',0,{goal:'',personalize:false,shareRank:false});
 await socialWrite(db,outsider,'friend',results[0].students[0].id,{action:'block'});
 const listings=[
 ['job','توسعه‌دهنده بک‌اند','API، SQL'],['job','مهندس DevOps','Linux، CI/CD'],
 ['internship','کارآموز مدار و الکترونیک','مدار، تحلیل'],['internship','کارآموز تحلیل داده','Python، آمار'],
 ['research','همکاری پژوهشی گراف','Graph، Algorithm'],['research','پژوهش احتمال و داده','Statistics'],
 ['scholarship','بورسیه نمونه آموزش مهندسی','ریاضیات'],['scholarship','حمایت نمونه پژوهش دانشجویی','پژوهش'],
 ['project','پروژه شبیه‌سازی مدار','SPICE، مدار'],['project','پروژه مستندسازی نرم‌افزار','Markdown، Git']
 ];
 for(const [i,[kind,title,skills]] of listings.entries()){
   const owner=results[i%3].teacher;
   const o=await networkWrite(db,owner,'opportunity-create',0,{kind,title:label+title,organization:label+'سازمان فرضی '+(i%3+1),location:'نمونه — دورکاری / حضوری',description:'آگهی ساختگی برای آزمون فیلترها و تجربه کاربری. فرصت استخدامی واقعی نیست و امکان ارسال درخواست ندارد.',skills,applyUrl:'',expiresAt:at(10+i)});
   if(i===8)await networkWrite(db,owner,'opportunity-close',o.id,{});
   if(i===9)db.prepare('UPDATE opportunities SET expires_at=? WHERE id=?').run(at(-1),o.id);
 }
 // Test the moderation queue without fabricating a real publisher or external URL.
 const first=db.prepare('SELECT id FROM opportunities ORDER BY id LIMIT 1').get();
 await networkWrite(db,results[0].students[0],'network-report',first.id,{targetType:'opportunity',reason:'other'});
 const tables=['classrooms','classroom_members','class_materials','class_assignments','class_submissions','class_grade_events','class_sessions','discussion_posts','discussion_replies','discussion_votes','opportunities','network_reports','learning_reads','practice_attempts','friendships'];
 const counts=Object.fromEntries(tables.map(t=>[t,db.prepare('SELECT count(*) AS n FROM '+t).get().n]));
 return {accounts,cohorts:results,reviewer,outsider,counts};
}
