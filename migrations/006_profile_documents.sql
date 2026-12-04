CREATE TABLE document_spaces (
 id INTEGER PRIMARY KEY,
 owner_id INTEGER NOT NULL REFERENCES users(id),
 slug TEXT NOT NULL,
 title TEXT NOT NULL,
 description TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
 license TEXT NOT NULL DEFAULT '',
 UNIQUE(owner_id,slug)
);
CREATE TABLE documents (
 id INTEGER PRIMARY KEY,
 space_id INTEGER NOT NULL REFERENCES document_spaces(id),
 slug TEXT NOT NULL,
 section TEXT NOT NULL,
 position INTEGER NOT NULL CHECK(position>=0),
 UNIQUE(space_id,slug),
 UNIQUE(space_id,position)
);
CREATE TABLE document_revisions (
 document_id INTEGER NOT NULL REFERENCES documents(id),
 version INTEGER NOT NULL CHECK(version>0),
 title TEXT NOT NULL,
 summary TEXT NOT NULL DEFAULT '',
 body TEXT NOT NULL,
 published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(document_id,version)
);
CREATE INDEX documents_space_position ON documents(space_id,position);

INSERT INTO document_spaces(owner_id,slug,title,description,status,license)
SELECT id,'product','Unipedia — Product & Knowledge Ecosystem','مستندات رسمی راهبرد، معماری، قابلیت‌ها و نقشه توسعه یونی‌پدیا','published','' FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا' ON CONFLICT(owner_id,slug) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'overview','راهبرد محصول',0 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'مستندات رسمی محصول','معرفی مجموعه، دامنه و وضعیت توسعه','## Learn Everything.

Unipedia یک شبکهٔ یادگیری، تولید و اشتراک دانش و کاربرد آن است. این مجموعه، مستندات رسمی محصول و تصمیم‌های طراحی را در پروفایل ناشر گروه یونی‌پدیا گردآوری می‌کند.

مستندات پروژه از مقاله‌های مرجع دانشنامه جدا هستند: در دانشنامه می‌خواهیم مفهوم علمی واحد باشد؛ در مستندات هر تیم می‌تواند تجربه و مسیر متفاوت خود را با مالکیت و نسخه‌بندی مشخص منتشر کند.

## اجزای چشم‌انداز

| ستون | کارکرد |
| --- | --- |
| Knowledge | دانشنامهٔ مشترک و ساختاریافته |
| Learning | یادگیری مؤثر، تمرین، ویدیو و مسیرهای تحصیلی و حرفه‌ای |
| Open Documentation | مستندات پروژه، تجربه، روش و تصمیم‌های مهندسی |
| Research & Scholar | تولید علم، انتشار آثار، کشف پژوهش و اتصال به منابع |
| People & Organizations | افراد، دانشگاه‌ها، شرکت‌ها و جامعهٔ مشارکتی |
| Opportunities | کاربرد دانش، همکاری علمی، پروژه و فرصت‌های حرفه‌ای |

## وضعیت این مجموعه

انتشار اول، ۴ دسامبر ۲۰۲۶. جهت‌گیری‌های جدید محصول ثبت شده‌اند، اما ثبت در نقشه راه به معنی پیاده‌سازی نیست. صفحهٔ وضعیت قابلیت‌ها میان کد موجود، محدودیت‌ها و برنامه توسعه تفکیک می‌کند.

این مجموعه نخستین پایلوت مستندات وابسته به پروفایل است. مسیر قدیمی /docs فعلاً محفوظ است؛ انتقال کامل آن و مدیریت خودخدمت سازمان‌ها در مرحلهٔ بعد انجام می‌شود.

## راه مطالعه

از فصل مأموریت و استراتژی آغاز کنید. سپس معماری دانش، مسیرهای یادگیری، مستندسازی، هویت حرفه‌ای، پژوهش، فرصت‌ها و در نهایت حاکمیت و نقشه راه را بخوانید.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='overview' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'mission','راهبرد محصول',1 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'مأموریت و چشم‌انداز','یادگیری، تولید علم و کاربرد دانش','## مأموریت (Mission)

توانمندسازی همه برای تولید، اشتراک‌گذاری، یادگیری بهتر و به‌کارگیری دانش.

**Empower everyone to create, share, learn and apply knowledge.**

اصل قبلی، کمک به یادگیری بهتر و کاربرد دانش، حفظ می‌شود. دسترسی به اطلاعات به‌تنهایی هدف نهایی نیست؛ فهم، تمرین، استفاده، و تولید دانش جدید اهمیت دارند.

