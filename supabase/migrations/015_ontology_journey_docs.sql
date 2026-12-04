SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,2);
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'dynamic-ontology','دانش و یادگیری/معماری اطلاعات',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'Dynamic Ontology — طبقه‌بندی پویا و چندوجهی','رشته، شغل و درس نماهای انسانی و متغیر یک شبکه دانش‌اند؛ شناسه پایدار، نام‌های جایگزین و روابط چندبه‌چند.','## اصل بنیادین: دانش مستقل از دسته‌بندی

رشته‌های آکادمیک، عناوین شغلی، تخصص‌ها و صنایع دسته‌بندی‌های انسانی‌اند که با تحول علم، فناوری، آموزش و بازار کار شکل می‌گیرند و تغییر می‌کنند. نباید دانش به مالکیت یک رشته یا عنوان شغلی درآید. یک مفهوم مرجع می‌تواند از چندین زمینه کشف و در چندین مسیر به کار رود. تغییر نام، ادغام، انشعاب یا تاریخی شدن دسته‌بندی نباید هویت، تاریخچه یا ارجاعات دانش را از بین ببرد.

| اصل | کاربرد |
| --- | --- |
| Knowledge First | هویت مفهوم مستقل از برچسب‌های سازمان‌دهی است. |
| Dynamic Classification | دسته‌بندی‌ها با زمان تغییر می‌کنند؛ شناسه پایدار و تاریخچه لازم است. |
| Many-to-Many | مقاله، رشته، درس، شغل، مهارت، پروژه و مسیر می‌توانند چند ارتباط داشته باشند. |
| Semantic Relations | رابطه مرتبط، کاربرد، اعم، پیش‌نیاز، جایگزینی و انشعاب معنای متفاوت دارند. |
| Names and aliases | نام فارسی/انگلیسی و نام جست‌وجوی جایگزین به یک شناسه اشاره می‌کنند؛ مترادف واقعی باید از اصطلاح مرتبط تفکیک شود. |
| UX First | شبکه پیچیده باید به فیلتر، کارت، پیوند و مسیر قابل فهم تبدیل شود. |

## مرز موجودیت‌ها

Concept هویت علمی مرجع، Discipline برچسب حوزه علمی، Course نمای درسی، Occupation نقش حرفه‌ای، Skill توان انجام یک فعالیت، Competency توان تحقق نتیجه با شواهد، Learning Path برنامه مرتب برای هدف یادگیری است. رشته و شغل در رابط مثل تگ عمل می‌کنند ولی برنامه آموزشی صرفاً تگ نیست؛ ترتیب، محتوا و هدف دارد. داشتن برچسب حرفه‌ای به معنی اثبات شایستگی فرد نیست.

## پیاده‌سازی MVP

- ۱۲ برچسب رشته و ۸ درس دارای محتوای مرجع، ۴۱ نام جست‌وجوی جایگزین، ۲۰ ارتباط میان برچسب‌ها و ۳۴ پیوند رشته به نقش حرفه‌ای، با روابط چندبه‌چند به محتوای منتشرشده.
- برای رشته‌ها و درس‌ها شناسه پایدار، نوع، نام، توضیح، وضعیت emerging/established/historical، alias و رابطه typed در ontology_tags، ontology_aliases، ontology_relations، entry_ontology_tags و ontology_career_links ثبت شده‌اند.
- نقش حرفه‌ای، مهارت و شایستگی شناسه‌های قبلی career_entities را حفظ می‌کنند؛ ایجاد هویت موازی ممنوع. در فرم آگهی/پروژه تا ۸ نقش حرفه‌ای انتخاب می‌شود، و مهارت و شایستگی از اجتماع کاتالوگ انتخاب می‌شود.
- نگاشت دسته قدیمی field/course برای محتوای منتشرشده و جدید مطابق همان دسته حفظ می‌شود. طبقه‌بندی تکمیلی به شناسه entry پیوند می‌خورد و محتوای تکراری ایجاد نمی‌کند. درس تازه خارج از رجیستری از مسیر قدیمی قابل مشاهده است تا طبقه‌بندی آن بازبینی شود.
- فیلتر چندوجهی: OR درون گروه رشته یا درس؛ AND میان گروه‌ها. شمارش بر اساس شناسه مطلب منتشرشده است و تعداد چند رشته ممکن است هم‌پوشانی داشته باشد.
- مثال [[آشنایی با نظریهٔ گراف]] از [[app:tag/computer-science|علوم کامپیوتر]]، [[app:tag/mathematics|ریاضیات]]، [[app:tag/industrial-engineering|مهندسی صنایع]] و [[app:tag/electrical-engineering|مهندسی برق]] قابل کشف است.

