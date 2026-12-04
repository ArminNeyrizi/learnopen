CREATE TABLE projects (
 id INTEGER PRIMARY KEY,
 owner_id INTEGER NOT NULL REFERENCES users(id),
 slug TEXT NOT NULL,
 title TEXT NOT NULL,
 description TEXT NOT NULL DEFAULT '',
 kind TEXT NOT NULL DEFAULT 'software',
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
 UNIQUE(owner_id,slug),
 UNIQUE(id,owner_id)
);
ALTER TABLE document_spaces ADD COLUMN project_id INTEGER REFERENCES projects(id);
CREATE INDEX document_spaces_project ON document_spaces(project_id);

CREATE TRIGGER project_space_owner_insert BEFORE INSERT ON document_spaces
WHEN NEW.project_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.id=NEW.project_id AND p.owner_id=NEW.owner_id)
BEGIN SELECT RAISE(ABORT,'project owner mismatch'); END;
CREATE TRIGGER project_space_owner_update BEFORE UPDATE OF owner_id,project_id ON document_spaces
WHEN NEW.project_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.id=NEW.project_id AND p.owner_id=NEW.owner_id)
BEGIN SELECT RAISE(ABORT,'project owner mismatch'); END;
INSERT INTO projects(owner_id,slug,title,description,kind,status)
SELECT id,'unipedia-software','Unipedia Software','پروژه توسعه نرم‌افزار و اکوسیستم دانش یونی‌پدیا؛ راهبرد، معماری، قابلیت‌ها و نقشه راه.','software','published' FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا' ON CONFLICT(owner_id,slug) DO NOTHING;
UPDATE document_spaces SET project_id=(SELECT p.id FROM projects p WHERE p.owner_id=document_spaces.owner_id AND p.slug='unipedia-software'),title='مستندات نرم‌افزار Unipedia' WHERE owner_id IN (SELECT id FROM users WHERE id=1 AND email IS NULL AND name='گروه آموزشی یونی‌پدیا') AND slug='product';
UPDATE documents SET position=position+1000 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product');
UPDATE documents SET position=0,section='محصول/راهبرد و معرفی' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='overview';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'مستندات رسمی محصول','معرفی مجموعه، دامنه و وضعیت توسعه','## Learn Everything.

Unipedia یک شبکهٔ [[doc:mission|یادگیری، تولید و اشتراک دانش]] و کاربرد آن است. این مجموعه، مستندات رسمی محصول و تصمیم‌های طراحی را در پروفایل ناشر گروه یونی‌پدیا گردآوری می‌کند.

[[doc:open-documentation|مستندات پروژه]] از مقاله‌های مرجع [[doc:knowledge|دانشنامه]] جدا هستند: در دانشنامه می‌خواهیم مفهوم علمی واحد باشد؛ در مستندات هر تیم می‌تواند تجربه و مسیر متفاوت خود را با مالکیت و نسخه‌بندی مشخص منتشر کند.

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

انتشار نخست و نسخه دوم، ۴ دسامبر ۲۰۲۶. جهت‌گیری‌های جدید محصول ثبت شده‌اند، اما ثبت در نقشه راه به معنی پیاده‌سازی نیست. صفحهٔ [[doc:roadmap|وضعیت قابلیت‌ها]] میان کد موجود، محدودیت‌ها و برنامه توسعه تفکیک می‌کند.

این مجموعه نخستین پایلوت مستندات وابسته به پروژه و پروفایل است. مسیر قدیمی /docs فعلاً محفوظ است؛ انتقال کامل آن و مدیریت خودخدمت [[doc:identities|سازمان‌ها]] در مرحلهٔ بعد انجام می‌شود.

## راه مطالعه

از فصل مأموریت و استراتژی آغاز کنید. سپس معماری دانش، مسیرهای یادگیری، مستندسازی، هویت حرفه‌ای، پژوهش، فرصت‌ها و در نهایت حاکمیت و نقشه راه را بخوانید.

## ساختار پروژه

این مجموعه در پروژه مستقل **Unipedia Software** متعلق به گروه یونی‌پدیا قرار دارد. هر پروژه می‌تواند مجموعه‌های مستندات جداگانه داشته باشد. کتابخانه پروژه‌ها، درخت پوشه‌ها و صفحه مطالعه سه نمای مستقل‌اند؛ پیوندهای قبلی همچنان معتبرند.

## مطالعه مرتبط

- [[doc:mission|مأموریت و چشم‌انداز]]
- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='overview' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=1,section='محصول/راهبرد و معرفی' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='mission';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'مأموریت و چشم‌انداز','یادگیری، تولید علم و کاربرد دانش','## مأموریت (Mission)