## چشم‌انداز (Vision)

جهانی متصل از دانش، یادگیری، پژوهش و فرصت‌ها، که در آن همه بتوانند یاد بگیرند، توانایی خود را توسعه دهند و در تولید دانش مشارکت کنند.

**A connected world of knowledge, learning, research and opportunity.**

## برند

| مؤلفه | تعریف |
| --- | --- |
| Brand | Unipedia |
| Tagline | Learn Everything. |
| فلسفه | Unified Knowledge, Personalized Learning |
| ارزش اصلی | یادگیری مؤثر و کاربردی برای همه |
| فلسفه مشارکت | Learn from Everyone. |

شعار Learn Everything بیانگر گسترهٔ چشم‌انداز است، نه تضمین پوشش همهٔ علوم یا تسلط فوری.

## چرخهٔ دانش

تولید (Create) → انتشار (Publish) → سازمان‌دهی (Connect) → یادگیری (Learn) → کاربرد (Apply) → شکل‌گیری پرسش و دانش جدید.

درون یادگیری نیز دسترسی، فهم، اتصال، تمرین، تسلط و کاربرد اهمیت دارند.

## اصول توسعه محصول

تجربهٔ ساده، مشارکت باز، دانش معتبر، طراحی قابل توسعه و توسعه مبتنی بر بازخورد. پیچیدگی گراف دانش و هوشمندی به تدریج وارد تجربه شود؛ نه قبل از اثبات نیاز. پوسته رابط خنثی و مینیمال با الهام از Vercel و تصاویر و رسانه‌های آموزشی رنگی و معنادار باقی می‌مانند.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='mission' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'knowledge','دانش و یادگیری',2 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'معماری دانش و مسیرهای یادگیری','دانش مرجع، گراف مفاهیم و دانشگاه تا صنعت','## یک دانش، چند مسیر

قانون اهم یا نظریه گراف نباید به تعداد رشته‌ها و مقاطع مقاله تکراری داشته باشد. هویت مفهوم، توضیح علمی، منابع و تاریخچه از برنامه درسی مستقل‌اند. روش‌های تدریس و مثال‌های مکمل به همان مفهوم مرتبط می‌شوند.

درخت دانش یک نمای طبقه‌بندی است؛ یک مفهوم می‌تواند در چند شاخه قرار گیرد. روابط معنایی مانند جزء، نوع، تعمیم، کاربرد و ارتباط علمی با روابط پیش‌نیاز آموزشی یکسان نیستند. روابط سخت در یک مسیر مشخص نباید دور نامعتبر بسازند.

## مسیرها

| نوع مسیر | مثال |
| --- | --- |
| Academic | مهندسی کامپیوتر، مهندسی برق، ریاضی |
| Career | DevOps، MLOps، توسعه نرم‌افزار |
| Project-based | طراحی مدار، ساخت سامانه پایش یا اجرای آزمایش |
| Goal-based | آمادگی آزمون، حل مسئله یا کسب مهارت |

یک مسیر حرفه‌ای مانند MLOps از مفاهیم مشترک جبر خطی، احتمال، یادگیری ماشین، مهندسی داده و عملیات نرم‌افزار استفاده می‌کند. مسیرها الزاماً رشتهٔ دانشگاهی نیستند. Unipedia باید شکاف بین دانش دانشگاهی و کاربرد حرفه‌ای را کم کند، بدون اینکه اعتبار دانشگاهی یا تضمین اشتغال ادعا کند.

## تجربه مطالعه

درسنامه با تعریف، پیش‌نیاز، مبانی، استدلال، مثال و تمرین؛ ویدیوهای مرتبط با همان مقاله؛ سؤال‌های تألیفی و راه‌حل؛ پیوند به منابع و پروژه‌های واقعی. ویدیو به نسخهٔ مقاله متصل و پس از بازبینی منتشر می‌شود. پخش از منبع اصلی است، نه بازآپلود بدون مجوز.

## وضعیت و جهت آینده

در نسخهٔ موجود مسیرهای اولیه تحصیلی و شغلی، مقاله و بانک سؤال، درس مدار الکتریکی ۱ و منابع ویدیویی وجود دارند. بعضی سرفصل‌ها هنوز برنامه توسعه‌اند. اتصال کنونی سرفصل‌ها با عنوان مقاله انجام می‌شود؛ شناسهٔ مستقل مفهوم، رفع ابهام و گراف پیش‌نیاز کامل در نقشه راه هستند. ترتیب علمی متن اصلی باید حفظ شود؛ پیشنهادها و اولویت‌ها می‌توانند تغییر کنند.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='knowledge' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'recommendations','دانش و یادگیری',3 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'Intelligent Wiki و موتور پیشنهاددهنده','اولویت‌بندی جمعی، شخصی و علمی','## اولویت‌ها به جای تکثیر دانش

