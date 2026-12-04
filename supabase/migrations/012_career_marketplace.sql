SET LOCAL search_path=unipedia,pg_catalog;
CREATE TABLE career_entities (
 entity_type TEXT NOT NULL CHECK(entity_type IN ('career','skill','competency')),
 entity_slug TEXT NOT NULL, title TEXT NOT NULL, PRIMARY KEY(entity_type,entity_slug)
);
CREATE TABLE opportunity_specs (
 opportunity_id INTEGER PRIMARY KEY REFERENCES opportunities(id),
 responsibilities TEXT NOT NULL DEFAULT '',
 deliverables TEXT NOT NULL DEFAULT '',
 acceptance TEXT NOT NULL DEFAULT '',
 currency TEXT CHECK(currency IS NULL OR currency IN ('IRT','USD','EUR')),
 budget_min INTEGER, budget_max INTEGER, duration_days INTEGER,
 CHECK((currency IS NULL AND budget_min IS NULL AND budget_max IS NULL AND duration_days IS NULL) OR (currency IS NOT NULL AND budget_min IS NOT NULL AND budget_max IS NOT NULL AND duration_days IS NOT NULL AND budget_min BETWEEN 1 AND 2000000000 AND budget_max BETWEEN budget_min AND 2000000000)),
 CHECK(duration_days IS NULL OR duration_days BETWEEN 1 AND 365)
);
CREATE TABLE opportunity_requirements (
 opportunity_id INTEGER NOT NULL REFERENCES opportunities(id),
 entity_type TEXT NOT NULL, entity_slug TEXT NOT NULL,
 priority TEXT NOT NULL CHECK(priority IN ('required','preferred')),
 PRIMARY KEY(opportunity_id,entity_type,entity_slug),
 FOREIGN KEY(entity_type,entity_slug) REFERENCES career_entities(entity_type,entity_slug)
);
CREATE INDEX opportunity_requirements_entity ON opportunity_requirements(entity_type,entity_slug,opportunity_id);
CREATE TABLE project_proposals (
 opportunity_id INTEGER NOT NULL REFERENCES opportunities(id), applicant_id INTEGER NOT NULL REFERENCES users(id),
 amount INTEGER NOT NULL CHECK(amount BETWEEN 1 AND 2000000000),
 duration_days INTEGER NOT NULL CHECK(duration_days BETWEEN 1 AND 365),
 message TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','withdrawn','declined','accepted')),
 created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'UTC','YYYY-MM-DD HH24:MI:SS'),
 PRIMARY KEY(opportunity_id,applicant_id)
);
CREATE UNIQUE INDEX project_one_award ON project_proposals(opportunity_id) WHERE status='accepted';
CREATE INDEX project_proposals_applicant ON project_proposals(applicant_id,opportunity_id);