توانمندسازی همه برای تولید، اشتراک‌گذاری، یادگیری بهتر و به‌کارگیری دانش.

**Empower everyone to create, share, learn and apply knowledge.**

اصل قبلی، کمک به یادگیری بهتر و کاربرد دانش، حفظ می‌شود. دسترسی به اطلاعات به‌تنهایی هدف نهایی نیست؛ فهم، تمرین، استفاده، و [[doc:scholar|تولید دانش جدید]] اهمیت دارند.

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

تجربهٔ ساده، مشارکت باز، دانش معتبر، طراحی قابل توسعه و [[doc:roadmap|توسعه مبتنی بر بازخورد]]. پیچیدگی [[doc:architecture|گراف دانش]] و [[doc:recommendations|هوشمندی]] به تدریج وارد تجربه شود؛ نه قبل از اثبات نیاز. پوسته رابط خنثی و مینیمال با الهام از Vercel و تصاویر و رسانه‌های آموزشی رنگی و معنادار باقی می‌مانند.

## مطالعه مرتبط

- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:scholar|Unipedia Scholar]]
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='mission' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=2,section='محصول/دانش و یادگیری' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='knowledge';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'معماری دانش و مسیرهای یادگیری','دانش مرجع، گراف مفاهیم و دانشگاه تا صنعت','## یک دانش، چند مسیر

[[قانون اهم]] یا [[آشنایی با نظریهٔ گراف|نظریه گراف]] نباید به تعداد رشته‌ها و مقاطع مقاله تکراری داشته باشد. هویت مفهوم، توضیح علمی، منابع و تاریخچه از برنامه درسی مستقل‌اند. روش‌های تدریس و مثال‌های مکمل به همان مفهوم مرتبط می‌شوند.

درخت دانش یک نمای طبقه‌بندی است؛ یک مفهوم می‌تواند در چند شاخه قرار گیرد. روابط معنایی مانند جزء، نوع، تعمیم، کاربرد و ارتباط علمی با روابط پیش‌نیاز آموزشی یکسان نیستند. روابط سخت در یک مسیر مشخص نباید دور نامعتبر بسازند.

## مسیرها

| نوع مسیر | مثال |
| --- | --- |
| Academic | مهندسی کامپیوتر، مهندسی برق، ریاضی |
| Career | DevOps، MLOps، توسعه نرم‌افزار |
| Project-based | طراحی مدار، ساخت سامانه پایش یا اجرای آزمایش |
| Goal-based | آمادگی آزمون، حل مسئله یا کسب مهارت |

یک مسیر حرفه‌ای مانند [[app:path/mlops|MLOps]] از مفاهیم مشترک [[جبر خطی]]، [[احتمال شرطی و قاعدهٔ بیز|احتمال]]، [[یادگیری ماشین]]، [[مهندسی داده]] و عملیات نرم‌افزار استفاده می‌کند. مسیرها الزاماً رشتهٔ دانشگاهی نیستند. Unipedia باید شکاف بین دانش دانشگاهی و کاربرد حرفه‌ای را کم کند، بدون اینکه اعتبار دانشگاهی یا تضمین اشتغال ادعا کند.

## تجربه مطالعه

درسنامه با تعریف، پیش‌نیاز، مبانی، استدلال، مثال و تمرین؛ ویدیوهای مرتبط با همان مقاله؛ سؤال‌های تألیفی و راه‌حل؛ پیوند به منابع و [[doc:open-documentation|پروژه‌های واقعی]]. ویدیو به نسخهٔ مقاله متصل و پس از بازبینی منتشر می‌شود. پخش از منبع اصلی است، نه بازآپلود بدون مجوز.

## وضعیت و جهت آینده

در نسخهٔ موجود مسیرهای اولیه تحصیلی و شغلی، مقاله و بانک سؤال، درس [[app:course/circuits-1|مدار الکتریکی ۱]] و منابع ویدیویی وجود دارند. بعضی سرفصل‌ها هنوز برنامه توسعه‌اند. اتصال کنونی سرفصل‌ها با عنوان مقاله انجام می‌شود؛ شناسهٔ مستقل مفهوم، رفع ابهام و [[doc:architecture|گراف پیش‌نیاز]] کامل در نقشه راه هستند. ترتیب علمی متن اصلی باید حفظ شود؛ پیشنهادها و [[doc:recommendations|اولویت‌ها]] می‌توانند تغییر کنند.

## نمونه پیوندهای دانشنامه

