SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,2);
INSERT INTO documents(space_id,slug,section,position)
SELECT s.id,'ux-first','محصول/راهبرد و معرفی',(SELECT COALESCE(MAX(d.position),-1)+1 FROM documents d WHERE d.space_id=s.id)
FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published')
ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,1,'UX First — اصول بنیادین تجربه کاربری','تجربه کاربری به‌عنوان معیار تصمیم‌گیری محصول، طراحی، توسعه و انتشار؛ از کشف قابلیت تا موفقیت در کار واقعی.','## اصل محصول: UX First

یونی‌پدیا باید یادگیری، تولید دانش و ارتباط علمی را برای همگان آسان‌تر کند. مطابق [[doc:mission|مأموریت و چشم‌انداز]]، تجربه کاربری (UX) شرط موفقیت محصول است، نه لایه ظاهری که پس از توسعه اضافه شود. قابلیت بیشتر به‌تنهایی به معنای ارزش بیشتر نیست. معیار، موفقیت فرد در انجام کار واقعی با حداقل سردرگمی، زمان و تلاش غیرضروری است.

UX First به معنای مقدم بودن نیاز و تجربه کاربر در تعریف مسئله، اولویت‌بندی، طراحی و ارزیابی است؛ نه ترجیح زیبایی ظاهری بر اعتبار علمی، امنیت، حریم خصوصی یا دسترس‌پذیری. این‌ها قیود غیرقابل مصالحه‌اند.

## اصول طراحی و معیار پذیرش

| اصل | معیار اجرایی |
|---|---|
| Discoverability — کشف‌پذیری | قابلیت کلیدی از صفحه مرتبط قابل کشف باشد؛ کاربر برای یافتن افراد در [[app:community|شبکه من]] مجبور به دانستن نام دقیق نباشد. |
| Minimal Friction — اصطکاک کم | مسیر کار اصلی کوتاه، واضح و بدون ورود دوباره اطلاعات باشد؛ از کارت فرد بتوان درخواست ارتباط ارسال کرد. |
| Immediate Feedback — بازخورد فوری | ارسال، ذخیره، انتظار و شکست وضعیت روشن داشته باشند؛ موفقیت فقط پس از تأیید سرور اعلام شود. |
| Progressive Disclosure — افشای تدریجی | گزینه اصلی برجسته و تنظیمات پیشرفته در جای مناسب در دسترس باشند؛ پیچیدگی ذاتی پنهان یا حذف نشود. |
| Consistency — سازگاری | الگوهای ناوبری، واژگان، دکمه‌ها، رنگ و وضعیت‌ها در دانشنامه، کلاس، مستندات و شبکه مشترک باشند. |
| Useful Empty States — حالت خالی راهنما | علت خالی بودن و اقدام مفید بعدی مشخص باشد؛ داده جعلی برای پر کردن محیط واقعی استفاده نشود. |
| Accessibility & RTL — دسترس‌پذیری | هدف طراحی WCAG 2.2 AA، خوانایی، کنتراست، فوکوس مرئی، صفحه‌کلید، برچسب فرم و سازگاری فارسی/انگلیسی و موبایل است. انطباق کامل هنوز ممیزی نشده است. |
| User Control — اختیار کاربر | رضایت دوطرفه برای ارتباط، امکان لغو، بازبینی اقدام حساس، توضیح حریم خصوصی و شخصی‌سازی اختیاری؛ بدون الگوهای فریبنده. |
| Performance & Reliability — سرعت و پایداری | بارگذاری معنادار، تعامل پاسخ‌گو، خطای قابل فهم و امکان بازیابی؛ اندازه‌گیری در دستگاه و اتصال واقعی. |
| Learning-first — یادگیری واقعی | نمایش دانش بر اساس هدف و آمادگی، نه صرفاً افزایش کلیک، زمان حضور یا رتبه. |

## الگوهای تجربه برای ذی‌نفعان

- دانشجو: یافتن مفهوم، فهم پیش‌نیاز، تمرین، دریافت بازخورد و پیگیری پیشرفت از [[app:dashboard|داشبورد]] و [[app:adaptive|یادگیری تطبیقی]].
- استاد و دستیار: ساخت [[app:classrooms|کلاس]]، انتخاب درسنامه، دعوت، انتشار تکلیف و تصحیح بدون پیچیدگی اداری غیرضروری.
- پژوهشگر: کشف اثر علمی، مطالعه، ارجاع و پیگیری منشأ و نسخه با [[doc:scholar|Scholar]] و [[doc:open-documentation|Open Documentation]].
- فرد حرفه‌ای و سازمان: معرفی معتبر، ارتباط رضایتمندانه و کشف [[app:opportunities|فرصت‌ها]]؛ هویت ادعایی با هویت تأییدشده اشتباه نشود.
- بازبین: صف روشن، زمینه و شواهد کافی و تصمیم قابل توضیح.