## حاکمیت و چرخه حیات

در نسخه کامل، پیشنهاد ایجاد/تغییر برچسب، بازبینی تخصصی، تاریخچه نام و روابط، سیاست مترادف، ادغام با ارجاع پایدار، انشعاب، جایگزینی، و حفظ تگ تاریخی لازم است. مدل رابطه پایه از وضعیت تاریخی و روابط superseded-by و split-into پشتیبانی می‌کند، ولی گردش کار ویرایش/ادغام/انشعاب و مهاجرت خودکار روابط هنوز پیاده‌سازی نشده است. هم‌اکنون رجیستری اولیه با migration و کاتالوگ کنترل‌شده نگهداری می‌شود. روابط پیشنهادی علمی یا حرفه‌ای معادل سرفصل مصوب یا پیش‌نیاز رسمی نیستند.

## تجربه کاربر

[[app:subjects|کاوش دانش]] دارای جست‌وجوی فارسی/انگلیسی و alias، تفکیک رشته/درس، حالت دارای محتوا، فیلتر چندگانه، صفحه مستقل برچسب با تعداد مقاله/سؤال، مباحث و مسیرهای مرتبط است. صفحه مطلب نیز برچسب‌های مربوط را نشان می‌دهد. معیار تجربه کاربری در [[doc:learning-journey|مسیر آینده و برنامه یادگیری]] و [[doc:ux-first|UX First]] تعریف می‌شود.

## مسیر توسعه

در مراحل بعد یک مدل مدیریت‌شده برای نام‌ها و چرخه حیات همه انواع موجودیت‌ها، روابط با منشأ و اعتبار، پیوندهای پروفایل/سازمان/پژوهش، ویرایش تحت حاکمیت، گراف پیش‌نیاز واقعی و API پایدار ایجاد می‌شود. استفاده از گراف به معنی نیاز فوری به پایگاه گراف جداگانه نیست؛ مدل رابطه‌ای MVP کفایت می‌کند.' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='dynamic-ontology'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'learning-journey','دانش و یادگیری/تجربه یادگیرنده',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'Learning Journey — کشف مسیر آینده و برنامه شخصی','مدیریت ابهام در آینده تحصیلی و حرفه‌ای، مقایسه مسیرها، انتخاب چند هدف، و رسیدن به قدم عملی بعدی.','## مسئله اصلی کاربر

یکی از مشکلات بنیادی دانشجو، هنرجو و فرد در حال تغییر شغل، پیدا کردن مسیر مناسب، شناخت ارتباط دانشگاه با صنعت و مدیریت آینده تحصیلی و حرفه‌ای است. فهرست طولانی درس‌ها یا شغل‌ها به‌تنهایی این مشکل را حل نمی‌کند. یونی‌پدیا باید به فرد کمک کند بداند چه گزینه‌هایی دارد، هر گزینه مستلزم چه یادگیری است، چه چیزی مشترک است و قدم بعدی چیست. این تجربه از اولویت‌های محصول است و طبق [[doc:ux-first|UX First]] به اندازه قابلیت‌های فنی اهمیت دارد.

## سفر یادگیرنده