- [[قانون اهم]]، [[قوانین کیرشهف]] و [[تحلیل گره]]: مبانی و روش‌های تحلیل مدار.
- [[آشنایی با نظریهٔ گراف|نظریه گراف]]: مفهوم مشترک میان نرم‌افزار و عملیات.
- [[احتمال شرطی و قاعدهٔ بیز]] و [[مشتق و نرخ تغییر]]: مبانی آماری و ریاضی.
- [[جبر خطی]] و [[یادگیری ماشین]]: موضوعات نیازمند تکمیل مقاله. اگر مقاله‌ای وجود ندارد، پیوند جست‌وجوی همان مفهوم را باز می‌کند.

## مطالعه مرتبط

- [[doc:recommendations|Intelligent Wiki و موتور پیشنهاددهنده]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:scholar|Unipedia Scholar]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='knowledge' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=3,section='محصول/دانش و یادگیری' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='recommendations';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'Intelligent Wiki و موتور پیشنهاددهنده','اولویت‌بندی جمعی، شخصی و علمی','## اولویت‌ها به جای تکثیر دانش

[[doc:knowledge|دانش مرجع]] برای همه مشترک است اما اولویت، نیاز و مسیر یادگیری متفاوت‌اند. کاربر باید همیشه امکان مشاهده ساختار کامل و انتخاب مسیر غیرشخصی را داشته باشد.

| معیار | معنا |
| --- | --- |
| Fundamental importance | اهمیت بنیادی و روابط علمی |
| Collective importance | تقاضا و نیاز جامعه یا گروه کاربران |
| Personal relevance | ارتباط با هدف، پیش‌دانسته و علاقه فرد |
| Knowledge gap | خلأ یادگیری بر اساس شواهد معتبر |
| Quality | کیفیت، صحت و تناسب آموزشی |

## معماری پیشنهادی

بازیابی گزینه‌ها (Candidate Generation) از محتوای مرتبط، مسیرها و رفتار جمعی؛ رتبه‌بندی (Ranking) با معیارهای بالا؛ رتبه‌بندی مجدد (Re-ranking) برای تنوع، کیفیت و [[doc:knowledge|پیش‌نیازهای ضروری]]. محبوبیت هرگز جایگزین اهمیت علمی نیست.

[[Content-based Filtering]] از ویژگی‌های محتوا استفاده می‌کند. [[Collaborative Filtering]] از الگوهای مشترک رفتار کاربران داوطلب کمک می‌گیرد. مدل ترکیبی در آینده می‌تواند [[Embedding|embedding]]، [[گراف دانش]]، یادگیری رتبه‌بندی و سنجش تسلط را اضافه کند.

## وضعیت موجود

نسخهٔ اولیه user-user collaborative filtering با مشارکت اختیاری، حداقل دو فعالیت مشترک مثبت و حداقل سه همسایه برای هر پیشنهاد طراحی شده است؛ بدون داده کافی پیشنهادها از مسیر هدف می‌آیند. نتایج با داده واقعی کاربران اعتبارسنجی نشده‌اند. مدل‌های عصبی، یادگیری تطبیقی و رتبه‌بندی چندهدفه هنوز پیاده‌سازی نشده‌اند.

## هدف و حریم خصوصی

هدف نهایی بهبود یادگیری و کاربرد دانش است نه کلیک، ماندگاری یا وابستگی. سیگنال‌های مطالعه، [[doc:professional-profile|پاسخ اول]]، پسند، بازخورد و هدف یادگیری باید با حداقل‌سازی داده و رضایت معتبر استفاده شوند. الگوهای خصوصی و هویت همسایه‌ها نباید فاش شوند؛ [[doc:opportunities|پیشنهاد شغلی]] هم نباید اطلاعات خصوصی یادگیری را به کارفرما منتقل کند.

## پیوندهای یادگیری مرتبط

[[Collaborative Filtering]]، [[سیستم پیشنهاددهنده]]، [[Embedding]] و [[آشنایی با نظریهٔ گراف|مبانی گراف]]. پیوند جست‌وجو برای مفاهیم فاقد مقاله با ظاهر متفاوت نمایش داده می‌شود.

## مطالعه مرتبط

- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='recommendations' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=4,section='اکوسیستم دانش/انتشار و پژوهش' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='open-documentation';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'Open Documentation و پروژه‌ها','مستندات افراد، شرکت‌ها و پروژه‌های واقعی','## دانش واحد، تجربه‌های متعدد