## فرآیند تصمیم‌گیری و Definition of Done

۱. مسئله و کار اصلی هر نقش را پیش از انتخاب راهکار بنویسیم. مسیر شروع تا پایان، نقاط سردرگمی، سناریوهای خالی، انتظار، خطا و محدودیت دسترسی را مشخص کنیم.

۲. ساده‌ترین مسیر کامل و مفید را طراحی کنیم؛ اجزای مشترک و قابلیت‌های موجود را بازاستفاده کنیم. گزینه‌های پیچیده، پیش‌فرض‌ها و اصطلاحات با شواهد توجیه شوند.

۳. نمونه و گردش واقعی را با کاربران متناسب با نقش‌ها بررسی کنیم. داده مصنوعی در Staging برای کشف ایراد و تکرار آزمون مفید است اما جایگزین مشاهده و مصاحبه با کاربر واقعی نیست.

۴. پیش از انتشار، مسیر عادی و حالت شکست را با صفحه‌کلید، موبایل، RTL و LTR، نقش‌ها و دسترسی‌های مختلف آزمایش کنیم. آزمون خودکار موفق جای بررسی بصری و تعاملی را نمی‌گیرد.

۵. پس از انتشار، نتیجه را با داده مناسب و حفظ حریم خصوصی بسنجیم. نقص UX در مسیر اصلی، مانع انتشار قابلیت کامل یا دلیل محدود کردن انتشار به پایلوت است؛ استثنا باید مستند و قابل بازبینی باشد.

## شاخص‌های ارزیابی

| شاخص | تعریف |
|---|---|
| Task Success Rate | نسبت کاربران هدف که کار تعریف‌شده را بدون کمک غیرمنتظره به پایان می‌رسانند. |
| Time on Task | زمان انجام موفق کار، با تفکیک نقش، دستگاه و سناریو. |
| Error & Abandonment Rate | خطاهای قابل بازیابی/غیرقابل بازیابی و رها کردن مسیر در هر مرحله. |
| First Value | زمان رسیدن به اولین نتیجه مفید، مثلاً اولین تمرین حل‌شده یا ارتباط پذیرفته‌شده. |
| Self-reported Ease | ارزیابی آسانی انجام همان کار پس از آزمون و دلایل کیفی سردرگمی. |
| Accessibility | موانع استفاده با صفحه‌کلید، فناوری کمکی، موبایل و زبان‌های پشتیبانی‌شده. |

این شاخص‌ها معیارهای پیشنهادی‌اند، نه نتایج اندازه‌گیری‌شده. ابتدا خط پایه و نمونه کاربران واقعی تعیین می‌شود؛ هدف عددی بدون شواهد تصویب نمی‌شود. بهینه‌سازی هیچ شاخصی نباید به کاهش کیفیت یادگیری یا افشای داده خصوصی منجر شود.

## نمونه اجرایی: شبکه ارتباطات

[[app:community|شبکه من]] از جست‌وجومحوری به کشف افراد، کارت پروفایل، درخواست مستقیم، وضعیت روشن و تب جداگانه ارتباطات و درخواست‌ها تغییر کرده است. حذف و مسدودسازی در منوی اختیاری قرار دارند. در صورت نبود عضو مناسب، صفحه علت را توضیح می‌دهد و مسیر مشارکت را معرفی می‌کند؛ حساب ساختگی در تولید نمایش داده نمی‌شود.

معیار پذیرش آزمون: یافتن فرد بدون دانستن نام، ارسال درخواست، پذیرش در حساب دوم، مشاهده وضعیت در هر دو حساب، لغو و مسدودسازی و جلوگیری از درخواست پس از مسدودی. آزمون خودکار مرتبط اجرا شده است؛ آزمون تعاملی دو حساب و بررسی بصری مرورگر همچنان باید تکمیل شود.

## قاعده انتشار