| مرحله | کار کاربر | تجربه مورد انتظار |
| --- | --- | --- |
| کشف | هنوز مطمئن نیستم، هدف تحصیلی یا هدف شغلی دارم | جست‌وجو، فیلتر حوزه و زبان، کارت واضح و بدون اجبار به تصمیم قطعی |
| شناخت | هر مسیر به چه دانش، مهارت و کاری منتهی می‌شود؟ | صفحه مسیر، مراحل، محتوای آماده/برنامه‌ریزی، شایستگی و نمونه عملی |
| مقایسه | کدام مسیرها هم‌پوشان یا متفاوت‌اند؟ | مقایسه ۲ یا ۳ مسیر بر اساس واحدهای مشترک واقعی، پوشش محتوا و تفاوت‌ها |
| برنامه | چند علاقه را دنبال می‌کنم و یک هدف فعلی دارم | برنامه خصوصی با چند مسیر ذخیره‌شده و یک هدف اصلی قابل تغییر |
| اقدام | امروز چه کار کنم؟ | قدم پیشنهادی در میان درس‌های موجود، با تقدم پیش‌نیاز مهارتی شناخته‌شده |
| بازنگری | آیا مسیر مناسب من است؟ | ثبت مطالعه و تمرین، اصلاح هدف و مرور مسیرهای دیگر بدون حذف دانش قبلی |

## MVP در کد

[[app:paths|مسیر آینده من]] شامل ۲۸ مسیر (۱۲ دانشگاهی/علمی و ۱۶ حرفه‌ای)، تب کشف و مقایسه و برنامه من، جست‌وجو بر نام، حوزه، نام جایگزین و مهارت، فیلتر نوع و حوزه، وضعیت محتوای موجود و برنامه توسعه است. مسیر دانشگاهی نقشه مقدماتی است، نه برنامه رسمی دانشگاه یا تضمین اشتغال. مهارت‌های کاربردی مکمل به‌طور جداگانه برچسب می‌خورند. از [[app:subjects|کاوش دانش]] به مسیرها و از مسیر به برچسب رشته و درس می‌توان رفت.

کاربر واردشده می‌تواند حداکثر ۲۰ مسیر ذخیره کند، یکی را هدف اصلی قرار دهد و بدون تغییر تنظیمات اشتراک امتیاز و شخصی‌سازی آن را تغییر دهد. member_learning_goals رابطه خصوصی چندبه‌چند فرد/مسیر را نگه می‌دارد. member_skill_checks یک علامت خودارزیابی خصوصی به ازای شناسه مهارت دارد؛ اگر Git در چند مسیر باشد، ثبت یک‌باره آن در همه مسیرهای مرتبط منعکس می‌شود. مطالعه مقاله از learning_reads استفاده می‌کند. مسیرهای برنامه‌ریزی‌شده یا فاقد محتوا در مخرج پوشش درس موجود حساب نمی‌شوند. هیچ درصد تسلط، آمادگی شغلی یا احتمال استخدام استنباط نمی‌شود.

مقایسه از شناسه واقعی مقاله یا مهارت استفاده می‌کند، نه تشابه لفظی. قدم بعدی یک قاعده ساده است: نخستین واحد موجود ثبت‌نشده، با توجه به پیش‌نیاز مهارت در مجموعه مسیر. ارتباط با [[app:adaptive|مرور تطبیقی]] وجود دارد ولی برنامه شخصی موتور پیشرفته سازگاری یا مشاوره شغلی نیست.

## معیار موفقیت و آزمون

- فرد بدون شناخت نام شغل بتواند از علاقه و مهارت یا حوزه علمی به گزینه مرتبط برسد.
- فرد بتواند مسیر دانشگاهی و حرفه‌ای را تشخیص دهد، اطلاعات موجود/ناقص را ببیند و دو یا سه مسیر را مقایسه کند.
- ذخیره دو مسیر، تغییر هدف اصلی و ثبت یک مهارت مشترک در هر دو مسیر نتیجه سازگار بدهد.
- هیچ برنامه، خودارزیابی یا نمره خصوصی بدون مجوز برای فرد دیگر/کارفرما نمایش داده نشود.
- مسیر موفق روی موبایل، فارسی/انگلیسی، صفحه‌کلید، حالت خالی و خطا قابل استفاده باشد.