دانشنامه یک مرجع مشترک برای [[doc:knowledge|مفهوم علمی]] است؛ مستندات زمینه‌مند به فرد، گروه یا پروژه تعلق دارند. چند تیم می‌توانند طراحی یک سیستم مشابه را مستند کنند و روش، محدودیت‌ها و نتایج متفاوت خود را منتشر کنند.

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

هر مجموعه مستندات دارای ناشر، هویت پایدار، عنوان، صفحات مرتب و درختی، نسخه، تاریخچه، منابع و وضعیت مجوز خواهد بود. برای پروژه می‌توان معرفی، مسئله، پیش‌نیاز، [[doc:scholar|روش تحقیق]]، معماری، طراحی، ساخت، BOM، آزمون، نتایج، محدودیت‌ها و Lessons Learned را ثبت کرد.

[[doc:professional-profile|پروفایل فرد]] یا [[doc:identities|سازمان]] محل نمایش این آثار است. لینک دوطرفه بین مقاله علمی و مستند پروژه، یادگیری مبتنی بر مسئله و کاربرد واقعی را ممکن می‌کند. مثلاً [[قانون اهم]] به مستندات [[طراحی مدار]] اندازه‌گیری جریان متصل می‌شود.

## مالکیت و حاکمیت

ناشر باید مجاز به انتشار باشد؛ بازنشر اسرار، داده محرمانه و محتوای بدون مجوز پذیرفته نیست. عمومی بودن مستند به معنی مجوز استفاده مجدد نیست. مجوز صریح مانند CC BY یا CC BY-SA در صورت انتخاب ناشر نمایش داده می‌شود. اصلاحات در اختیار تیم صاحب مستند با گردش بازبینی و نسخه‌بندی است؛ گزارش خطا در دسترس جامعه خواهد بود. ادعای ناشر از دانش علمی اجماعی تفکیک می‌شود.

## مسیر اجرا

پایلوت فعلی: کتابخانه پروژه‌ها در پروفایل گروه یونی‌پدیا، پروژه مستقل نرم‌افزار Unipedia، مجموعه مستندات خواندنی، درخت پوشه‌ها، پیوند مفهومی و نسخه‌بندی سمت پایگاه داده. ایجاد و ویرایش مستندات توسط کاربران، مجوزهای سازمانی، ویرایش درخت و مدیریت پیوندهای مقاله، پشتیبانی از رسانه و Import از GitHub، Markdown، GitBook و PDF [[doc:roadmap|برنامه توسعه]]‌اند. نمایش Markdown امن با حفظ تجربه ناوبری مستندات اولویت دارد؛ اجرای MDX یا HTML دلخواه کاربر مجاز نیست.

سیلیکون نمونه پیشنهادی برای پایلوت یک پروژه مهندسی واقعی است؛ هیچ مستند خصوصی یا داده‌ای از سیلیکون در این مجموعه منتشر نشده است.

## مطالعه مرتبط

- [[doc:identities|هویت، نقش و صفحات سازمانی]]
- [[doc:scholar|Unipedia Scholar]]
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='open-documentation' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=5,section='اکوسیستم دانش/انتشار و پژوهش' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='scholar';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'Unipedia Scholar','کشف، انتشار و تولید علم با مشارکت دانشگاه‌ها','## هدف

Unipedia Scholar فضای علمی برای یافتن و انتشار مقاله‌های دانشگاهی، پایان‌نامه، پیش‌چاپ، گزارش، مجموعه‌داده، نرم‌افزار پژوهشی و روش تحقیق است. هدف صرفاً ساخت موتور جست‌وجو نیست؛ پژوهشگر بتواند دانش تازه تولید کند، [[doc:opportunities|همکاری]] پیدا کند و روش و نتایج خود را [[doc:open-documentation|مستند کند]]؛ خواننده بتواند [[doc:knowledge|مفاهیم پیش‌نیاز]] اثر را بیاموزد.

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

اثر نمایه‌شده بیرونی با اثر منتشرشده داخل پلتفرم فرق دارد. پیش‌چاپ، مقاله داوری‌شده، پایان‌نامه، نسخه اصلاحی و اثر پس‌گرفته‌شده باید وضعیت مستقل داشته باشند. بازبینی دانشنامه یا تعدیل محتوا معادل [[داوری همتا]] (Peer Review) نیست. استناد، مجوز، [[doc:architecture|منشأ داده]] و پیوند نسخه اصلی لازم‌اند. متن کامل فقط با اختیار و مجوز مناسب میزبانی می‌شود. امکان استناد به روش و داده و توضیح محدودیت بازتولید اهمیت دارد.

شاخص‌های استنادی بر اساس منبع، رشته، بازه و تاریخ به‌روزرسانی تفسیر می‌شوند؛ با XP، لایک و رتبه تمرین ترکیب نمی‌شوند.