UX First در [[doc:roadmap|نقشه راه و تصمیم‌ها]]، [[doc:architecture|معماری]]، [[doc:professional-profile|پروفایل حرفه‌ای]] و [[doc:communities|جامعه‌های علمی]] اعمال می‌شود. هیچ قابلیت جدیدی صرفاً برای رقابت در تعداد امکانات به محصول اضافه نمی‌شود؛ قابلیت باید مسئله مشخص کاربر را حل کند و تجربه آن قابل ارزیابی باشد.' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='ux-first'
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## اصل بنیادین UX First

[[doc:ux-first|UX First]] معیار همه تصمیم‌های محصول است. قابلیت باید کار واقعی ذی‌نفع را با کمترین اصطکاک غیرضروری، کشف‌پذیری، بازخورد روشن و رعایت اعتبار علمی، امنیت و دسترس‌پذیری ممکن کند. افزودن قابلیت بدون مسیر موفق و آزمون‌پذیر، به‌تنهایی پیشرفت محصول نیست.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='overview' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## اصل بنیادین UX First%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## اصل تجربه کاربری

برای تحقق مأموریت Learn Everything، [[doc:ux-first|UX First]] اصل بنیادین است: یادگیری و تولید دانش باید قابل کشف، قابل فهم، دسترس‌پذیر و قابل انجام باشد. پیچیدگی فنی نباید به کاربر منتقل شود مگر برای تصمیم معنادار و آگاهانه.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='mission' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## اصل تجربه کاربری%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## تصمیم UX-001 — UX First

UX First به‌عنوان اصل دائمی محصول ثبت شد. معیار تکمیل هر قابلیت شامل مسیر موفق اصلی، حالت خالی/خطا/انتظار، موبایل و RTL/LTR، کنترل دسترسی، بازخورد سرور و ارزیابی کار واقعی است. آزمون‌های خودکار مکمل آزمون بصری و کاربران واقعی هستند. [[doc:ux-first|اصول، Definition of Done و شاخص‌های ارزیابی]]. اولویت‌دهی بر اساس ارزش و موفقیت کاربر انجام می‌شود، نه تعداد قابلیت رقبا.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%UX-001%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## تجربه ارتباطات — UX First

[[app:community|شبکه من]] دارای کشف اعضا بدون جست‌وجوی اجباری، کارت پروفایل و عنوان، درخواست مستقیم، تب ارتباطات/درخواست‌ها/فعالیت و کنترل حریم خصوصی است. وضعیت پس از پاسخ سرور تغییر می‌کند؛ مسدودسازی و حذف در منوی اختیاری‌اند. [[doc:ux-first|معیار تجربه کاربری]] برای گردش دو حساب و حالت خالی اعمال می‌شود. آزمون تعاملی و بررسی بصری هنوز انجام نشده است.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='professional-profile' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## تجربه ارتباطات — UX First%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## محیط آزمون و تجربه کاربری

[[doc:ux-first|UX First]] باید در طراحی و Definition of Done رعایت شود. داده مصنوعی در اسکیمای مستقل unipedia_staging با نقش محدود، RLS، نشست جدا و عدم دسترسی به تولید ثبت شده است. ۲۶ حساب مصنوعی برای آزمون ارتباطات و کلاس‌ها وجود دارد؛ فعال‌سازی امن اعتبار اتصال و ورود نمونه‌ها و تأیید Preview هنوز لازم است. هیچ گذرواژه یا URL دارای اعتبار نباید در Git، مستندات، لاگ یا چت قرار بگیرد. محیط واقعی و مصنوعی برای سنجش کاربر و پیشنهاددهنده جدا می‌مانند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='architecture' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## محیط آزمون و تجربه کاربری%')
ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body)
SELECT d.id,v.version+1,v.title,v.summary,v.body||'

## معیار تجربه کاربری جامعه

مطابق [[doc:ux-first|UX First]]، کشف افراد و جامعه‌ها، اقدام اصلی روشن، وضعیت درخواست، پاسخ و خطا و حالت خالی هدایت‌کننده مقدم بر افزودن قابلیت‌های پیچیده‌تر است. [[app:community|شبکه من]] و [[app:forums|انجمن‌ها]] دو تجربه مکمل‌اند؛ داده‌های خصوصی کلاس و ارتباطات بدون مجوز منتشر نمی‌شوند.'
FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id)
WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='communities' AND NOT EXISTS (SELECT 1 FROM document_revisions a WHERE a.document_id=d.id AND a.body LIKE '%## معیار تجربه کاربری جامعه%')
ON CONFLICT(document_id,version) DO NOTHING;