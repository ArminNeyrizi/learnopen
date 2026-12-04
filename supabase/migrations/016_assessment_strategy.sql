SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,2);
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'assessment-strategy','دانش و یادگیری/ارزیابی و آزمون',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'Unipedia Assessments — راهبرد بانک سؤال و آزمون','از تمرین دانشگاهی و کنکور سراسری و ارشد تا آزمون هماهنگ، کارنامه معتبر و مرور هدفمند.','## تصمیم و اولویت

بانک سؤال یک محصول محوری برای حل مسئله و سنجش است، نه فهرست پیوست مقاله. سه بازار هدف: دانشگاه، کنکور سراسری و کارشناسی ارشد. دانش مرجع و شایستگی‌ها مشترک‌اند؛ دفترچه، سال، گروه آزمایشی، مجموعه امتحانی، درس، مبحث، سطح و نوع سؤال نماهای چندوجهی و شناسنامه‌اند. [[doc:dynamic-ontology|طبقه‌بندی پویا]] و [[doc:ux-first|UX First]] الزام طراحی‌اند.

| اولویت | خروجی | معیار پذیرش |
| --- | --- | --- |
| P0 فوری | مدار ۱؛ درسنامه و تمرین تألیفی میان‌ترم | فصل‌بندی، شکل علمی، حل مرحله‌ای، مثال ساده تا ترکیبی؛ عدم بازنشر بی‌مجوز فایل خصوصی |
| P0 | بانک سؤال و خودآزمایی، تمرین و دفترچه اشتباهات | فیلتر درس/مبحث/سطح/نوع، ثبت تلاش، خطاهای گذشته، مرور و پیشرفت خصوصی |
| P0 | آرشیو کنکور ۱۴۰۵ سراسری و ارشد | فهرست دفترچه رسمی، شماره سؤال، کلید نسخه‌دار، منشأ و مجوز؛ درسنامه پیوندی و حل مستقل بازبینی‌شده برای هر سؤال |
| P1 | آزمون شخصی زمان‌دار و کارنامه | ثبت پاسخ، ذخیره مهلت سمت سرور، درست/غلط/نزده، درصد با قاعده نمره منفی مشخص و تحلیل موضوعی |
| P1 | آزمون هماهنگ دو هفته‌ای و تراز | بانک کالیبره، برنامه و بودجه‌بندی، فرم ثابت، پنجره آزمون، کنترل تقلب/نشت، جامعه آماری کافی، گزارش و سیاست اعتراض |
| P1 | Issue Tracking | ثبت مسئله علمی/کلید/شکل/باگ، شناسه و نسخه، برچسب، بحث، وضعیت، اقدام اصلاح و تاریخچه |
| P1 | ابزار دیاگرام علمی و چاپ | رسم مدار با عناصر استاندارد و اتصالات مشخص، SVG برداری، پیش‌نمایش، آزمون چاپ RTL، سپس نمودارهای مکانیک/هندسه |
| P1 | ورود گروهی سؤال | CSV/TSV سازگار با Excel، سپس XLSX و QTI، پیش‌نمایش/اعتبارسنجی/تکرار، صف pending و تأیید مستقل |
| P2 | هوشمندی آموزشی | تحلیل علت خطا، مرور فاصله‌دار، بانک سؤال هدفمند، ساخت آزمون بر اساس شکاف، اعتبار علمی و کنترل کیفیت انسانی |

## کارنامه و تراز

نمره خام، درصد، درصدک، رتبه و تراز متفاوت‌اند. برای آزمون چهارگزینه‌ای با جریمه یک‌سوم، درصد خام برابر ۱۰۰ ضربدر (درست منهای غلط تقسیم بر ۳) تقسیم بر تعداد سؤال است. نزده صفر. نمره منفی مجاز است. این یک سیاست قابل تنظیم برای فرم آزمون است و لزوماً معادل همه آزمون‌های رسمی نیست. تراز واقعی نیازمند جمعیت تعریف‌شده، شرایط مشترک، حداقل حجم نمونه، کیفیت داده، حذف آزمون‌های نامعتبر، قواعد برخورد با سؤال حذف‌شده و هم‌ترازی فرم‌هاست. ابتدا کارنامه شخصی؛ سپس پایلوت آزمون هماهنگ. هیچ تراز یا رتبه کنکوری ساختگی تولید نمی‌شود.

## راهبرد پاسخنامه

هر سؤال: شناسنامه و نسخه، پاسخ درست، مسیر حل مرحله‌ای، توضیح گزینه غلط و دام رایج در موارد مناسب، مفهوم مرجع، تمرین مشابه. در آزمون واقعی پاسخنامه پس از پایان پنجره منتشر شود. در تمرین شخصی، پاسخ بلافاصله یا بعد از پایان خودآزمایی قابل مشاهده است؛ بانک عمومی ضدتقلب نیست. تولید AI فقط پیش‌نویس؛ بررسی علمی، تست مستقل و اصلاح نسخه ضروری است.

## پوشش کنکور