## وضعیت

Unipedia Scholar، نمایه علمی، پیوند DOI/ORCID/ROR، ثبت اثر پژوهشی و سامانه داوری علمی هنوز در نقشه راه هستند. ابتدا کشف فراداده و اتصال آثار به [[doc:professional-profile|پروفایل]] و دانشنامه، سپس جریان انتشار پژوهش با مشارکت واقعی [[doc:identities|دانشگاه‌ها]] آزمایش می‌شود.

## مطالعه مرتبط

- [[doc:identities|هویت، نقش و صفحات سازمانی]]
- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='scholar' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=6,section='اکوسیستم دانش/افراد و سازمان‌ها' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='identities';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'هویت، نقش و صفحات سازمانی','مدل هویت فردی و نهادی و اعتبار وابستگی‌ها','## مدل هویت

نوع موجودیت، نقش تخصصی و وابستگی را جدا نگه می‌داریم. حساب ورود متعلق به فرد است و اشخاص مجاز صفحات سازمان را مدیریت می‌کنند. انتخاب [[doc:professional-profile|برچسب حرفه‌ای]] به‌تنهایی مجوز مدیریت یا تأیید هویت ایجاد نمی‌کند.

| نوع موجودیت | نمونه |
| --- | --- |
| Individual | دانشجو، استاد، مهندس، پژوهشگر، کارآفرین |
| Organization | شرکت، استارتاپ، دانشگاه، مؤسسه تحقیقاتی، انجمن |
| Academic Unit | دانشکده، گروه آموزشی، آزمایشگاه، مرکز پژوهشی |
| Community | تیم مهندسی، گروه مطالعاتی، جامعه متن‌باز |

یک فرد می‌تواند چند نقش تخصصی و چند وابستگی هم‌زمان داشته باشد. نقش‌ها در پروفایل مانند برچسب قابل مشاهده‌اند. نقش عضویت و دسترسی (مالک، مدیر، نویسنده، بازبین) جدا از نقش حرفه‌ای است. سازمان‌ها می‌توانند واحدهای زیرمجموعه و [[doc:open-documentation|پروژه‌ها]] و آثار خود را نمایش دهند.

## دانشگاه، ذی‌نفع اصلی

دانشگاه‌ها و گروه‌های علمی شریک تولید و انتشار دانش‌اند، نه صرفاً مصرف‌کننده محتوا. صفحات دانشگاه می‌توانند دروس، استادان، گروه‌ها، آزمایشگاه‌ها، [[doc:scholar|پژوهش‌ها]]، پایان‌نامه‌ها، مستندات آموزشی و [[doc:opportunities|فرصت‌های علمی]] را نشان دهند. ارتباط شرکت‌ها با دانشگاه و کشف همکار یا کارآموز از طریق آثار و مهارت‌های قابل بررسی اهمیت دارد.

## اعتبار و حریم خصوصی

اطلاعات خوداظهاری، وابستگی تأییدشده توسط مؤسسه، اثر متصل به شناسه معتبر و مهارت مستندشده چهار نوع شاهد متفاوت‌اند. نمایش نام یا نشان دانشگاه به معنی تأیید رسمی نیست. دعوت، پذیرش عضویت، [[doc:architecture|مدیریت مجوزها]]، خروج، انتقال مالکیت و گزارش جعل هویت لازم‌اند. اطلاعات خصوصی دانشگاهی و شغلی بدون مجوز منتشر نمی‌شوند.

## وضعیت

پروفایل شخصی، آواتار و آمار مشارکت در محصول موجودند. انتخاب نوع موجودیت، برچسب‌های حرفه‌ای، صفحه دانشگاه و شرکت، مدیریت عضویت و تأیید سازمانی هنوز [[doc:roadmap|برنامه توسعه]]‌اند. گروه یونی‌پدیا در پایلوت ناشر موجود محتواست، نه یک سازمان مستقل با سامانه عضویت کامل.

## مطالعه مرتبط

- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:scholar|Unipedia Scholar]]
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='identities' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=7,section='اکوسیستم دانش/افراد و سازمان‌ها' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='professional-profile';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'پروفایل علمی و حرفه‌ای و CV','هویت مبتنی بر آثار واقعی و شبکه تخصصی','## Professional Knowledge Portfolio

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