دانش مرجع برای همه مشترک است اما اولویت، نیاز و مسیر یادگیری متفاوت‌اند. کاربر باید همیشه امکان مشاهده ساختار کامل و انتخاب مسیر غیرشخصی را داشته باشد.

| معیار | معنا |
| --- | --- |
| Fundamental importance | اهمیت بنیادی و روابط علمی |
| Collective importance | تقاضا و نیاز جامعه یا گروه کاربران |
| Personal relevance | ارتباط با هدف، پیش‌دانسته و علاقه فرد |
| Knowledge gap | خلأ یادگیری بر اساس شواهد معتبر |
| Quality | کیفیت، صحت و تناسب آموزشی |

## معماری پیشنهادی

بازیابی گزینه‌ها (Candidate Generation) از محتوای مرتبط، مسیرها و رفتار جمعی؛ رتبه‌بندی (Ranking) با معیارهای بالا؛ رتبه‌بندی مجدد (Re-ranking) برای تنوع، کیفیت و پیش‌نیازهای ضروری. محبوبیت هرگز جایگزین اهمیت علمی نیست.

Content-based Filtering از ویژگی‌های محتوا استفاده می‌کند. Collaborative Filtering از الگوهای مشترک رفتار کاربران داوطلب کمک می‌گیرد. مدل ترکیبی در آینده می‌تواند embedding، گراف دانش، یادگیری رتبه‌بندی و سنجش تسلط را اضافه کند.

## وضعیت موجود

نسخهٔ اولیه user-user collaborative filtering با مشارکت اختیاری، حداقل دو فعالیت مشترک مثبت و حداقل سه همسایه برای هر پیشنهاد طراحی شده است؛ بدون داده کافی پیشنهادها از مسیر هدف می‌آیند. نتایج با داده واقعی کاربران اعتبارسنجی نشده‌اند. مدل‌های عصبی، یادگیری تطبیقی و رتبه‌بندی چندهدفه هنوز پیاده‌سازی نشده‌اند.

## هدف و حریم خصوصی

هدف نهایی بهبود یادگیری و کاربرد دانش است نه کلیک، ماندگاری یا وابستگی. سیگنال‌های مطالعه، پاسخ اول، پسند، بازخورد و هدف یادگیری باید با حداقل‌سازی داده و رضایت معتبر استفاده شوند. الگوهای خصوصی و هویت همسایه‌ها نباید فاش شوند؛ پیشنهاد شغلی هم نباید اطلاعات خصوصی یادگیری را به کارفرما منتقل کند.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='recommendations' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'open-documentation','انتشار و پژوهش',4 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'Open Documentation و پروژه‌ها','مستندات افراد، شرکت‌ها و پروژه‌های واقعی','## دانش واحد، تجربه‌های متعدد

دانشنامه یک مرجع مشترک برای مفهوم علمی است؛ مستندات زمینه‌مند به فرد، گروه یا پروژه تعلق دارند. چند تیم می‌توانند طراحی یک سیستم مشابه را مستند کنند و روش، محدودیت‌ها و نتایج متفاوت خود را منتشر کنند.

| نوع اثر | نمونه |
| --- | --- |
| Documentation | مستندات محصول، API، معماری و فرایند |
| Tutorial | آموزش گام‌به‌گام و ویدیو |
| Case Study | مسئله، تصمیم، پیاده‌سازی و نتیجه |
| Research Protocol | روش تحقیق و بازتولید |
| Lab Report | آزمایش، داده و تفسیر |
| Engineering Notebook / ADR | درس‌آموخته، شکست، تصمیم طراحی |
| Project | مجموعه‌ای منسجم از آثار و مستندات |

## Documentation Space

هر مجموعه مستندات دارای ناشر، هویت پایدار، عنوان، صفحات مرتب و درختی، نسخه، تاریخچه، منابع و وضعیت مجوز خواهد بود. برای پروژه می‌توان معرفی، مسئله، پیش‌نیاز، روش تحقیق، معماری، طراحی، ساخت، BOM، آزمون، نتایج، محدودیت‌ها و Lessons Learned را ثبت کرد.

