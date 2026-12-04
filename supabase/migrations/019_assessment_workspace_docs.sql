SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,2);
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'assessment-workspace','دانش و یادگیری/ارزیابی و آزمون',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'Assessment Workspace — آزمون، مرور و ابزار مؤلف','گردش کار آزمون تمرینی، دفترچه اشتباهات، منشأ سؤال، Issue Tracking و دیاگرام برداری.','## محدوده نسخه

[[app:questions|بانک سؤال]] با فیلتر رشته، درس، مبحث، سطح، نوع، زبان، سال، منبع و track (عمومی، دانشگاه، سراسری، ارشد). سؤالات تأییدشده فقط یک هویت مرجع دارند؛ شناسنامه در question_sources به نسخه سؤال متصل است. منبع اظهارشده الزاماً منبع احراز‌شده نیست. مرورگر کاربر کلید و پاسخ را در آزمون شخصی قبل از ارسال دریافت نمی‌کند؛ با این حال بانک سؤال عمومی است و آزمون شخصی کنترل تقلب ندارد.

[[app:assessments|آزمون شخصی]]: حداکثر ۳۰ تست منتشرشده، ۱ تا ۱۸۰ دقیقه، فیلتر و انتخاب تصادفی، نسخه پین‌شده، ذخیره پاسخ سمت سرور، مهلت سمت سرور، ارسال پاسخ‌های ذخیره‌شده پس از انقضا. بعد از ارسال، درست/غلط/نزده، درصد خام و گزارش موضوعی و پاسخ تشریحی. کارنامه از نسخه آزمون محاسبه می‌شود، نه نسخه تازه مقاله. ثبت تلاش در مرور فقط وقتی نسخه هنوز جاری است و کاربر نویسنده سؤال نیست. عدم امکان رتبه/تراز ملی و آزمون هماهنگ هنوز از محدودیت‌های نسخه است.

## تمرین و مرور

[[app:review-questions|دفترچه اشتباهات]] خصوصی است. practice_attempts اولین تلاش را برای XP حفظ می‌کند. practice_review تلاش‌های تکراری، آخرین پاسخ، شمار خطا، حداقل یک پاسخ درست و موعد مرور را ذخیره می‌کند. سؤال غلط فوراً در صف؛ بعد از درست، ۱، ۳، ۷، ۱۴ روز. پاسخ درست زودهنگام فاصله را جلو نمی‌اندازد؛ پاسخ غلط و نسخه جدید نیازمند مرور است. سابقه غلط حتی پس از اصلاح باقی می‌ماند. پروفایل مالک و داشبورد آمار تعداد سؤال حل‌شده، تمرین‌شده، نیازمند اصلاح و موعد مرور را نشان می‌دهند. XP به تکرار پاسخ تعلق نمی‌گیرد و آمار خصوصی به کارفرما یا عموم افشا نمی‌شود.

## Issue Tracking

[[app:issues|ایرادها و درخواست‌ها]] عمومی با شناسه، برچسب علمی/پاسخ/شکل/محتوا/باگ/قابلیت، نسخه مورد گزارش، گفت‌وگو، مسئول (بازبین)، وضعیت باز/درحال رسیدگی/حل‌شده/بسته، تاریخچه اقدام، پنهان‌سازی مدیریت. بستن Issue نسخه سؤال را خودکار تغییر نمی‌دهد؛ اصلاح علمی نیازمند بازبینی مستقل است. اطلاعات خصوصی یا امنیتی نباید در این بخش منتشر شود. گزارش‌های خصوصی موجود حفظ شده‌اند.

## دیاگرام علمی و چاپ

[[app:diagram|کارگاه طراحی مدار]] از DSL ساختاریافته با سیم، مقاومت، منبع مستقل/وابسته، خازن، سلف، گره، زمین و برچسب استفاده می‌کند. مختصات و مقدار قابل ویرایش، پیش‌نمایش، کپی بلوک Markdown، دریافت SVG و چاپ. renderer فقط عناصر مجاز و مختصات محدود را تولید و متن را escape می‌کند؛ SVG/HTML دلخواه اجرا نمی‌شود. ابزار شبیه‌ساز یا اعتبارسنج توپولوژی نیست؛ بازبینی اتصالات و جهت‌ها لازم است. چاپ آزمون برگه برداری سؤال و گزینه، و پس از ارسال پاسخنامه را نشان می‌دهد. آزمون بصری چاپ واقعی و انواع دیگر دیاگرام و ویرایش Drag-and-drop آینده هستند.