کاربر باید کنترل کند کدام بخش و اطلاعات تماس را عمومی می‌کند. برای رزومه، ادعاهای خوداظهاری از سوابق دارای سند یا تأیید مؤسسه جدا شوند. مهارت‌ها می‌توانند به [[doc:open-documentation|پروژه و اثر]] ارجاع دهند؛ امتیاز تمرین گواهی توانایی حرفه‌ای نیست. فایل رزومه باید امن، با محدودیت نوع و اندازه، و قابل حذف باشد.

## جامعه و بازی‌وارسازی

[[app:community|دوستی]] با درخواست دوطرفه، پذیرش و مسدودکردن؛ مشاهده مشارکت‌های عمومی دوستان؛ پسند و نپسند نسخه، گزارش خطا و [[doc:architecture|صف بازبینی]]؛ حفظ اعتبار طراح اصلی [[app:questions|سؤال]]. [[app:dashboard|داشبورد خصوصی]] برای فعالیت، عملکرد و مشارکت. [[app:leaderboard|رتبه‌بندی عمومی]] داوطلبانه.

قواعد XP اولیه: ۵ برای پاسخ صحیح اول، ۲۰ برای سؤال غیرنمونه تأییدشده، ۳۰ برای مقاله غیرنمونه، ۵ برای ویرایش معتبر مطلب دیگران (یک بار برای هر مطلب). این قواعد فرضیه‌اند و با داده معتبر اصلاح می‌شوند. لایک یا گزارش تکراری و محتوای نمونه نباید امتیاز بسازند.

## وضعیت

پروفایل اجتماعی، دوستی، رأی، گزارش، داشبورد و امتیازها در کد موجودند؛ تجربه کاربری کامل و قواعد انگیزشی نیازمند آزمون است. CV ساختاریافته، سوابق شغلی و تحصیلی، شواهد مهارت، برچسب حرفه‌ای، پیام‌رسان و فرصت [[doc:opportunities|همکاری]] برنامه توسعه‌اند.

## مطالعه مرتبط

- [[doc:identities|هویت، نقش و صفحات سازمانی]]
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]
- [[doc:scholar|Unipedia Scholar]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='professional-profile' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=8,section='اکوسیستم دانش/افراد و سازمان‌ها' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='opportunities';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'Opportunities و اتصال دانشگاه به صنعت','فرصت‌های علمی، حرفه‌ای و همکاری','## مأموریت فرصت‌ها

تبدیل دانش، مشارکت و آثار واقعی به فرصت یادگیری و همکاری؛ نه تبدیل Unipedia به شبکه استخدام عمومی بدون هسته آموزشی.

| دسته | نمونه |
| --- | --- |
| Jobs | فرصت شغلی |
| Internships | کارآموزی |
| Research | همکاری پژوهشی، دستیار پژوهش |
| Scholarships | بورسیه و فرصت تحصیلی |
| Projects | پروژه مهندسی و مشارکت متن‌باز |
| Co-founders | هم‌تیمی و هم‌بنیان‌گذار |

هر فرصت می‌تواند ناشر، نوع، شرح، شرایط، مهارت‌های لازم، زمان، وضعیت، شیوه تماس و منبع داشته باشد. افراد و [[doc:identities|سازمان‌ها]] می‌توانند پس از احراز دسترسی، فرصت ثبت کنند. فرصت منقضی یا نامعتبر باید مشخص و قابل گزارش باشد.

## اتصال به دانش

فرد در مسیر [[app:path/devops|DevOps]] می‌تواند به پروژه‌های واقعی تحویل نرم‌افزار یا کارآموزی مرتبط برسد. دانشگاه و شرکت می‌توانند نیاز تخصصی را به [[doc:knowledge|مفاهیم و مسیرها]] ارجاع دهند. مسیر یادگیری می‌تواند خلأ دانش موردنیاز فرصت را نشان دهد، بدون وعده استخدام. آثار عمومی، [[doc:professional-profile|رزومه]] و هدف انتخابی به همراه رضایت کاربر می‌توانند مبنای [[doc:recommendations|پیشنهاد]] باشند.

## محدودیت‌ها

اطلاعات خصوصی مطالعه، نمره، رفتار و ضعف کاربر به کارفرما داده نمی‌شود. امتیاز بازی‌وارسازی یا تعداد دنبال‌کننده معادل صلاحیت استخدام نیست. پیشنهادها نباید تبعیض‌آمیز یا جایگزین ارزیابی انسانی باشند. اعتبار ناشر، کنترل هرزنامه، امنیت تماس و امکان گزارش فرصت‌های نامعتبر ضروری است.

## وضعیت

این بخش پیشنهاد محصول است؛ ثبت فرصت، درخواست همکاری، پیام‌رسان، تطبیق فرصت و فرایند استخدام هنوز پیاده‌سازی نشده‌اند. نخستین پایلوت با فرصت‌های واقعی یک گروه دانشگاهی یا صنعتی ارزیابی می‌شود.

## مطالعه مرتبط

- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:recommendations|Intelligent Wiki و موتور پیشنهاددهنده]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='opportunities' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=9,section='توسعه/معماری و حاکمیت' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='architecture';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'معماری اکوسیستم و حاکمیت','چهار گراف، زیرساخت و اعتماد','## چهار لایه ارتباط

