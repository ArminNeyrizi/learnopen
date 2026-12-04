SET LOCAL search_path=unipedia,pg_catalog;
CREATE TABLE ontology_tags (
 slug TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('discipline','course')), title TEXT NOT NULL, en TEXT NOT NULL,
 description TEXT NOT NULL, description_en TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'established' CHECK(status IN ('emerging','established','historical')),
 legacy_field TEXT NOT NULL DEFAULT '', legacy_course TEXT NOT NULL DEFAULT '',
 CHECK(legacy_course='' OR legacy_field<>'')
);
CREATE TABLE ontology_aliases (
 tag_slug TEXT NOT NULL REFERENCES ontology_tags(slug), alias TEXT NOT NULL,
 PRIMARY KEY(tag_slug,alias)
);
CREATE TABLE ontology_relations (
 from_slug TEXT NOT NULL REFERENCES ontology_tags(slug), to_slug TEXT NOT NULL REFERENCES ontology_tags(slug),
 predicate TEXT NOT NULL CHECK(predicate IN ('related','used-in','broader','superseded-by','split-into')),
 CHECK(from_slug<>to_slug), PRIMARY KEY(from_slug,to_slug,predicate)
);
CREATE TABLE entry_ontology_tags (
 entry_id INTEGER NOT NULL REFERENCES entries(id), tag_slug TEXT NOT NULL REFERENCES ontology_tags(slug),
 PRIMARY KEY(entry_id,tag_slug)
);
CREATE INDEX ontology_entries_by_tag ON entry_ontology_tags(tag_slug,entry_id);
CREATE TABLE ontology_career_links (
 tag_slug TEXT NOT NULL REFERENCES ontology_tags(slug), entity_type TEXT NOT NULL DEFAULT 'career' CHECK(entity_type='career'), career_slug TEXT NOT NULL,
 PRIMARY KEY(tag_slug,career_slug), FOREIGN KEY(entity_type,career_slug) REFERENCES career_entities(entity_type,entity_slug)
);
CREATE TABLE member_learning_goals (
 user_id INTEGER NOT NULL REFERENCES users(id), path_slug TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'UTC','YYYY-MM-DD HH24:MI:SS'),
 PRIMARY KEY(user_id,path_slug)
);
CREATE TABLE member_skill_checks (
 user_id INTEGER NOT NULL REFERENCES users(id), entity_type TEXT NOT NULL DEFAULT 'skill' CHECK(entity_type='skill'), skill_slug TEXT NOT NULL,
 checked_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'UTC','YYYY-MM-DD HH24:MI:SS'),
 PRIMARY KEY(user_id,skill_slug), FOREIGN KEY(entity_type,skill_slug) REFERENCES career_entities(entity_type,entity_slug)
);
INSERT INTO ontology_tags(slug,kind,title,en,description,description_en,legacy_field,legacy_course) VALUES
('mathematics','discipline','ریاضیات','Mathematics','مفاهیم کمی، ساختار، تغییر و استدلال.','Quantitative reasoning, structure and change.','math',''),
('physics','discipline','فیزیک','Physics','رفتار ماده، انرژی و حرکت.','Matter, energy and motion.','physics',''),
('computer-science','discipline','علوم کامپیوتر','Computer Science','محاسبات، الگوریتم، داده و سیستم‌ها.','Computation, algorithms, data and systems.','computing',''),
('statistics','discipline','آمار و احتمال','Statistics','تحلیل داده و عدم قطعیت.','Data analysis and uncertainty.','statistics',''),
('electrical-engineering','discipline','مهندسی برق','Electrical Engineering','مدار، انرژی، الکترونیک و سیستم‌ها.','Circuits, energy, electronics and systems.','electrical',''),
('computer-engineering','discipline','مهندسی کامپیوتر','Computer Engineering','پیوند سخت‌افزار، محاسبات و نرم‌افزار.','Hardware, computing and software.','',''),
('industrial-engineering','discipline','مهندسی صنایع','Industrial Engineering','تحلیل، بهینه‌سازی و مدیریت سیستم‌ها.','Analysis, optimization and systems management.','',''),
('architecture','discipline','معماری','Architecture','فضا، طراحی، مدل و مستندات.','Space, design, models and documentation.','',''),
('civil-engineering','discipline','مهندسی عمران','Civil Engineering','زیرساخت، ساختمان و مدیریت اجرا.','Infrastructure, buildings and construction.','',''),
('business-management','discipline','مدیریت و کسب‌وکار','Business & Management','تصمیم‌گیری، بازار، منابع و سازمان.','Decisions, markets, resources and organizations.','',''),
('accounting-finance','discipline','حسابداری و مالی','Accounting & Finance','ثبت، گزارش و تحلیل مالی.','Accounting, reporting and financial analysis.','',''),
('visual-communication','discipline','ارتباط تصویری و طراحی','Visual Communication','پیام، رسانه، روایت و طراحی بصری.','Visual design, messaging and media.','',''),
('algorithms','course','الگوریتم‌ها','Algorithms','مبانی طراحی و تحلیل الگوریتم.','Foundations of algorithm design.','computing','Algorithms'),
('data-structures','course','ساختمان داده','Data Structures','ساختارهای داده و مدل‌های گسسته.','Data structures and discrete models.','computing','ساختمان داده'),
('circuits-1','course','مدار الکتریکی ۱','Electric Circuits I','مدار، قوانین کیرشهف، روش‌های تحلیل و پاسخ مدار.','Circuit laws, analysis and response.','electrical','مدار الکتریکی ۱'),
('high-school-math','course','ریاضی دوازدهم','Grade 12 Mathematics','مباحث ریاضی دوره متوسطه.','Secondary mathematics topics.','math','ریاضی دوازدهم'),
('calculus-1','course','ریاضی عمومی ۱','Calculus I','نرخ تغییر، مشتق و کاربردهای پایه.','Rates of change and derivatives.','math','ریاضی عمومی ۱'),
('calculus-2','course','ریاضی عمومی ۲','Calculus II','انتگرال و کاربردهای پایه.','Integration and applications.','math','ریاضی عمومی ۲'),
('physics-1','course','فیزیک پایه ۱','Physics I','حرکت، نیرو و مکانیک مقدماتی.','Introductory mechanics.','physics','فیزیک پایه ۱'),
('intro-probability','course','احتمال مقدماتی','Introductory Probability','احتمال، شرطی و استدلال آماری.','Probability and statistical reasoning.','statistics','احتمال مقدماتی');
INSERT INTO ontology_aliases(tag_slug,alias) VALUES
('mathematics','ریاضی'),
('mathematics','Math'),
('physics','Physical science'),
('computer-science','علوم رایانه'),
('computer-science','CS'),
('computer-science','انفورماتیک'),
('statistics','آمار'),
('statistics','Probability'),
('electrical-engineering','برق'),
('electrical-engineering','EE'),
('computer-engineering','مهندسی رایانه'),
('computer-engineering','CE'),
('industrial-engineering','صنایع'),
('industrial-engineering','OR'),
('architecture','مهندسی معماری'),
('civil-engineering','عمران'),
('civil-engineering','ساختمان'),
('business-management','مدیریت'),
('business-management','مدیریت بازرگانی'),
('business-management','Business'),
('accounting-finance','حسابداری'),
('accounting-finance','مدیریت مالی'),
('accounting-finance','Finance'),
('visual-communication','گرافیک'),
('visual-communication','طراحی گرافیک'),
('algorithms','Algorithms'),
('algorithms','الگوریتم'),
('data-structures','ساختار داده'),
('data-structures','Data structures'),
('circuits-1','مدار ۱'),
('circuits-1','مدار الکتریکی یک'),
('circuits-1','Circuits 1'),
('high-school-math','ریاضی ۱۲'),
('calculus-1','ریاضی ۱'),
('calculus-1','Calculus 1'),
('calculus-2','ریاضی ۲'),
('calculus-2','Calculus 2'),
('physics-1','فیزیک ۱'),
('physics-1','Physics 1'),
('intro-probability','احتمال'),
('intro-probability','Probability theory');
INSERT INTO ontology_relations(from_slug,to_slug,predicate) VALUES
('algorithms','computer-science','used-in'),
('algorithms','computer-engineering','used-in'),
('data-structures','computer-science','used-in'),
('data-structures','computer-engineering','used-in'),
('data-structures','mathematics','related'),
('circuits-1','electrical-engineering','used-in'),
('circuits-1','computer-engineering','related'),
('calculus-1','mathematics','used-in'),
('calculus-2','mathematics','used-in'),
('high-school-math','mathematics','used-in'),
('physics-1','physics','used-in'),
('intro-probability','statistics','used-in'),
('intro-probability','mathematics','related'),
('intro-probability','industrial-engineering','related'),
('computer-science','computer-engineering','related'),
('mathematics','statistics','related'),
('electrical-engineering','computer-engineering','related'),
('industrial-engineering','business-management','related'),
('civil-engineering','architecture','related'),
('accounting-finance','business-management','related');
INSERT INTO ontology_career_links(tag_slug,career_slug) VALUES
('mathematics','mlops'),
('mathematics','devops'),
('mathematics','senior-financial-specialist'),
('physics','construction-execution-engineer'),
('computer-science','devops'),
('computer-science','mlops'),
('computer-science','seo-specialist'),
('statistics','mlops'),
('statistics','digital-marketer'),
('statistics','senior-financial-specialist'),
('statistics','business-development'),
('electrical-engineering','devops'),
('computer-engineering','devops'),
('computer-engineering','mlops'),
('industrial-engineering','project-manager'),
('industrial-engineering','business-development'),
('industrial-engineering','construction-execution-engineer'),
('architecture','architecture-specialist'),
('architecture','construction-execution-engineer'),
('civil-engineering','construction-execution-engineer'),
('civil-engineering','project-manager'),
('business-management','project-manager'),
('business-management','business-development'),
('business-management','salesperson'),
('business-management','office-admin'),
('business-management','digital-marketer'),
('business-management','content-creator'),
('accounting-finance','accountant'),
('accounting-finance','senior-financial-specialist'),
('accounting-finance','office-admin'),
('visual-communication','graphic-designer'),
('visual-communication','video-editor'),
('visual-communication','content-creator'),
('visual-communication','digital-marketer');
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'mathematics' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='آشنایی با نظریهٔ گراف' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='آشنایی با نظریهٔ گراف' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'industrial-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='آشنایی با نظریهٔ گراف' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'electrical-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='آشنایی با نظریهٔ گراف' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'electrical-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='مشتق و نرخ تغییر' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='مشتق و نرخ تغییر' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'physics' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='مشتق و نرخ تغییر' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'industrial-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='مشتق و نرخ تغییر' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'electrical-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='انتگرال معین و مساحت' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'physics' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='انتگرال معین و مساحت' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'civil-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='انتگرال معین و مساحت' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'mathematics' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='احتمال شرطی و قاعدهٔ بیز' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='احتمال شرطی و قاعدهٔ بیز' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-science' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='احتمال شرطی و قاعدهٔ بیز' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'industrial-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='احتمال شرطی و قاعدهٔ بیز' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='Binary search on a sorted array' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='قانون اهم' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'computer-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='قوانین کیرشهف' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'civil-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='قوانین حرکت نیوتن' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO entry_ontology_tags(entry_id,tag_slug) SELECT e.id,'electrical-engineering' FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='article' AND r.title='قوانین حرکت نیوتن' ON CONFLICT(entry_id,tag_slug) DO NOTHING;
INSERT INTO member_learning_goals(user_id,path_slug) SELECT user_id,goal FROM member_preferences WHERE goal<>'' ON CONFLICT(user_id,path_slug) DO NOTHING;
ALTER TABLE unipedia.ontology_tags ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.ontology_tags FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.ontology_tags TO unipedia_web;
CREATE POLICY backend_access ON unipedia.ontology_tags FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.ontology_aliases ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.ontology_aliases FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.ontology_aliases TO unipedia_web;
CREATE POLICY backend_access ON unipedia.ontology_aliases FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.ontology_relations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.ontology_relations FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.ontology_relations TO unipedia_web;
CREATE POLICY backend_access ON unipedia.ontology_relations FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.entry_ontology_tags ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.entry_ontology_tags FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.entry_ontology_tags TO unipedia_web;
CREATE POLICY backend_access ON unipedia.entry_ontology_tags FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.ontology_career_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.ontology_career_links FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.ontology_career_links TO unipedia_web;
CREATE POLICY backend_access ON unipedia.ontology_career_links FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.member_learning_goals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.member_learning_goals FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT,INSERT,DELETE ON TABLE unipedia.member_learning_goals TO unipedia_web;
CREATE POLICY backend_access ON unipedia.member_learning_goals FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.member_skill_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.member_skill_checks FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT,INSERT,DELETE ON TABLE unipedia.member_skill_checks TO unipedia_web;
CREATE POLICY backend_access ON unipedia.member_skill_checks FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
