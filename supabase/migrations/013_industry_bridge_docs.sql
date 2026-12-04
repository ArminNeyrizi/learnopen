SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,2);
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'industry-bridge','اکوسیستم دانش/افراد و سازمان‌ها',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'Industry Bridge — مسیر شغلی، مهارت، شایستگی و پروژه','اتصال نیاز واقعی صنعت به مسیر یادگیری و دانش مرجع، نمونه‌های تمرینی و بازار پروژه‌های دارای پیشنهاد خصوصی.','## تصمیم محصول

[[doc:knowledge|دانش مشترک]]، [[app:paths|مسیرهای یادگیری]]، مهارت و شایستگی باید به نیاز صنعت متصل شوند. آگهی صرفاً مجموعه کلمات کلیدی نیست. کارفرما می‌تواند موجودیت‌های استاندارد یونی‌پدیا را برای وظایف شغلی یا پروژه انتخاب کند و دانشجو مستقیماً درسنامه، پیش‌نیاز، تمرین و شاهد عملی را بیابد. علم و مهارت مشترک در چند مسیر بازاستفاده می‌شوند.

| موجودیت | تعریف |
| --- | --- |
| Concept | مفهوم علمی مرجع، نسخه و منبع |
| Career Path | نمای آموزشی نقش حرفه‌ای، وظایف و سرفصل |
| Skill | توانایی انجام فعالیت مشخص، با درسنامه، مثال، تمرین و پیش‌نیاز |
| Competency | توان به‌کارگیری ترکیبی مهارت‌ها و شاهد عملی قابل بررسی |
| Opportunity | نیاز واقعی ناشر با مسئولیت و نیازمندی |
| Freelance Project | دامنه کار، بودجه، زمان، تحویل‌دادنی، معیار پذیرش و پیشنهاد مجری |

## MVP کاتالوگ

۱۵ مسیر شغلی، ۵۶ مهارت یکتا، ۳۰ شایستگی و ۳۰ نمونه آموزشی (۱۵ شرح شغل و ۱۵ پروژه تمرینی). مسیرها: [[app:path/graphic-designer|گرافیست]]، [[app:path/content-creator|تولید محتوا]]، [[app:path/seo-specialist|سئو]]، [[app:path/digital-marketer|بازاریابی دیجیتال]]، [[app:path/video-editor|ادیت ویدیو]]، [[app:path/devops|DevOps]]، [[app:path/mlops|MLOps]]، [[app:path/project-manager|مدیریت پروژه]]، [[app:path/architecture-specialist|معماری]]، [[app:path/accountant|حسابداری]]، [[app:path/salesperson|فروش]]، [[app:path/senior-financial-specialist|مالی ارشد]]، [[app:path/office-admin|امور اداری و ICDL]]، [[app:path/construction-execution-engineer|اجرای ساختمان]] و [[app:path/business-development|توسعه کسب‌وکار]].