| گراف | موجودیت‌ها و روابط |
| --- | --- |
| Knowledge Graph | مفهوم، مهارت، پیش‌نیاز، کاربرد و مسیر |
| Research Graph | اثر، نویسنده، مؤسسه، استناد، داده و روش |
| Social Graph | افراد، سازمان، عضویت، دوستی و همکاری |
| Opportunity Graph | فرصت، مهارت، پروژه و مسیر حرفه‌ای |

[[doc:open-documentation|مستندات پروژه]] پل بین این [[doc:recommendations|گراف‌ها]] هستند. هر موجودیت هویت پایدار، منشأ، وضعیت و مجوز مشخص دارد. گراف‌ها در ابتدا مدل منطقی هستند و الزام به استفاده از پایگاه گراف جداگانه ندارند. [[PostgreSQL|Postgres]]/Supabase برای MVP کافی است؛ زیرساخت پیچیده پس از مشاهده نیاز مقیاس توسعه می‌یابد.

## وضعیت فنی فعلی

رابط [[Next.js]] با فارسی RTL و انگلیسی، GitHub و انتشار Vercel؛ اطلاعات مقاله، سؤال، نسخه و حساب در اسکیمای اختصاصی Supabase؛ فایل‌های پیوست در Storage؛ رندر [[Markdown]] امن؛ نقش‌های حساب و بازبینی نسخه؛ جداول بازخورد، دوستی، تنظیمات، تلاش تمرین، رتبه و ظاهر پروفایل. مستندات توسعه قبلی با Fumadocs در GitHub باقی مانده‌اند.

مستندات رسمی محصول از projects، document_spaces، documents و document_revisions استفاده می‌کند. پروژه به پروفایل ناشر، مجموعه به پروژه و صفحات درختی به مجموعه متصل‌اند؛ نسخه‌های منتشرشده مستقل از مدخل‌های دانشنامه‌اند. در این فاز سرور فقط دسترسی خواندن دارد، انتشار مدیریت‌شده است و API ویرایش عمومی وجود ندارد.

## مدل توسعه آینده

organizations و organization_members؛ projects؛ document_spaces و سلسله‌مراتب صفحات؛ [[doc:scholar|publications]] و publication_authors؛ affiliations و credentials؛ [[doc:professional-profile|experiences]] و education؛ skills و evidence_links؛ opportunities؛ content_links و licenses. جداسازی هویت و اعتبار، سیاست [[doc:identities|عضویت]] و مالکیت، تاریخچه و مسیر مهاجرت قبل از اتصال عمومی لازم است.

## حاکمیت و بازخورد

دانشنامه و مستند سازمانی حاکمیت متفاوت دارند. بازخورد و گزارش به نسخه مشخص متصل شوند؛ بازبین مستقل، ثبت دلیل و امکان اصلاح. داده عمومی و خصوصی، کنترل دسترسی سمت سرور و حداقل دسترسی پایگاه داده جدا باشند. هیچ ادعای علمی یا سازمانی صرفاً بر اساس محبوبیت تأیید نشود.

[[doc:roadmap|توسعه فیدبک‌محور]]: انتشار کوچک، استفاده، تحلیل جست‌وجوی بدون نتیجه و بازخورد، گفتگو با کاربران، اولویت‌بندی و اصلاح. Public roadmap و changelog شفاف، با امکان پیشنهاد و پیگیری؛ Featurebase یا Fider گزینه بررسی‌اند، نه ابزار فعال. تصمیم‌ها با ارزش یادگیری، کیفیت، هزینه، ریسک و شواهد سنجیده می‌شوند.

## ساختار واقعی پروژه و مستندات

در این انتشار، جدول projects هویت مستقل پروژه را نگه می‌دارد. document_spaces به پروژه وابسته است و documents مسیر پوشه‌ها و ترتیب صفحات را دارد. document_revisions نسخه‌های منتشرشده را حفظ می‌کند. خواندن پروژه و مستندات عمومی با کنترل مالک و وضعیت انتشار انجام می‌شود. ویرایش و ایجاد پروژه از رابط کاربران هنوز فعال نیست.