اولویت محتوایی ۱۴۰۵ (آخرین سال کامل مورد هدف در دسامبر ۲۰۲۶)، سپس سال‌های قبل. [سامانه دفترچه‌ها و کلیدهای سازمان سنجش](https://www8.sanjesh.org/noet_tk/) مرجع اصلی کشف است؛ دفترچه‌های ارشد ۱۴۰۵ در ۲۷ تیر و کلید اولیه در ۳۱ تیر منتشر شدند ([گزارش انتشار](https://nournews.ir/fa/news/331458/)، [گزارش کلید](https://www.ekhtebar.ir/کلید-اولیه-آزمون-کارشناسی-ارشد-سال-۱۴۰۵-من/)). برای سراسری تمام گروه‌ها/دفترچه‌های رسمی همان سال و برای ارشد تمام مجموعه‌های امتحانی به تفکیک دفترچه و درس پوشش داده شوند. ابتدا موجودی دقیق دفترچه‌ها و کلید اولیه/نهایی، سپس استخراج با کنترل شکل/فرمول، شناسنامه آزمون/سال/دفترچه/شماره/نسخه کلید، کنترل تکرار، تولید حل مستقل و بازبینی. مجوز بازنشر و وضعیت حق مؤلف برای هر منبع بررسی شود؛ دسترسی رایگان معادل مجوز نیست. در صورت عدم مجوز، پیوند منبع و تحلیل مستقل/تمرین تألیفی ارائه شود. فایل خصوصی دانشگاهی و بانک تجاری کپی نمی‌شوند.

## سنجه‌های موفقیت

پوشش مستند دفترچه‌ها و سؤال‌های مجاز؛ درصد پاسخ‌های بازبینی‌شده؛ نرخ خطا و زمان حل Issue؛ زمان تا اولین تمرین؛ نرخ تکمیل آزمون؛ کاهش خطای تکراری؛ پوشش مرور؛ اعتبار کارنامه و اعتماد کاربر. هیچ عددی از داده مصنوعی به عنوان جامعه آماری واقعی استفاده نمی‌شود.

[[doc:assessment-competitors|تحلیل رقبا]]، [[doc:learning-journey|سفر یادگیرنده]]، [[app:questions|بانک سؤال]]، [[app:course/circuits-1|مدار ۱]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessment-strategy'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'assessment-competitors','راهبرد محصول/تحلیل رقبا',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'تحلیل رقبا — بانک سؤال، آزمون و نشر آموزشی ایران','مقایسه قابلیت‌های اعلام‌شده و اولویت پوشش برای دانشگاه، سراسری و ارشد؛ بدون ادعای سهم بازار یا برتری اثبات‌نشده.','## روش و محدودیت

بررسی اولیه ۵ دسامبر ۲۰۲۶ با منابع عمومی و معرفی‌های محصول. امکانات ذکرشده حداقل قابلیت‌های مرجع‌اند؛ نسخه پولی، کیفیت واقعی پاسخ‌ها، قیمت، مقیاس و سهم بازار مستقلاً ممیزی نشده‌اند. برای پلکان و ماز بخشی از شواهد از کانال/نمایندگی است، نه آزمون عملی. هیچ شمارش سؤال یا آمار تبلیغاتی را واقعیت مستقل فرض نمی‌کنیم.

| رقیب | قابلیت مرجع | الزام یونی‌پدیا |
| --- | --- | --- |
| منتا | بانک سؤال با فیلتر مرجع/سال/موضوع/سختی، خودآزمایی، آزمون‌ساز و کارنامه موضوعی | شناسنامه سؤال، فیلتر و سازنده آزمون، چاپ، گزارش فردی و معلم |
| لرنیتو | پاسخ تشریحی، آزمون‌ساز، آموزش ویدیویی و تحلیل کارنامه | پاسخ مرحله‌ای، اتصال مفهوم/ویدیو، تحلیل درست/غلط/نزده و کارنامه |
| پلکان قلمچی | تمرین سطح‌بندی‌شده، درس‌به‌درس و پاسخنامه، بازیابی و مرور | تمرین تدریجی، سطح واقعی، مرور اشتباهات، مسیر قابل تنظیم |
| ماز | آزمون‌های دوره‌ای، پاسخنامه آموزشی جامع و کارنامه؛ برخی محصولات دو هفته‌ای | فرم هماهنگ، تقویم و بودجه‌بندی، پاسخنامه آموزنده، تراز معتبر |
| کانون قلمچی | آزمون آزمایشی، بانک سؤال و برنامه مطالعه | تقویم، جامعه آماری واقعی، کارنامه روندی و پیگیری هدف |
| خیلی سبز | کتاب تست، درسنامه و تمرین طبقه‌بندی‌شده و جمع‌بندی | درسنامه کوتاه/عمیق، تست تألیفی و حل مستقل |
| گاج | کتاب‌های آزمونی، تست‌های طبقه‌بندی و شبیه‌سازی | پوشش سرفصل، فرم آزمون و تمرین دشوار |
| انتشارات قلمچی | کتاب‌های پرتکرار و موضوعی | تمرین موضوعی و آرشیو قابل جست‌وجو |
| منابع ارشد | دفترچه‌ها/کلید رسمی و کتاب‌های مجموعه امتحانی | همان تجربه کامل سراسری در سطح دانشگاهی و ارشد، نه کپی طبقه مدرسه |

## منابع عمومی

- [معرفی منتا در سامانه رشد](https://standard.roshd.ir/fa/node/219) و [بررسی امکانات منتا](https://digiato.com/article/2022/05/16/monta-educational-system-review) (۲۰۲۲؛ نیازمند تأیید نسخه جاری).
- [کانال رسمی معرفی لرنیتو](https://t.me/s/lernito?before=3287) و [معرفی تحلیل کارنامه](https://www.telegram.me/s/lernito?q=%23%D8%AF%D9%88%D8%A7%D8%B2%D8%AF%D9%87%D9%85_%D8%AA%D8%AC%D8%B1%D8%A8%DB%8C).
- [معرفی پلکان در کانال نمایندگی کانون](https://t.me/s/Kanoontorbatjam?before=16479)؛ ده سطح اعلام‌شده باید با حساب آزمایشی کنترل شود.
- [معرفی محصول دو هفته‌ای ماز در نمایندگی تهران](https://biomazetehran.ir/shop/alt12/). دوره، زمان و شرایط هر اشتراک ممکن است متفاوت باشد.
- [بانک نمونه سؤال کانون](https://www.kanoon.ir/Public/ExamQuestions)، [خیلی سبز](https://kheilisabz.com/)، [گاج](https://gaj.ir/)، [کانون](https://www.kanoon.ir/). بررسی عناوین و نسخه‌های جدید و مقایسه عملی در پایلوت انجام شود.
- [سامانه رسمی دفترچه و کلید سنجش](https://www8.sanjesh.org/noet_tk/).

## مزیت مطلوب (فرضیه، نه ادعا)

ارتباط سؤال با شبکه دانش، یک چرخه بازخورد واقعی برای اصلاح علمی نسخه‌دار، تمرین شخصی و مرور خودکار، و مسیر تحصیلی/شغلی. ارزش از کیفیت و قابلیت استفاده ایجاد می‌شود نه بازنشر بانک تجاری. پوشش کامل قابلیت رقبا هدف نقشه راه است؛ ابتدا P0 در [[doc:assessment-strategy|راهبرد ارزیابی]]، سپس آزمون هماهنگ، کارنامه، تحلیل معتبر و توسعه هوشمند.' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessment-competitors'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Assessments به‌عنوان محصول مستقل

[[doc:assessment-strategy|راهبرد ارزیابی و آزمون]]، [[doc:assessment-competitors|تحلیل رقبا]]: دانشگاه، کنکور سراسری ۱۴۰۵ و ارشد ۱۴۰۵ با آرشیو رسمی/مجوز، حل مستقل، آزمون شخصی، مرور غلط‌ها، داشبورد و سپس تراز معتبر و آزمون هماهنگ دو هفته‌ای. مسئله‌های علمی و دیاگرام نسخه‌دار، ورود گروهی با صف تأیید. اولویت فوری مدار ۱.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessments' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Assessments به‌عنوان محصول مستقل%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## PD-025 — Unipedia Assessments (اولویت بالا)

[[doc:assessment-strategy|نقشه راه آزمون]]: P0 تکمیل مدار ۱، بانک سؤال، تمرین و دفترچه اشتباهات، آرشیو مجاز کنکور سراسری و ارشد ۱۴۰۵ و حل تشریحی مستقل. P1 آزمون زمان‌دار، کارنامه، آزمون هماهنگ دوره‌ای با تراز معتبر، Issue Tracking، دیاگرام برداری/چاپ و ورود دسته‌ای با بازبینی. P2 مرور و آزمون تطبیقی و تحلیل علت خطا. [[doc:assessment-competitors|رقبا]] منتا، لرنیتو، پلکان، ماز، قلمچی، خیلی سبز و گاج.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## PD-025 — Unipedia Assessments (اولویت بالا)%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## تجربه حیاتی حل مسئله و آزمون

بانک سؤال باید در سریع‌ترین مسیر، از موضوع به تمرین و از پاسخ اشتباه به درسنامه و مرور برسد؛ رابط آزمون تمرکز، ذخیره پاسخ، مهلت، کارنامه روشن و کنترل کاربر را در اولویت دارد. در [[doc:assessment-strategy|راهبرد آزمون]] سنجش کیفیت پاسخ، نمودار/مدار قابل چاپ و دسترسی RTL الزامی است.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='ux-first' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## تجربه حیاتی حل مسئله و آزمون%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## Unipedia Assessments

بانک سؤال و آزمون یک حوزه راهبردی مستقل برای دانشگاه، کنکور سراسری و ارشد است. [[doc:assessment-strategy|راهبرد توسعه]] و [[doc:assessment-competitors|تحلیل رقبا]]؛ کارنامه و مرور خطا در چرخه یادگیری، آزمون هماهنگ و تراز فقط با داده معتبر.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='overview' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## Unipedia Assessments%')
ON CONFLICT(document_id,version) DO NOTHING;