INSERT INTO career_entities(entity_type,entity_slug,title) VALUES
('career','graphic-designer','گرافیست'),
('career','content-creator','تولیدکننده محتوا'),
('career','seo-specialist','متخصص سئو'),
('career','digital-marketer','دیجیتال مارکتر'),
('career','video-editor','ادیتور ویدیو'),
('career','devops','مهندس DevOps'),
('career','mlops','مهندس MLOps'),
('career','project-manager','مدیر پروژه'),
('career','architecture-specialist','کارشناس معماری'),
('career','accountant','حسابدار'),
('career','salesperson','فروشنده'),
('career','senior-financial-specialist','کارشناس ارشد مالی'),
('career','office-admin','کارمند اداری'),
('career','construction-execution-engineer','مهندس مجری ساختمان'),
('career','business-development','کارشناس توسعه کسب‌وکار'),
('skill','design-foundations','مبانی طراحی بصری'),
('skill','vector-design','طراحی برداری و هویت بصری'),
('skill','image-editing','ویرایش تصویر و خروجی گرافیکی'),
('skill','brief-research','تحقیق مخاطب و بریف'),
('skill','content-writing','نویسندگی و محتوای کاربردی'),
('skill','editorial-planning','تقویم محتوایی و گردش انتشار'),
('skill','search-intent','تحقیق کلیدواژه و نیت جست‌وجو'),
('skill','on-page-seo','سئوی داخلی و معماری محتوا'),
('skill','technical-seo','سئوی فنی و قابلیت کشف'),
('skill','marketing-funnel','قیف بازاریابی و ارزش پیشنهادی'),
('skill','campaign-planning','طراحی کمپین و رسانه'),
('skill','analytics','تحلیل شاخص‌ها و داده'),
('skill','video-story','روایت تصویری و تدوین اولیه'),
('skill','audio-color','صدا، رنگ و زیرنویس'),
('skill','media-delivery','خروجی و کنترل کیفیت رسانه'),
('skill','linux','Linux و خط فرمان'),
('skill','git','Git و کنترل نسخه'),
('skill','networking','HTTP، DNS و شبکه'),
('skill','containers','کانتینر و Docker'),
('skill','cicd','CI/CD و تحویل پیوسته'),
('skill','observability','پایش و قابلیت اطمینان'),
('skill','python-data','Python و آماده‌سازی داده'),
('skill','ml-evaluation','ارزیابی مدل یادگیری ماشین'),
('skill','model-repro','نسخه‌بندی مدل و آزمایش'),
('skill','model-serving','استقرار و پایش مدل'),
('skill','project-scope','تعریف دامنه و WBS'),
('skill','scheduling','زمان‌بندی و وابستگی فعالیت‌ها'),
('skill','risk-control','ریسک، گزارش و کنترل پروژه'),
('skill','architectural-drawing','نقشه‌خوانی و ترسیم معماری'),
('skill','cad-bim','CAD و BIM مقدماتی'),
('skill','space-planning','برنامه‌ریزی فضا و ارائه معماری'),
('skill','spreadsheet','صفحه‌گسترده و Excel'),
('skill','accounting-basics','معادله حسابداری و ثبت دوبل'),
('skill','reconciliation','مغایرت‌گیری و بستن حساب‌ها'),
('skill','financial-statements','صورت‌های مالی و جریان نقد'),
('skill','budgeting','بودجه‌ریزی و پیش‌بینی مالی'),
('skill','financial-analysis','تحلیل مالی و تصمیم‌سازی'),
('skill','financial-controls','کنترل داخلی و گزارش مدیریتی'),
('skill','sales-discovery','نیازسنجی و فروش مشاوره‌ای'),
('skill','sales-pipeline','CRM و قیف فروش'),
('skill','negotiation','مذاکره و ارائه پیشنهاد'),
('skill','computer-basics','مبانی رایانه و مدیریت فایل — ICDL'),
('skill','online-essentials','اینترنت، ایمیل و تقویم — ICDL'),
('skill','documents','واژه‌پردازی Word و اسناد — ICDL'),
('skill','presentations','ارائه PowerPoint — ICDL'),
('skill','databases','مبانی پایگاه داده و Access — ICDL تکمیلی'),
('skill','digital-security','امنیت دیجیتال و حفاظت داده — ICDL'),
('skill','teamwork','همکاری دیجیتال و مدیریت فایل مشترک — ICDL'),
('skill','ai-literacy','سواد هوش مصنوعی در محیط کار — ICDL'),
('skill','office-workflow','مکاتبات و گردش کار اداری'),
('skill','construction-docs','نقشه‌خوانی و مستندات اجرایی ساختمان'),
('skill','construction-planning','برنامه‌ریزی اجرا و متره مقدماتی'),
('skill','construction-quality','کنترل کیفیت و ایمنی کارگاه'),
('skill','market-research','تحقیق بازار و بخش‌بندی'),
('skill','business-model','مدل کسب‌وکار و اقتصاد واحد'),
('skill','partnerships','توسعه شراکت و اعتبارسنجی فرصت'),
('competency','graphic-designer-identity','طراحی هویت بصری منسجم'),
('competency','graphic-designer-delivery','تحویل دارایی گرافیکی'),
('competency','content-creator-editorial','تولید محتوای مستند'),
('competency','content-creator-calendar','مدیریت برنامه محتوایی'),
('competency','seo-specialist-audit','ممیزی و اولویت‌بندی سئو'),
('competency','seo-specialist-strategy','استراتژی محتوای جست‌وجو'),
('competency','digital-marketer-campaign','طراحی کمپین هدفمند'),
('competency','digital-marketer-measurement','تحلیل عملکرد کمپین'),
('competency','video-editor-edit','تدوین روایت تصویری'),
('competency','video-editor-export','تحویل نسخه‌های رسانه'),
('competency','devops-delivery','تحویل قابل بازتولید نرم‌افزار'),
('competency','devops-operations','عملیات قابل اتکا'),
('competency','mlops-repro','بازتولید آزمایش مدل'),
('competency','mlops-serving','استقرار و پایش مدل'),
('competency','project-manager-plan','طراحی برنامه پروژه'),
('competency','project-manager-control','کنترل و گزارش پروژه'),
('competency','architecture-specialist-draw','تولید نقشه و مدل هماهنگ'),
('competency','architecture-specialist-space','ارائه گزینه فضایی'),
('competency','accountant-ledger','ثبت و تراز حساب‌ها'),
('competency','accountant-close','مغایرت‌گیری و گزارش'),
('competency','salesperson-conversation','فروش مشاوره‌ای'),
('competency','salesperson-pipeline','پیگیری منظم فرصت‌ها'),
('competency','senior-financial-specialist-forecast','مدل‌سازی بودجه و سناریو'),
('competency','senior-financial-specialist-control','تحلیل و کنترل مدیریتی'),
('competency','office-admin-office-digital','کار با ابزارهای دیجیتال اداری'),
('competency','office-admin-coordination','هماهنگی امن امور اداری'),
('competency','construction-execution-engineer-planning','برنامه‌ریزی و مستندسازی اجرا'),
('competency','construction-execution-engineer-quality','کنترل کیفیت و ایمنی مستند'),
('competency','business-development-market','تحلیل فرصت بازار'),
('competency','business-development-deal','طراحی همکاری قابل اعتبارسنجی');
ALTER TABLE unipedia.career_entities ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.career_entities FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT ON TABLE unipedia.career_entities TO unipedia_web;
CREATE POLICY backend_access ON unipedia.career_entities FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.opportunity_specs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.opportunity_specs FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT,INSERT ON TABLE unipedia.opportunity_specs TO unipedia_web;
CREATE POLICY backend_access ON unipedia.opportunity_specs FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.opportunity_requirements ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.opportunity_requirements FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT,INSERT ON TABLE unipedia.opportunity_requirements TO unipedia_web;
CREATE POLICY backend_access ON unipedia.opportunity_requirements FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
ALTER TABLE unipedia.project_proposals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.project_proposals FROM PUBLIC,anon,authenticated,unipedia_web;
GRANT SELECT,INSERT,UPDATE ON TABLE unipedia.project_proposals TO unipedia_web;
CREATE POLICY backend_access ON unipedia.project_proposals FOR ALL TO unipedia_web USING(true) WITH CHECK(true);