## مطالعه مرتبط

- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:recommendations|Intelligent Wiki و موتور پیشنهاددهنده]]
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='architecture' ON CONFLICT(document_id,version) DO NOTHING;
UPDATE documents SET position=10,section='توسعه/نقشه راه و تصمیم‌ها' WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND slug='roadmap';
INSERT INTO document_revisions(document_id,version,title,summary,body,published_at)
SELECT d.id,2,'وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها','تفکیک امکانات موجود، پایلوت و برنامه توسعه','## وضعیت محصول در این ثبت

| حوزه | وضعیت |
| --- | --- |
| Wiki، مقاله و سؤال، نسخه‌بندی و بازبینی | موجود |
| درس مدار ۱، ویدیوهای مرتبط، مسیرهای اولیه شغلی و آکادمیک | موجود؛ محتوا و پوشش نیازمند تکمیل |
| پروفایل، دوستی، رأی، گزارش، داشبورد و رتبه | در کد موجود؛ آزمون یکپارچه و اثربخشی نیازمند تکمیل |
| Collaborative Filtering | نسخه ساده داوطلبانه؛ نیازمند داده کافی و اعتبارسنجی |
| جست‌وجوی زنده YouTube | مشروط به پیکربندی کلید API |
| مستندات در پروفایل گروه | پایلوت پروژه و مجموعه مستندات درختی و مرتبط؛ انتشار مدیریت‌شده |
| CV، سوابق، نوع هویت و نقش‌های تخصصی | برنامه توسعه |
| سازمان، دانشگاه، اعضا، پروژه و انتشار مستندات توسط کاربران | برنامه توسعه |
| Scholar، DOI، ORCID، نمایه و انتشار پژوهش | برنامه توسعه |
| فرصت‌ها، همکاری پژوهشی و شغلی | برنامه توسعه |
| گراف کامل و یادگیری تطبیقی | برنامه توسعه |

## ترتیب پیشنهادی توسعه

۱. تثبیت تجربه موجود و کیفیت محتوا، بازخورد و حساب‌ها؛ تکمیل [[doc:professional-profile|پروفایل علمی و حرفه‌ای]].

۲. صفحه [[doc:identities|سازمان‌ها و دانشگاه‌ها]]، واحدها و عضویت؛ پروژه‌ها و [[doc:open-documentation|فضای مستندات]] قابل مدیریت با کنترل دسترسی و نسخه.

۳. [[doc:scholar|Scholar]]: کشف فراداده علمی، شناسه‌ها و نمایش آثار در پروفایل؛ انتشار علمی با وضعیت روشن.

۴. پیوند دانشنامه به مستندات و پژوهش، مسیرهای کاربردی و مشارکت دانشگاهی.

۵. [[doc:opportunities|فرصت‌های پژوهشی]]، کارآموزی، کار و پروژه، با تأیید ناشر و حفظ حریم خصوصی.

۶. [[doc:recommendations|پیشنهاددهنده ترکیبی]] برای یادگیری، پژوهش و فرصت‌ها؛ بهبود بر اساس شواهد.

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
| PD-015 | پروژه مستقل، مجموعه مستندات، ناوبری درختی و پیوند دانشنامه |

## آزمایش و معیارها

تعداد کاربران دارای فعالیت یادگیری معنادار، موفقیت جست‌وجو، کیفیت و پوشش محتوا، زمان رسیدگی گزارش، حفظ یادگیری و توان حل مسئله جدید. برای مستندات، نرخ انتشار معتبر، ارتباط به مفاهیم و استفاده آموزشی؛ برای پژوهش، صحت تطبیق اثر و هویت و استفاده از منابع؛ برای فرصت‌ها، کیفیت و اعتبار و همکاری واقعی. این معیارها نیازمند تعریف عملیاتی و اعتبارسنجی‌اند؛ تعداد مقاله، لایک یا زمان حضور به تنهایی معیار موفقیت نیستند.

پایلوت [[app:course/circuits-1|مدار الکتریکی]] برای یادگیری، گروه یونی‌پدیا برای مستندات، و در آینده یک پروژه صنعتی و یک گروه دانشگاهی برای پژوهش و کاربرد. داده واقعی مشارکت دانشگاه و شرکت هنوز برای اثبات ارزش محصول جمع‌آوری نشده است.

## مطالعه مرتبط

- [[doc:mission|مأموریت و چشم‌انداز]]
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:scholar|Unipedia Scholar]]','2026-12-04 00:00:00' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND s.slug='product') AND d.slug='roadmap' ON CONFLICT(document_id,version) DO NOTHING;