## ورود دسته‌ای

[[app:question-import|ورود گروهی سؤال]]: CSV UTF-8/TSV کپی از Excel، قالب دانلودشدنی، پیش‌نمایش، حداکثر ۲۰ ردیف در بسته، اعتبارسنجی سمت سرور، تمام یا هیچ، کنترل تکرار متن و هویت اظهارشده سؤال رسمی، شناسنامه نسخه، حقوق بازنشر الزامی. درج در pending با review event؛ بازبین مستقل لازم است. تغییر اساسی نسخه در بازفرستادن، شناسنامه قبلی را حذف می‌کند تا منشأ مجدداً بررسی شود. XLSX بومی، QTI، OCR، بازبینی دسته‌ای و ورود انبوه آرشیو رسمی هنوز توسعه نیافته‌اند.

## مدار ۱

[[app:course/circuits-1|مدار ۱]] شامل ۲۸ مقاله و ۷۸ سؤال در زمان انتشار، ۳۸ تست؛ ۶ درسنامه و ۳۴ تست جدید تألیفی و هشت مطلب دارای شکل برداری. موضوعات ابرگره، ابرمش، توپولوژی، غیرخطی، تبدیل منبع و منابع وابسته. محتوای پایلوت به‌عنوان نمونه معرفی می‌شود و بازبینی مستقل تخصصی لازم است. فایل خصوصی دانشگاهی و سؤال رسمی ۱۴۰۵ به عنوان سؤال واقعی وارد نشده است.

[[doc:assessment-strategy|راهبرد و اولویت‌ها]]، [[doc:assessment-competitors|رقبا]]، [[doc:ux-first|UX First]].' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessment-workspace'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## انتشار MVP فضای ارزیابی

[[doc:assessment-workspace|Assessment Workspace]]: تمرین زمان‌دار شخصی، کارنامه خام و موضوعی، مرور خصوصی اشتباهات، پروفایل مالک، شناسنامه سؤال، فیلترهای بانک، Issue Tracking، کارگاه مدار و CSV/TSV با بازبینی. مدار ۱ با ۶ درسنامه و ۳۴ تست جدید تألیفی توسعه یافت. آزمون هماهنگ دو هفته‌ای، تراز معتبر و پوشش کامل دفترچه‌های ۱۴۰۵ سراسری/ارشد همچنان اولویت بالای بعدی‌اند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessment-strategy' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## انتشار MVP فضای ارزیابی%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Assessment Workspace MVP

[[doc:assessment-workspace|گردش کار آزمون و مرور]]: آزمون شخصی زمان‌دار و نسخه پین‌شده، پاسخ ذخیره‌شده، درصد و تحلیل موضوعی، دفترچه غلط‌ها و مرور، شناسنامه، ورود CSV/TSV pending، Issue و دیاگرام SVG. تراز ملی و آزمون هماهنگ پیاده‌سازی نشده‌اند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessments' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Assessment Workspace MVP%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Assessment Workspace

مهاجرت 018 هفت جدول practice_review، practice_tests، practice_test_items، knowledge_issues، knowledge_issue_comments، knowledge_issue_events و question_sources را اضافه می‌کند. برنامه و پاسخ آزمون مالک‌محور؛ RLS و backend-only access. first attempt و XP حفظ، مرور جدا. منشأ سؤال در نسخه، Issue نسخه‌دار؛ import atomic و pending. renderer دیاگرام فقط DSL معتبر. [[doc:assessment-workspace|شرح قابلیت و محدودیت]].'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='architecture' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Assessment Workspace%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## PD-026 — MVP آزمون، مرور و کیفیت محتوا

[[doc:assessment-workspace|Assessment Workspace]]: بانک سؤال چندوجهی، آزمون شخصی، کارنامه و مرور، Issue Tracking، SVG و CSV/TSV. اولویت P0 بعدی ورود مجاز و کامل کنکور ۱۴۰۵ سراسری و ارشد با پاسخ مستقل؛ P1 آزمون هماهنگ، تراز کالیبره و داشبورد جامعه آماری، چاپ آزمون حرفه‌ای و بازبینی دسته‌ای.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## PD-026 — MVP آزمون، مرور و کیفیت محتوا%')
ON CONFLICT(document_id,version) DO NOTHING;