شاخص‌های پیشنهادی: موفقیت کار در یافتن مسیر، زمان رسیدن به گزینه معنادار، نرخ مقایسه به اقدام آموزشی، زمان تا اولین واحد کامل‌شده، بازگشت به برنامه شخصی، احساس وضوح تصمیم و دلایل ترک مسیر. این شاخص‌ها باید در پایلوت با کاربران واقعی و حفظ حریم خصوصی اعتبارسنجی شوند؛ هنوز خط پایه و هدف عددی نداریم.

## توسعه بعدی

ارزیابی علایق و اهداف اختیاری، چند سناریوی برنامه هفتگی، مدیریت زمان و اولویت، وابستگی‌های واقعی دانش، مرور فاصله‌دار، شواهد پروژه و بازخورد استاد، Skill Gap Analysis مبتنی بر شواهد، مسیرهای قابل ویرایش و اشتراک با رضایت، اطلاعات معتبر فرصت‌ها و مسیرهای تغییر شغل. پیشنهاد باید قابل توضیح و قابل تغییر باشد؛ نباید یک انتخاب قطعی یا رتبه‌بندی بی‌پشتوانه را تحمیل کند.

[[doc:dynamic-ontology|طبقه‌بندی پویا]] و [[doc:industry-bridge|پل صنعت و آموزش]] مبنای این تجربه هستند. آزمون‌های ساختار و مجوز به Build اضافه شده‌اند؛ آزمون بصری و تعاملی با کاربران واقعی و ارزیابی کیفی مسیر آینده هنوز ضروری‌اند.' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='learning-journey'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## طبقه‌بندی پویا و چندوجهی

[[doc:dynamic-ontology|Dynamic Ontology]] اصل معماری است: رشته و شغل برچسب‌های انسانی و متغیرند؛ علم مستقل از دسته‌بندی و دارای هویت مرجع است. [[app:subjects|کاوش دانش]] از نام‌های جایگزین، روابط و فیلتر چندبه‌چند پشتیبانی می‌کند. [[doc:learning-journey|کشف و مدیریت مسیر آینده]] ترتیب و هدف یادگیری را از طبقه‌بندی جدا می‌کند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='knowledge' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## طبقه‌بندی پویا و چندوجهی%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## مسیر آینده و معماری اطلاعات پویا

[[doc:dynamic-ontology|طبقه‌بندی پویا]] دانش را از برچسب رشته و شغل جدا می‌کند؛ [[doc:learning-journey|Learning Journey]] کشف، مقایسه و ساخت برنامه یادگیری را به مسئله کلیدی محصول تبدیل می‌کند. تمرکز بر روشن شدن گزینه‌ها و قدم بعدی واقعی است، نه تعداد مسیرهای نمایش داده‌شده.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='overview' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## مسیر آینده و معماری اطلاعات پویا%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## اصل دانش مستقل و اختیار در آینده

رشته و شغل قراردادهای تغییرپذیر انسان برای سازمان‌دهی دانش و کار هستند. [[doc:dynamic-ontology|طبقه‌بندی پویا]] و [[doc:learning-journey|مدیریت مسیر آینده]] به هر یادگیرنده کمک می‌کنند چند گزینه را بررسی، مقایسه و آگاهانه برنامه‌ریزی کند، بدون آنکه به یک دسته ثابت یا انتخاب قطعی محدود شود.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='mission' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## اصل دانش مستقل و اختیار در آینده%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Dynamic Ontology و Learning Journey MVP