پروفایل فرد یا سازمان محل نمایش این آثار است. لینک دوطرفه بین مقاله علمی و مستند پروژه، یادگیری مبتنی بر مسئله و کاربرد واقعی را ممکن می‌کند. مثلاً قانون اهم به مستندات طراحی مدار اندازه‌گیری جریان متصل می‌شود.

## مالکیت و حاکمیت

ناشر باید مجاز به انتشار باشد؛ بازنشر اسرار، داده محرمانه و محتوای بدون مجوز پذیرفته نیست. عمومی بودن مستند به معنی مجوز استفاده مجدد نیست. مجوز صریح مانند CC BY یا CC BY-SA در صورت انتخاب ناشر نمایش داده می‌شود. اصلاحات در اختیار تیم صاحب مستند با گردش بازبینی و نسخه‌بندی است؛ گزارش خطا در دسترس جامعه خواهد بود. ادعای ناشر از دانش علمی اجماعی تفکیک می‌شود.

## مسیر اجرا

پایلوت فعلی: فضای مستندات خواندنی وابسته به پروفایل گروه یونی‌پدیا و نسخه‌بندی سمت پایگاه داده. ایجاد و ویرایش مستندات توسط کاربران، مجوزهای سازمانی، درخت چندسطحی، اتصال به مقاله، پشتیبانی از رسانه و Import از GitHub، Markdown، GitBook و PDF برنامه توسعه‌اند. نمایش Markdown امن با حفظ تجربه ناوبری مستندات اولویت دارد؛ اجرای MDX یا HTML دلخواه کاربر مجاز نیست.

سیلیکون نمونه پیشنهادی برای پایلوت یک پروژه مهندسی واقعی است؛ هیچ مستند خصوصی یا داده‌ای از سیلیکون در این مجموعه منتشر نشده است.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='open-documentation' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'identities','افراد و سازمان‌ها',5 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'هویت، نقش و صفحات سازمانی','مدل هویت فردی و نهادی و اعتبار وابستگی‌ها','## مدل هویت

نوع موجودیت، نقش تخصصی و وابستگی را جدا نگه می‌داریم. حساب ورود متعلق به فرد است و اشخاص مجاز صفحات سازمان را مدیریت می‌کنند. انتخاب برچسب حرفه‌ای به‌تنهایی مجوز مدیریت یا تأیید هویت ایجاد نمی‌کند.

| نوع موجودیت | نمونه |
| --- | --- |
| Individual | دانشجو، استاد، مهندس، پژوهشگر، کارآفرین |
| Organization | شرکت، استارتاپ، دانشگاه، مؤسسه تحقیقاتی، انجمن |
| Academic Unit | دانشکده، گروه آموزشی، آزمایشگاه، مرکز پژوهشی |
| Community | تیم مهندسی، گروه مطالعاتی، جامعه متن‌باز |

یک فرد می‌تواند چند نقش تخصصی و چند وابستگی هم‌زمان داشته باشد. نقش‌ها در پروفایل مانند برچسب قابل مشاهده‌اند. نقش عضویت و دسترسی (مالک، مدیر، نویسنده، بازبین) جدا از نقش حرفه‌ای است. سازمان‌ها می‌توانند واحدهای زیرمجموعه و پروژه‌ها و آثار خود را نمایش دهند.

## دانشگاه، ذی‌نفع اصلی

دانشگاه‌ها و گروه‌های علمی شریک تولید و انتشار دانش‌اند، نه صرفاً مصرف‌کننده محتوا. صفحات دانشگاه می‌توانند دروس، استادان، گروه‌ها، آزمایشگاه‌ها، پژوهش‌ها، پایان‌نامه‌ها، مستندات آموزشی و فرصت‌های علمی را نشان دهند. ارتباط شرکت‌ها با دانشگاه و کشف همکار یا کارآموز از طریق آثار و مهارت‌های قابل بررسی اهمیت دارد.

## اعتبار و حریم خصوصی

اطلاعات خوداظهاری، وابستگی تأییدشده توسط مؤسسه، اثر متصل به شناسه معتبر و مهارت مستندشده چهار نوع شاهد متفاوت‌اند. نمایش نام یا نشان دانشگاه به معنی تأیید رسمی نیست. دعوت، پذیرش عضویت، مدیریت مجوزها، خروج، انتقال مالکیت و گزارش جعل هویت لازم‌اند. اطلاعات خصوصی دانشگاهی و شغلی بدون مجوز منتشر نمی‌شوند.

## وضعیت