درسنامه‌ها کوتاه، فارسی، همراه مثال و تمرین مستقل‌اند. بازبینی مستقل تخصصی و محتوای کامل دوره هنوز انجام نشده است. ICDL از [ماژول‌ها و پروفایل‌های رسمی](https://icdl.org/icdl-modules-programs/) الهام می‌گیرد و شامل رایانه، اینترنت، اسناد، صفحه گسترده، ارائه، امنیت، همکاری، سواد AI و پایگاه داده تکمیلی است؛ مدرک رسمی صادر نمی‌کند. محتوای تخصص‌های دارای الزامات قانونی به آموزش مقدماتی محدود است.

## گردش کارفرما و دانشجو

کارفرما نوع آگهی، شرح واقعی نیاز، وظایف و مسیر مرتبط را وارد می‌کند. مهارت‌های الزامی/ترجیحی و شایستگی‌های الزامی از کاتالوگ قابل انتخاب‌اند. ابزارهای آزاد تکمیلی نیز می‌توانند ثبت شوند. فیلتر مسیر و مهارت و شایستگی و پیوند به صفحات آموزشی با شناسه پایدار انجام می‌شود. از صفحه هر مهارت و مسیر نیز می‌توان فرصت‌های مرتبط را یافت. هیچ درصد ساختگی آمادگی شغلی نشان داده نمی‌شود؛ مطالعه و خودارزیابی معادل تأیید صلاحیت نیست.

## بازار پروژه

[[app:projects|بازار پروژه‌ها]] با الهام از بازار فریلنسری: پروژه واقعی با بودجه بازه‌ای در واحد مشخص، مدت، خروجی و معیار پذیرش منتشر می‌شود. مجری قیمت، مدت و توضیح روش و شواهد را به صورت پیشنهاد خصوصی ثبت یا به‌روزرسانی می‌کند؛ می‌تواند پیشنهاد در انتظار را پس بگیرد. کارفرمای صاحب پروژه پیشنهادها را می‌بیند و می‌پذیرد یا رد می‌کند. یک پذیرش مجاز، سایر پیشنهادهای در انتظار را رد و آگهی را می‌بندد. پیشنهادهای دیگر در صفحه عمومی یا payload متقاضیان افشا نمی‌شوند. بودجه یک بازه پیشنهادی است، نه پرداخت واقعی؛ قرارداد، escrow، کارمزد، تحویل مرحله‌ای، اختلاف و ضمانت در این MVP نیستند.

نمونه‌های آموزشی به‌وضوح غیرواقعی‌اند و در تب مستقل از آگهی‌های واقعی عرضه می‌شوند؛ هیچ درخواست، پیشنهاد قیمت یا کارفرمای ساختگی در فید واقعی ندارند. الگوی نمونه فقط ساختار فرم واقعی را آماده می‌کند و ناشر باید مشروعیت فرصت را تصدیق کند. فرصت‌های قدیمی بدون مشخصات پروژه قابل پیشنهاد داخلی نیستند.

## معماری و حریم خصوصی

کاتالوگ اولیه با شناسه پایدار در نسخه کد مدیریت می‌شود؛ جدول career_entities شناسه‌های مسیر، مهارت و شایستگی را ثبت می‌کند. opportunity_requirements با کلید خارجی و نوع و اولویت، نیازمندی را به آگهی وصل می‌کند. opportunity_specs شرح وظایف و شرایط پروژه را نگه می‌دارد. project_proposals پیشنهاد خصوصی را نگه می‌دارد و قید یکتای پذیرش از انتخاب دو مجری جلوگیری می‌کند. سرور مجوز و عضویت/مسدودسازی را بررسی می‌کند. RLS و عدم دسترسی مستقیم نقش‌های عمومی حفظ می‌شود. چهار جدول جدید به محیط اصلی و اسکیمای آزمایشی اضافه می‌شوند. هیچ نمره، فایل تکلیف یا پیشرفت خصوصی در انتخاب کارفرما افشا نمی‌شود.

## تجربه و گام بعد

[[doc:ux-first|UX First]]: انتخاب موجودیت از فهرست جست‌وجوپذیر و مرتبط، صفحات مهارت مستقل، نمونه روشن، حالت خالی راهنما و مسیر کوتاه برای بازگشت از فرصت به یادگیری. سنجش کار واقعی کارفرما، مجری و دانشجو با مشاهده و پایلوت لازم است. در مراحل بعد: ثبت شواهد با اختیار کاربر، معیار ارزیابی، بررسی معتبر، مسیر تطبیقی مبتنی بر پیش‌نیاز، شکاف مهارت (بدون حکم قطعی توانایی)، پروفایل سازمانی تأییدشده، پروژه‌های چندمرحله‌ای، و API عمومی برای شناسه‌های مهارت.

## مطالعه مرتبط

- [[doc:opportunities|فرصت‌های حرفه‌ای]]
- [[doc:knowledge|دانش و یادگیری]]
- [[doc:professional-profile|پروفایل حرفه‌ای]]
- [[doc:recommendations|یادگیری تطبیقی]]
- [[doc:roadmap|نقشه راه]]
- [[app:skills|کتابخانه مهارت‌ها]]
- [[app:projects|بازار پروژه‌ها]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='industry-bridge'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## اتصال صنعت به یادگیری و بازار پروژه‌ها

[[doc:industry-bridge|Industry Bridge]]: کارفرما مسیر شغلی، مهارت‌های الزامی و ترجیحی و شایستگی را از کاتالوگ انتخاب می‌کند. نیازمندی‌ها به درسنامه‌ها و تمرین‌ها پیوند دارند. [[app:projects|پروژه‌ها]] دارای بودجه، مدت، خروجی و معیار پذیرش و پیشنهاد خصوصی مجریان‌اند؛ پرداخت، قرارداد و اختلاف خارج از MVP. ۱۵ شرح شغل و ۱۵ پروژه تمرینی در بخش نمونه آموزشی جدا از آگهی واقعی قرار دارند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='opportunities' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## اتصال صنعت به یادگیری و بازار پروژه‌ها%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## اتصال مهارت و شایستگی به صنعت

[[doc:industry-bridge|Industry Bridge]] یک لایه کاربرد دانش اضافه می‌کند: مهارت یکتا و قابل استفاده مجدد در مسیرهای شغلی، شایستگی متشکل از چند مهارت با شاهد عملی، و نیازمندی واقعی فرصت یا پروژه. [[app:skills|کتابخانه مهارت‌ها]] دارای درسنامه، مثال، تمرین، معیار خودارزیابی و پیش‌نیاز است. این محتوا مقدماتی است و اعتبارنامه یا گواهی حرفه‌ای نیست.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='knowledge' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## اتصال مهارت و شایستگی به صنعت%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## پیوند حرفه‌ای با شایستگی

[[doc:industry-bridge|مدل شایستگی]] تعریف توان انجام کار را از تگ آزاد جدا می‌کند. مسیر و شایستگی قابل مرور و پیوند به فرصت هستند؛ اعتبارسنجی شواهد شخصی و تأیید سازمانی آینده است. هیچ ادعای تسلط از مطالعه یا نمره خصوصی استخراج یا به کارفرما منتقل نمی‌شود.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='professional-profile' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## پیوند حرفه‌ای با شایستگی%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Career & Project Marketplace

کاتالوگ نسخه‌دار کد و ۱۰۱ شناسه پایگاه داده: ۱۵ مسیر، ۵۶ مهارت و ۳۰ شایستگی. چهار جدول career_entities، opportunity_specs، opportunity_requirements و project_proposals در مهاجرت 012 ایجاد می‌شوند. نیازمندی دارای FK به نوع و شناسه موجودیت، پیشنهاد خصوصی دارای مجوز فرد/مالک و قید یکتای پذیرش است؛ RLS و backend-only grants. نمونه‌ها در کاتالوگ عمومی با نشان آموزشی جدا از آگهی واقعی‌اند. [[doc:industry-bridge|شرح معماری و گردش کار]].'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='architecture' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Career & Project Marketplace%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## PD-022 — Industry Bridge

[[doc:industry-bridge|پیوند دانشگاه، آموزش و صنعت]]: ۱۵ مسیر شغلی، ۵۶ مهارت و ۳۰ شایستگی، ۱۵ شرح شغل نمونه، ۱۵ پروژه تمرینی؛ بازار پروژه با شرایط ساختاریافته، پیشنهاد خصوصی و انتخاب یک مجری در نسخه MVP. تکمیل و بازبینی درسنامه، مهارت‌های پیشرفته، شواهد و ارزیابی معتبر، سازمان تأییدشده، پرداخت/تحویل و حل اختلاف در مراحل آینده. هیچ نمونه آموزشی به‌عنوان شغل واقعی نمایش داده نمی‌شود.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%PD-022%')
ON CONFLICT(document_id,version) DO NOTHING;