مهاجرت 014 شامل ۷ جدول additive در هر دو اسکیمای مستقل است: ontology_tags، ontology_aliases، ontology_relations، entry_ontology_tags، ontology_career_links، member_learning_goals و member_skill_checks. legacy_field/course و مسیرهای قبلی محفوظ‌اند؛ شمارش approved-only و فیلتر OR/AND بدون تکرار. رجیستری شغلی قبلی حفظ و انتخاب نقش چندگانه می‌شود. دو جدول برنامه و خودارزیابی با RLS، مجوز backend و کنترل هویت سمت سرور خصوصی‌اند. [[doc:dynamic-ontology|مدل طبقه‌بندی]]، [[doc:learning-journey|سفر یادگیری]].'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='architecture' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Dynamic Ontology و Learning Journey MVP%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## مسیر آینده، آزمون حیاتی UX

پیدا کردن و مدیریت مسیر تحصیلی/شغلی از مسائل بنیادی کاربران است. تجربه [[app:paths|مسیر آینده من]] باید بدون الزام به تصمیم نهایی، کشف، شناخت، مقایسه، ذخیره چند مسیر، انتخاب هدف قابل تغییر و گام بعدی را ممکن کند. رشته/شغل مانند تگ معنادار و چندوجهی دیده می‌شوند. [[doc:learning-journey|معیارهای پذیرش و سنجه‌ها]]؛ ابهام در محتوای موجود، فرضی یا برنامه توسعه نباید پنهان شود.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='ux-first' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## مسیر آینده، آزمون حیاتی UX%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## نقش حرفه‌ای چندگانه

[[doc:dynamic-ontology|نقش شغلی یک برچسب ساختاریافته متغیر است]]. فرصت و پروژه می‌توانند تا ۸ نقش را با شناسه قبلی انتخاب کنند؛ مهارت‌های مشترک از اجتماع مسیرها و شایستگی‌ها بدون تکرار انتخاب می‌شوند. نقش یا مسیر ذخیره‌شده کاربر نشانه علاقه/هدف است، نه گواهی حرفه‌ای. [[doc:learning-journey|برنامه یادگیری چندهدفه]].'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='industry-bridge' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## نقش حرفه‌ای چندگانه%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## برنامه خصوصی چندهدفه

[[doc:learning-journey|برنامه من]] مسیرهای ذخیره‌شده، یک هدف اصلی و خودارزیابی مشترک مهارت را پشتیبانی می‌کند. قدم بعدی از محتوای موجود و پیش‌نیازهای شناخته‌شده پیشنهاد می‌شود؛ بدون ادعای تسلط. این علامت‌ها در CF، رتبه‌بندی عمومی یا نمرات کلاس ادغام نمی‌شوند. تنظیمات شخصی‌سازی قبلی مستقل می‌مانند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='recommendations' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## برنامه خصوصی چندهدفه%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## PD-023 و PD-024 — طبقه‌بندی پویا و اولویت سفر یادگیرنده

PD-023: [[doc:dynamic-ontology|Dynamic Ontology]] و روابط چندبه‌چند؛ MVP ۱۲ رشته، ۸ درس، نام جایگزین و پیوند رشته/نقش، فیلتر و صفحه برچسب و انتخاب چند نقش در آگهی. گردش ادغام/انشعاب تحت حاکمیت آینده است.

PD-024: [[doc:learning-journey|Learning Journey]] اولویت ویژه UX؛ ۲۸ نقشه، مقایسه، برنامه خصوصی چندهدفه، ثبت مشترک مهارت و گام بعدی قاعده‌محور. توسعه پیش‌نیاز واقعی، سنجش شایستگی، برنامه هفتگی و ارزیابی کاربر در پایلوت؛ مسیر رسمی دانشگاه یا تضمین شغل نیست.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## PD-023 و PD-024 — طبقه‌بندی پویا و اولویت سفر یادگیرنده%')
ON CONFLICT(document_id,version) DO NOTHING;