پروفایل شخصی، آواتار و آمار مشارکت در محصول موجودند. انتخاب نوع موجودیت، برچسب‌های حرفه‌ای، صفحه دانشگاه و شرکت، مدیریت عضویت و تأیید سازمانی هنوز برنامه توسعه‌اند. گروه یونی‌پدیا در پایلوت ناشر موجود محتواست، نه یک سازمان مستقل با سامانه عضویت کامل.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='identities' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'professional-profile','افراد و سازمان‌ها',6 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'پروفایل علمی و حرفه‌ای و CV','هویت مبتنی بر آثار واقعی و شبکه تخصصی','## Professional Knowledge Portfolio

پروفایل باید فراتر از نام و Bio، مجموعه‌ای از سوابق حرفه‌ای، علمی، آموزشی و آثار قابل بررسی فرد باشد؛ با الهام از LinkedIn، GitHub و Google Scholar.

| بخش | داده‌ها |
| --- | --- |
| Overview | عنوان، حوزه‌های علاقه و نقش‌ها |
| Experience | عنوان شغل، سازمان، تاریخ و شرح فعالیت |
| Education | دانشگاه، رشته، مقطع و دوره زمانی |
| Skills | مهارت‌ها و پیوند به شواهد |
| CV | رزومه ساختاریافته، نسخه قابل اشتراک و فایل اختیاری |
| Research | آثار علمی، همکاران و شناسه پژوهشگر |
| Projects & Docs | پروژه‌ها، مستندات، مقاله‌ها، سؤال‌ها و ویرایش‌ها |
| Availability | وضعیت داوطلبانه برای همکاری، پروژه یا کار |

کاربر باید کنترل کند کدام بخش و اطلاعات تماس را عمومی می‌کند. برای رزومه، ادعاهای خوداظهاری از سوابق دارای سند یا تأیید مؤسسه جدا شوند. مهارت‌ها می‌توانند به پروژه و اثر ارجاع دهند؛ امتیاز تمرین گواهی توانایی حرفه‌ای نیست. فایل رزومه باید امن، با محدودیت نوع و اندازه، و قابل حذف باشد.

## جامعه و بازی‌وارسازی

دوستی با درخواست دوطرفه، پذیرش و مسدودکردن؛ مشاهده مشارکت‌های عمومی دوستان؛ پسند و نپسند نسخه، گزارش خطا و صف بازبینی؛ حفظ اعتبار طراح اصلی سؤال. داشبورد خصوصی برای فعالیت، عملکرد و مشارکت. رتبه‌بندی عمومی داوطلبانه.

قواعد XP اولیه: ۵ برای پاسخ صحیح اول، ۲۰ برای سؤال غیرنمونه تأییدشده، ۳۰ برای مقاله غیرنمونه، ۵ برای ویرایش معتبر مطلب دیگران (یک بار برای هر مطلب). این قواعد فرضیه‌اند و با داده معتبر اصلاح می‌شوند. لایک یا گزارش تکراری و محتوای نمونه نباید امتیاز بسازند.

## وضعیت

پروفایل اجتماعی، دوستی، رأی، گزارش، داشبورد و امتیازها در کد موجودند؛ تجربه کاربری کامل و قواعد انگیزشی نیازمند آزمون است. CV ساختاریافته، سوابق شغلی و تحصیلی، شواهد مهارت، برچسب حرفه‌ای، پیام‌رسان و فرصت همکاری برنامه توسعه‌اند.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='professional-profile' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'scholar','انتشار و پژوهش',7 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'Unipedia Scholar','کشف، انتشار و تولید علم با مشارکت دانشگاه‌ها','## هدف

Unipedia Scholar فضای علمی برای یافتن و انتشار مقاله‌های دانشگاهی، پایان‌نامه، پیش‌چاپ، گزارش، مجموعه‌داده، نرم‌افزار پژوهشی و روش تحقیق است. هدف صرفاً ساخت موتور جست‌وجو نیست؛ پژوهشگر بتواند دانش تازه تولید کند، همکاری پیدا کند و روش و نتایج خود را مستند کند؛ خواننده بتواند مفاهیم پیش‌نیاز اثر را بیاموزد.

## قابلیت‌های پیشنهادی

جست‌وجو بر اساس عنوان، نویسنده، مؤسسه، موضوع و سال؛ فیلتر نوع اثر، دسترسی آزاد و وضعیت انتشار؛ صفحه اثر شامل چکیده، نویسندگان و نقش‌ها، وابستگی، DOI، نسخه، منابع، پیوند ناشر و استناد؛ ذخیره، فهرست مطالعه و خروجی BibTeX/RIS؛ اتصال پژوهش به مفاهیم دانشنامه، دروس و پروژه‌ها؛ آثار پژوهشگر و مؤسسه؛ پیشنهاد پژوهش مرتبط و همکاری.

## یکپارچه‌سازی با زیرساخت علمی

| منبع | کاربرد مورد نظر |
| --- | --- |
| [OpenAlex](https://openalex.org/) | کشف و پیوند آثار، افراد، مؤسسات و موضوعات |
| [Crossref](https://www.crossref.org/) | فراداده کتاب‌شناختی و DOI |
| [ORCID](https://orcid.org/) | پیوند هویت پژوهشگر |
| [ROR](https://ror.org/) | شناسه مؤسسه پژوهشی |
| [CRediT](https://credit.niso.org/) | نقش‌های مشارکت در پژوهش |

این سرویس‌ها گزینه‌های بررسی و یکپارچه‌سازی هستند، نه اتصال فعال. هزینه، شرایط استفاده، سهمیه و کیفیت پوشش باید پیش از اجرا ارزیابی شوند.

## انتشار و اعتبار

اثر نمایه‌شده بیرونی با اثر منتشرشده داخل پلتفرم فرق دارد. پیش‌چاپ، مقاله داوری‌شده، پایان‌نامه، نسخه اصلاحی و اثر پس‌گرفته‌شده باید وضعیت مستقل داشته باشند. بازبینی دانشنامه یا تعدیل محتوا معادل داوری همتا (Peer Review) نیست. استناد، مجوز، منشأ داده و پیوند نسخه اصلی لازم‌اند. متن کامل فقط با اختیار و مجوز مناسب میزبانی می‌شود. امکان استناد به روش و داده و توضیح محدودیت بازتولید اهمیت دارد.

شاخص‌های استنادی بر اساس منبع، رشته، بازه و تاریخ به‌روزرسانی تفسیر می‌شوند؛ با XP، لایک و رتبه تمرین ترکیب نمی‌شوند.

## وضعیت

Unipedia Scholar، نمایه علمی، پیوند DOI/ORCID/ROR، ثبت اثر پژوهشی و سامانه داوری علمی هنوز در نقشه راه هستند. ابتدا کشف فراداده و اتصال آثار به پروفایل و دانشنامه، سپس جریان انتشار پژوهش با مشارکت واقعی دانشگاه‌ها آزمایش می‌شود.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='scholar' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'opportunities','افراد و سازمان‌ها',8 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'Opportunities و اتصال دانشگاه به صنعت','فرصت‌های علمی، حرفه‌ای و همکاری','## مأموریت فرصت‌ها

تبدیل دانش، مشارکت و آثار واقعی به فرصت یادگیری و همکاری؛ نه تبدیل Unipedia به شبکه استخدام عمومی بدون هسته آموزشی.

| دسته | نمونه |
| --- | --- |
| Jobs | فرصت شغلی |
| Internships | کارآموزی |
| Research | همکاری پژوهشی، دستیار پژوهش |
| Scholarships | بورسیه و فرصت تحصیلی |
| Projects | پروژه مهندسی و مشارکت متن‌باز |
| Co-founders | هم‌تیمی و هم‌بنیان‌گذار |

هر فرصت می‌تواند ناشر، نوع، شرح، شرایط، مهارت‌های لازم، زمان، وضعیت، شیوه تماس و منبع داشته باشد. افراد و سازمان‌ها می‌توانند پس از احراز دسترسی، فرصت ثبت کنند. فرصت منقضی یا نامعتبر باید مشخص و قابل گزارش باشد.

## اتصال به دانش

فرد در مسیر DevOps می‌تواند به پروژه‌های واقعی تحویل نرم‌افزار یا کارآموزی مرتبط برسد. دانشگاه و شرکت می‌توانند نیاز تخصصی را به مفاهیم و مسیرها ارجاع دهند. مسیر یادگیری می‌تواند خلأ دانش موردنیاز فرصت را نشان دهد، بدون وعده استخدام. آثار عمومی، رزومه و هدف انتخابی به همراه رضایت کاربر می‌توانند مبنای پیشنهاد باشند.

## محدودیت‌ها

اطلاعات خصوصی مطالعه، نمره، رفتار و ضعف کاربر به کارفرما داده نمی‌شود. امتیاز بازی‌وارسازی یا تعداد دنبال‌کننده معادل صلاحیت استخدام نیست. پیشنهادها نباید تبعیض‌آمیز یا جایگزین ارزیابی انسانی باشند. اعتبار ناشر، کنترل هرزنامه، امنیت تماس و امکان گزارش فرصت‌های نامعتبر ضروری است.

## وضعیت

این بخش پیشنهاد محصول است؛ ثبت فرصت، درخواست همکاری، پیام‌رسان، تطبیق فرصت و فرایند استخدام هنوز پیاده‌سازی نشده‌اند. نخستین پایلوت با فرصت‌های واقعی یک گروه دانشگاهی یا صنعتی ارزیابی می‌شود.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='opportunities' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'architecture','معماری و اجرا',9 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'معماری اکوسیستم و حاکمیت','چهار گراف، زیرساخت و اعتماد','## چهار لایه ارتباط

| گراف | موجودیت‌ها و روابط |
| --- | --- |
| Knowledge Graph | مفهوم، مهارت، پیش‌نیاز، کاربرد و مسیر |
| Research Graph | اثر، نویسنده، مؤسسه، استناد، داده و روش |
| Social Graph | افراد، سازمان، عضویت، دوستی و همکاری |
| Opportunity Graph | فرصت، مهارت، پروژه و مسیر حرفه‌ای |

مستندات پروژه پل بین این گراف‌ها هستند. هر موجودیت هویت پایدار، منشأ، وضعیت و مجوز مشخص دارد. گراف‌ها در ابتدا مدل منطقی هستند و الزام به استفاده از پایگاه گراف جداگانه ندارند. Postgres/Supabase برای MVP کافی است؛ زیرساخت پیچیده پس از مشاهده نیاز مقیاس توسعه می‌یابد.

## وضعیت فنی فعلی

رابط Next.js با فارسی RTL و انگلیسی، GitHub و انتشار Vercel؛ اطلاعات مقاله، سؤال، نسخه و حساب در اسکیمای اختصاصی Supabase؛ فایل‌های پیوست در Storage؛ رندر Markdown امن؛ نقش‌های حساب و بازبینی نسخه؛ جداول بازخورد، دوستی، تنظیمات، تلاش تمرین، رتبه و ظاهر پروفایل. مستندات توسعه قبلی با Fumadocs در GitHub باقی مانده‌اند.

پایلوت مستندات رسمی محصول از document_spaces، documents و document_revisions استفاده می‌کند. فضای مستندات به پروفایل ناشر متصل است؛ صفحات مرتب و نسخه‌های منتشرشده مستقل از مدخل‌های دانشنامه‌اند. در این فاز سرور فقط دسترسی خواندن دارد، انتشار مدیریت‌شده است و API ویرایش عمومی وجود ندارد.

## مدل توسعه آینده

organizations و organization_members؛ projects؛ document_spaces و سلسله‌مراتب صفحات؛ publications و publication_authors؛ affiliations و credentials؛ experiences و education؛ skills و evidence_links؛ opportunities؛ content_links و licenses. جداسازی هویت و اعتبار، سیاست عضویت و مالکیت، تاریخچه و مسیر مهاجرت قبل از اتصال عمومی لازم است.

## حاکمیت و بازخورد

دانشنامه و مستند سازمانی حاکمیت متفاوت دارند. بازخورد و گزارش به نسخه مشخص متصل شوند؛ بازبین مستقل، ثبت دلیل و امکان اصلاح. داده عمومی و خصوصی، کنترل دسترسی سمت سرور و حداقل دسترسی پایگاه داده جدا باشند. هیچ ادعای علمی یا سازمانی صرفاً بر اساس محبوبیت تأیید نشود.

توسعه فیدبک‌محور: انتشار کوچک، استفاده، تحلیل جست‌وجوی بدون نتیجه و بازخورد، گفتگو با کاربران، اولویت‌بندی و اصلاح. Public roadmap و changelog شفاف، با امکان پیشنهاد و پیگیری؛ Featurebase یا Fider گزینه بررسی‌اند، نه ابزار فعال. تصمیم‌ها با ارزش یادگیری، کیفیت، هزینه، ریسک و شواهد سنجیده می‌شوند.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='architecture' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO documents(space_id,slug,section,position) SELECT id,'roadmap','معماری و اجرا',10 FROM document_spaces WHERE id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') ON CONFLICT(space_id,slug) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) SELECT d.id,1,'وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها','تفکیک امکانات موجود، پایلوت و برنامه توسعه','## وضعیت محصول در این ثبت

| حوزه | وضعیت |
| --- | --- |
| Wiki، مقاله و سؤال، نسخه‌بندی و بازبینی | موجود |
| درس مدار ۱، ویدیوهای مرتبط، مسیرهای اولیه شغلی و آکادمیک | موجود؛ محتوا و پوشش نیازمند تکمیل |
| پروفایل، دوستی، رأی، گزارش، داشبورد و رتبه | در کد موجود؛ آزمون یکپارچه و اثربخشی نیازمند تکمیل |
| Collaborative Filtering | نسخه ساده داوطلبانه؛ نیازمند داده کافی و اعتبارسنجی |
| جست‌وجوی زنده YouTube | مشروط به پیکربندی کلید API |
| مستندات در پروفایل گروه | پایلوت انتشار مدیریت‌شده و خواندنی |
| CV، سوابق، نوع هویت و نقش‌های تخصصی | برنامه توسعه |
| سازمان، دانشگاه، اعضا، پروژه و انتشار مستندات توسط کاربران | برنامه توسعه |
| Scholar، DOI، ORCID، نمایه و انتشار پژوهش | برنامه توسعه |
| فرصت‌ها، همکاری پژوهشی و شغلی | برنامه توسعه |
| گراف کامل و یادگیری تطبیقی | برنامه توسعه |

## ترتیب پیشنهادی توسعه

۱. تثبیت تجربه موجود و کیفیت محتوا، بازخورد و حساب‌ها؛ تکمیل پروفایل علمی و حرفه‌ای.

۲. صفحه سازمان‌ها و دانشگاه‌ها، واحدها و عضویت؛ پروژه‌ها و فضای مستندات قابل مدیریت با کنترل دسترسی و نسخه.

۳. Scholar: کشف فراداده علمی، شناسه‌ها و نمایش آثار در پروفایل؛ انتشار علمی با وضعیت روشن.

۴. پیوند دانشنامه به مستندات و پژوهش، مسیرهای کاربردی و مشارکت دانشگاهی.

۵. فرصت‌های پژوهشی، کارآموزی، کار و پروژه، با تأیید ناشر و حفظ حریم خصوصی.

۶. پیشنهاددهنده ترکیبی برای یادگیری، پژوهش و فرصت‌ها؛ بهبود بر اساس شواهد.

این فازها تعهد زمانی نیستند و با بازخورد قابل جابه‌جایی‌اند.

## تصمیم‌های ثبت‌شده

| شناسه | تصمیم |
| --- | --- |
| PD-001 | برند Unipedia و شعار Learn Everything. |
| PD-002 | مأموریت یادگیری و کاربرد دانش، گسترش به تولید و اشتراک علم |
| PD-003 | هویت مرجع مشترک دانش؛ تجربه‌های متفاوت مستندات مستقل |
| PD-004 | روابط و پیش‌نیازها و مسیرهای چندگانه |
| PD-005 | UX ساده و توسعه معماری تدریجی |
| PD-006 | توسعه مبتنی بر بازخورد |
| PD-009 | رابط خنثی، محتوای آموزشی رنگی |
| PD-010 | اولویت‌بندی جمعی، علمی و شخصی؛ مسیر دانشگاه تا صنعت |
| PD-011 | Open Documentation و پروژه‌های واقعی |
| PD-012 | دانشگاه به‌عنوان ذی‌نفع، Scholar و تولید دانش |
| PD-013 | هویت حرفه‌ای و سازمانی، CV، آثار واقعی و فرصت‌ها |
| PD-014 | مستندات محصول در پروفایل ناشر گروه؛ حفظ /docs تا مهاجرت کامل |

## آزمایش و معیارها

تعداد کاربران دارای فعالیت یادگیری معنادار، موفقیت جست‌وجو، کیفیت و پوشش محتوا، زمان رسیدگی گزارش، حفظ یادگیری و توان حل مسئله جدید. برای مستندات، نرخ انتشار معتبر، ارتباط به مفاهیم و استفاده آموزشی؛ برای پژوهش، صحت تطبیق اثر و هویت و استفاده از منابع؛ برای فرصت‌ها، کیفیت و اعتبار و همکاری واقعی. این معیارها نیازمند تعریف عملیاتی و اعتبارسنجی‌اند؛ تعداد مقاله، لایک یا زمان حضور به تنهایی معیار موفقیت نیستند.

پایلوت مدار الکتریکی برای یادگیری، گروه یونی‌پدیا برای مستندات، و در آینده یک پروژه صنعتی و یک گروه دانشگاهی برای پژوهش و کاربرد. داده واقعی مشارکت دانشگاه و شرکت هنوز برای اثبات ارزش محصول جمع‌آوری نشده است.','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT id FROM document_spaces WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product') AND d.slug='roadmap' ON CONFLICT(document_id,version) DO NOTHING;
