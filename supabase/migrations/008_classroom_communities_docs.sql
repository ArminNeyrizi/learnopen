SET LOCAL search_path=unipedia,pg_catalog;
DO $classroom_docs$
BEGIN
 PERFORM pg_advisory_xact_lock(129144611,2);
 IF (SELECT count(*) FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published'))<>1 THEN RAISE EXCEPTION 'Official documentation package missing or ambiguous'; END IF;
 IF (SELECT count(*) FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published'))<>11 THEN RAISE EXCEPTION 'Unexpected documentation page count; review concurrent changes'; END IF;
 IF (SELECT count(*) FROM documents d JOIN document_revisions v ON v.document_id=d.id WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND v.version=(SELECT max(a.version) FROM document_revisions a WHERE a.document_id=d.id) AND v.version=2 AND ((d.slug='overview' AND v.body='## Learn Everything.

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
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]') OR (d.slug='knowledge' AND v.body='## یک دانش، چند مسیر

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
- [[doc:scholar|Unipedia Scholar]]') OR (d.slug='recommendations' AND v.body='## اولویت‌ها به جای تکثیر دانش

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
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]') OR (d.slug='identities' AND v.body='## مدل هویت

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
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]') OR (d.slug='professional-profile' AND v.body='## Professional Knowledge Portfolio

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
- [[doc:scholar|Unipedia Scholar]]') OR (d.slug='architecture' AND v.body='## چهار لایه ارتباط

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
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]') OR (d.slug='roadmap' AND v.body='## وضعیت محصول در این ثبت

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
- [[doc:scholar|Unipedia Scholar]]')))<>7 THEN RAISE EXCEPTION 'Source versions changed; do not overwrite'; END IF;
 -- Data-only update of the existing official software documentation package.
-- No application tables, permissions, or classroom integrations are changed.
UPDATE documents SET position=position+1000 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published');
UPDATE documents SET position=0 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='overview';
UPDATE documents SET position=1 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='mission';
UPDATE documents SET position=2 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='knowledge';
UPDATE documents SET position=3 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='recommendations';
INSERT INTO documents(space_id,slug,section,position) SELECT s.id,'classroom','کلاس و یادگیری جمعی/مدیریت آموزش',4 FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') ON CONFLICT(space_id,slug) DO UPDATE SET section=excluded.section,position=excluded.position;
INSERT INTO documents(space_id,slug,section,position) SELECT s.id,'assessments','کلاس و یادگیری جمعی/مدیریت آموزش',5 FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') ON CONFLICT(space_id,slug) DO UPDATE SET section=excluded.section,position=excluded.position;
INSERT INTO documents(space_id,slug,section,position) SELECT s.id,'live-sessions','کلاس و یادگیری جمعی/مدیریت آموزش',6 FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') ON CONFLICT(space_id,slug) DO UPDATE SET section=excluded.section,position=excluded.position;
INSERT INTO documents(space_id,slug,section,position) SELECT s.id,'communities','کلاس و یادگیری جمعی/جامعه‌های علمی',7 FROM document_spaces s WHERE s.id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') ON CONFLICT(space_id,slug) DO UPDATE SET section=excluded.section,position=excluded.position;
UPDATE documents SET position=8 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='open-documentation';
UPDATE documents SET position=9 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='scholar';
UPDATE documents SET position=10 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='identities';
UPDATE documents SET position=11 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='professional-profile';
UPDATE documents SET position=12 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='opportunities';
UPDATE documents SET position=13 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='architecture';
UPDATE documents SET position=14 WHERE space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND slug='roadmap';
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,1,'Unipedia Classroom — طراحی محصول','سیستم مدیریت یادگیری دانش‌محور؛ کلاس استاد، درسنامه، عضویت و برنامه آموزش','## مسئله و فرصت

Unipedia در کنار یادگیری مستقل، تولید و انتشار دانش، باید آموزش روزمره استادان، معلمان و گروه‌های آموزشی را نیز پوشش دهد. هدف ساخت LMS مستقل و تکرار محتوای Moodle نیست؛ **Knowledge-centric LMS** بر [[doc:knowledge|دانش مرجع مشترک]]، بانک سؤال، ویدیو، پروژه و مستندات بنا می‌شود. دانشگاه‌ها و مؤسسات از ناشر دانش به شریک فعال آموزش تبدیل می‌شوند.

## الگوهای رقابتی و نقد راهبرد

| الگو | قابلیت الهام‌بخش | رویکرد Unipedia |
| --- | --- | --- |
| [Quera](https://quera.org/) | تمرین و بانک سؤال، مدیریت کلاس و تصحیح خودکار | گسترش ارزیابی به رشته‌های گوناگون؛ اجرای کد در فاز جداگانه |
| [Moodle](https://moodle.org/) | فعالیت آموزشی، تکلیف، آزمون، نمره و نقش‌ها | استفاده از هسته مشترک دانش، نه بازسازی همه تنظیمات LMS |
| [Google Classroom](https://classroom.google.com/) | ساخت کلاس، دعوت، تکلیف و سادگی گردش کار | ادغام درسنامه و جامعه علمی با تجربه ساده کلاس |
| [Reddit](https://www.reddit.com/) و [Stack Overflow](https://stackoverflow.com/) | بحث موضوعی و پرسش‌وپاسخ تخصصی | [[doc:communities|جامعه‌های علمی]] متصل به مفهوم و بازبینی دانش |

مزیت بالقوه: استاد گروهی از دانشجویان را وارد پلتفرم می‌کند؛ مطالعه و تمرین، پرسش‌های واقعی ایجاد می‌کند؛ نتیجه معتبر بحث می‌تواند با رضایت و بازبینی به دانشنامه برگردد. رشد شبکه فرضیه است، نه نتیجه اثبات‌شده.

## Course و Classroom

Course محتوای قابل استفاده مجدد، سرفصل و اهداف آموزشی است؛ Classroom اجرای یک دوره برای گروه مشخص در زمان مشخص. چند استاد می‌توانند از یک درس مرجع مانند [[app:course/circuits-1|مدار الکتریکی ۱]] استفاده کنند اما ترتیب، تکالیف و ارزیابی مستقلی داشته باشند. کلاس خصوصی به مقاله عمومی مالکیت انحصاری نمی‌دهد.

## گردش کار و نقش‌ها

۱. استاد کلاس را با عنوان، درس، ترم، زبان، منطقه زمانی و وضعیت پیش‌نویس ایجاد می‌کند.
۲. عضو مجاز با لینک یا کد دعوت محدود، قابل ابطال و دارای انقضا وارد می‌شود؛ عضویت در کلاس نیازمند حساب و مجوز معتبر است.
۳. استاد یا دستیار مجاز درسنامه و تکالیف را آماده و منتشر می‌کند؛ جلسه برنامه‌ریزی و اعلان ثبت می‌شود.
۴. دانشجو منابع را می‌خواند، تمرین تحویل می‌دهد، در جلسه و فوروم کلاس شرکت می‌کند و بازخورد خصوصی می‌گیرد.
۵. استاد کلاس را بایگانی یا برنامه را برای ترم بعد تکثیر می‌کند؛ اعضا و نمرات کلاس جدید از نسخه قبلی کپی نمی‌شوند.

| نقش | اختیار پیشنهادی |
| --- | --- |
| Owner / Teacher | مدیریت کلاس، دعوت، انتشار درسنامه، تکالیف و نمره |
| Teaching Assistant | تصحیح و بحث در محدوده مجوز تفویض‌شده |
| Student | مطالعه، ارسال تکلیف خود، مشاهده نمره خود و بحث مجاز |
| Organization administrator | مدیریت سازمانی در فاز بعد، نه دسترسی پیش‌فرض به همه نمرات |

برچسب «استاد» در پروفایل به‌تنهایی مجوز مدیریت کلاس نیست. مجوزهای هر کلاس جداگانه اعمال می‌شوند.

## Course Builder

استاد درسنامه را با انتخاب مقاله‌های موجود، سؤال، ویدیو، [[doc:open-documentation|مستندات پروژه]] و در آینده [[doc:scholar|پژوهش‌ها]] می‌سازد. فصل، زیرمبحث، ترتیب دستی، یادداشت استاد، پیش‌نیاز و زمان انتشار در کلاس تعریف می‌شوند. در MVP جابه‌جایی ساده کافی است؛ Drag & Drop به‌عنوان بهبود UX ارزیابی می‌شود.

پیوند به شناسه و نسخه مشخص مقاله ثبت می‌شود تا تغییر دانشنامه مبنای تدریس یا امتحان را ناخواسته تغییر ندهد. مشاهده نسخه جدید و پذیرش آگاهانه آن ممکن است؛ محتوای کلاس نباید کپی‌های مرجع موازی بسازد. مثال: فصل مبانی از [[قانون اهم]] و [[قوانین کیرشهف]] و فصل تحلیل از [[تحلیل گره]] استفاده کند.

## تجربه کاربری

صفحه کلاس: Overview (جلسه بعدی، اعلان و فعالیت پیش رو)، Materials (درسنامه درختی)، Assignments (تکلیف و وضعیت تحویل)، Sessions / Calendar (جلسات و تقویم)، Grades (دفتر نمرات خصوصی)، People (عضویت و نقش)، Discussion (فوروم خصوصی). [[doc:assessments|ارزیابی]] و [[doc:live-sessions|جلسات آنلاین]] گردش کار اختصاصی دارند.

داشبورد دانشجو کلاس‌های عضو، برنامه امروز، تکالیف نزدیک و مسیرهای مطالعه را نشان می‌دهد. استاد باید بدون تنظیمات پیچیده، کلاس نخست را بسازد و نخستین فعالیت را منتشر کند. RTL، موبایل، دسترسی صفحه‌کلید و اتصال کم‌سرعت از شرایط پذیرش‌اند.

## نگاه ذی‌نفعان

| ذی‌نفع | ارزش | ریسک و پاسخ طراحی |
| --- | --- | --- |
| استاد دانشگاه | استفاده مجدد از درسنامه و مدیریت نمرات | افزایش کار اداری؛ قالب کلاس و عملیات ساده |
| معلم مدرسه | دعوت آسان و تمرین قابل مدیریت | پیچیدگی و ایمنی؛ پیش‌فرض خصوصی و کنترل اعضا |
| دانشجو | منابع، جلسه، تکلیف و رفع اشکال یکجا | اعلان بیش از حد و سردرگمی؛ اولویت فعالیت بعدی |
| دستیار آموزشی | تصحیح و پاسخ‌گویی هماهنگ | دسترسی مبهم؛ مجوز و تاریخچه اقدام |
| دانشگاه | کیفیت و گزارش آموزشی | محرمانگی، مالکیت داده، قابلیت اتکا و خروجی داده |
| والدین و دانش‌آموزان کم‌سن | آموزش در محیط امن | آزار و افشای هویت؛ کنترل ارتباطات و سیاست متناسب با سن |
| پژوهشگر | تبدیل بحث مفید به دانش ماندگار | اعتبار علمی؛ منبع، بازبینی و رضایت انتقال |
| مدیر محصول | استفاده مکرر و رشد گروهی | تبدیل به LMS عمومی و از دست رفتن تمرکز دانش |
| تیم توسعه | استفاده از محتوا و حساب موجود | پیچیدگی مجوز، فایل خصوصی و یکپارچگی؛ توسعه مرحله‌ای |

## پایلوت و معیار موفقیت

پایلوت پیشنهادی درس مدار الکتریکی ۱ با سه مدرس و حدود ۶۰ تا ۱۰۰ دانشجو است؛ این اعداد هدف آزمایش‌اند، نه کاربران فعلی. سنجش زمان ساخت کلاس، نرخ پذیرش دعوت، تحویل به‌موقع، زمان تصحیح، استفاده مجدد از مقاله‌ها، پاسخ‌گویی فوروم و بهبود حل مسئله. کیفیت آموزشی باید با شواهد قبل و بعد یا مقایسه مناسب ارزیابی شود، نه صرفاً زمان حضور و تعداد کلیک.

## وضعیت

این سند مشخصات پیشنهادی تأییدشده برای برنامه توسعه است؛ کلاس، دعوت، Course Builder، تکالیف، نمره و فوروم خصوصی هنوز پیاده‌سازی نشده‌اند. مدل مجوز و تجربه واقعی استادان باید پیش از انتشار عمومی اعتبارسنجی شود.

## مطالعه مرتبط

- [[doc:assessments|تکالیف، آزمون و دفتر نمرات]]
- [[doc:live-sessions|Google Meet و Calendar]]
- [[doc:communities|Communities و فوروم علمی]]
- [[doc:identities|افراد، دانشگاه‌ها و سازمان‌ها]]
- [[doc:roadmap|نقشه راه و اولویت‌ها]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='classroom' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,1,'Assignments & Assessment — تکالیف و نمره‌دهی','طراحی تکلیف چندرشته‌ای، تحویل، تصحیح، بازخورد و محرمانگی نمرات','## اهداف

[[doc:classroom|کلاس]] باید از تکالیف نظری و عملی رشته‌های مختلف پشتیبانی کند. تمرین عمومی دانشنامه با ارزیابی نمره‌دار تفاوت دارد. استاد می‌تواند از سؤال مرجع عمومی برای یادگیری استفاده کند؛ سؤال آزمون خصوصی، پاسخ صحیح و معیارهای محرمانه باید موجودیت و دسترسی مستقل داشته باشند. [[app:questions|بانک سؤال]] عمومی که راه‌حل دارد نباید مستقیماً به آزمون محرمانه تبدیل شود.

## انواع ارزیابی

| نوع | روش ارزیابی | اولویت |
| --- | --- | --- |
| متن تشریحی و فایل PDF یا تصویر | تصحیح دستی استاد یا TA | P0 |
| سؤال چهارگزینه‌ای خصوصی | بررسی سمت سرور و بازخورد کنترل‌شده | P1 |
| پاسخ عددی | واحد، تلرانس و روش مورد تأیید مدرس | P1 |
| گزارش آزمایش و پروژه مهندسی | Rubric و شواهد عملی | P1 |
| پژوهش | معیار روش، منابع و نتایج | P1 |
| برنامه‌نویسی | اجرای تست در محیط ایزوله | P2 |

## گردش کار

پیش‌نویس تکلیف → انتشار با زمان شروع و مهلت → ارسال دانشجو → بررسی استاد یا دستیار مجاز → بازخورد و نمره پیش‌نویس → انتشار نمره → درخواست بازبینی یا ارسال مجدد طبق سیاست استاد → ثبت اصلاح با تاریخچه.

تکلیف دارای توضیحات، اهداف، منابع، پیوست، حداکثر نمره، سیاست تأخیر و تعداد تلاش است. هر ارسال به کلاس، تکلیف، دانشجو، نسخه ارسال و زمان ثبت متصل می‌شود. وضعیت‌های تحویل‌نشده، تحویل‌شده، دیرکرد، نیازمند اصلاح، نمره پیش‌نویس و نمره منتشرشده باید متمایز باشند. عدم تحویل را بدون سیاست روشن معادل نمره صفر نکنیم.

## دفتر نمرات

استاد فهرست تکالیف و وضعیت دانشجویان مجاز را می‌بیند و نمره و بازخورد خصوصی منتشر می‌کند. دانشجو فقط ارسال‌ها و نمره خود یا گروه مجاز را می‌بیند. نمرات رسمی با [[doc:professional-profile|XP، لایک و رتبه عمومی]] ادغام نمی‌شوند. تغییر نمره با ثبت اقدام‌کننده، دلیل و زمان قابل ردگیری است. خروجی دفتر نمرات و سیاست نگهداری داده برای نیاز دانشگاه بررسی می‌شوند.

## امنیت و انصاف

پاسخ درست، کلید آزمون و نمره پیش‌نویس نباید در HTML، JSON سمت کاربر یا منابع عمومی افشا شوند. فایل تکلیف خصوصی است؛ اعتبارسنجی نوع، حجم، دسترسی مالک، لینک موقت و حذف طبق سیاست نگهداری لازم‌اند. فایل‌ها و داده‌های کلاسی به پیشنهاددهنده یا کارفرما منتقل نمی‌شوند. زمان‌بندی منطقه‌ای و مهلت جایگزین برای شرایط آموزشی خاص در طراحی لحاظ شود.

داوری خودکار کد نیازمند سرویس مستقل sandbox، محدودیت CPU/حافظه/زمان، قطع شبکه در صورت عدم نیاز، کنترل وابستگی و جلوگیری از دسترسی به اسرار است. اجرای کد کاربران در فرایند وب اصلی ممنوع است. به همین دلیل قابلیت شبیه Quera Judge در P2 قرار می‌گیرد.

## پذیرش MVP

- مدرس می‌تواند تکلیف متن/فایل بسازد، منتشر کند و مهلت تعیین کند.
- دانشجوی عضو می‌تواند فقط تکلیف مجاز و ارسال خود را ببیند و در محدوده سیاست تحویل دهد.
- استاد/TA مجاز می‌تواند ارسال را بررسی، بازخورد ثبت و نمره را منتشر کند.
- تلاش برای مشاهده نمره یا فایل عضو کلاس دیگر رد می‌شود.
- تغییر نمره و ارسال مجدد قابل ردگیری‌اند؛ نمره در رتبه‌بندی عمومی ظاهر نمی‌شود.

## وضعیت و منابع

همه گردش کار بالا برنامه توسعه است؛ تمرین عمومی فعلی و XP جایگزین سامانه تکلیف و نمره کلاس نیستند. برای طراحی فعالیت‌ها و Rubric از [مستندات Moodle](https://docs.moodle.org/) و برای ارزیابی برنامه‌نویسی از [Quera](https://quera.org/) الهام می‌گیریم.

## مطالعه مرتبط

- [[doc:classroom|طراحی Classroom]]
- [[doc:live-sessions|جلسات و تقویم]]
- [[doc:communities|بحث و رفع اشکال]]
- [[doc:architecture|معماری و امنیت]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='assessments' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,1,'Live Sessions — Google Meet و Google Calendar','تقویم کلاس، زمان‌بندی، دعوت و جلسه آنلاین با یکپارچه‌سازی اختیاری گوگل','## تصمیم محصول

در نسخه اول [[doc:classroom|Classroom]] از زیرساخت ویدیوکنفرانس موجود استفاده می‌کند و تماس تصویری اختصاصی نمی‌سازد. تقویم داخلی Unipedia منبع نمایش جلسات، تکالیف و اعلان‌های کلاس است. Google Calendar و Google Meet یک اتصال اختیاری برای زمان‌بندی و برگزاری جلسه هستند.

## جریان پیشنهادی

استاد حساب گوگل خود را از طریق OAuth مجاز می‌کند؛ در کلاس جلسه‌ای با عنوان، توضیح، زمان شروع و پایان و منطقه زمانی می‌سازد؛ سرویس سمت سرور رویداد Calendar را ایجاد می‌کند و با conferenceData و درخواست ایجاد کنفرانس (در صورت پشتیبانی حساب) لینک Meet را دریافت می‌کند. ساخت کنفرانس ممکن است غیرهم‌زمان باشد؛ وضعیت pending، success و failed باید روشن باشد. شناسه رویداد، تقویم، حساب متصل و لینک جلسه ثبت می‌شوند. تغییر یا لغو جلسه از مسیر کنترل‌شده همگام می‌شود. دانشجو جلسه مجاز را در تقویم و داشبورد می‌بیند و در زمان مناسب با لینک وارد Meet می‌شود.

دعوت کلاس در Unipedia مستقل از دعوت تقویم است. ارسال دعوت Calendar به ایمیل اعضا تنها با مجوز و سیاست روشن انجام می‌شود؛ در صورت عدم نیاز، فهرست ایمیل‌ها نباید به ارائه‌دهنده خارجی منتقل شود. یک حساب مرکزی برای همه کلاس‌ها مناسب نیست؛ مالک جلسه مدرس یا سازمان مجاز است. هم‌زمانی درخواست‌ها و retry نباید رویداد تکراری بسازند.

## طراحی نسخه اول

| قابلیت | رفتار پیشنهادی |
| --- | --- |
| Calendar داخلی | جلسه، مهلت تکلیف و تغییر زمان؛ نمایش منطقه زمانی |
| Google OAuth | اتصال و قطع اتصال حساب استاد، کمترین scope لازم |
| Calendar API | ایجاد و اصلاح رویداد جلسه متعلق به حساب متصل |
| Google Meet | ایجاد لینک و ورود به جلسه در سرویس اصلی |
| دعوت و اعلان | نمایش جلسه در کلاس؛ ایمیل یا اعلان طبق رضایت و تنظیمات |
| Fallback | لینک جلسه دستی یا حضوری، خروجی ICS و تقویم داخلی بدون گوگل |

از API تقویم برای زمان‌بندی و ایجاد لینک کنفرانس استفاده می‌کنیم؛ Meet API مستقل فقط در صورت نیاز و پس از بررسی شرایط استفاده وارد معماری می‌شود. امکان تشکیل جلسه، مدت، ظرفیت، ضبط و دسترسی مهمان به نوع حساب و سیاست جاری گوگل بستگی دارد. محدودیت‌های حساب رایگان و سازمانی باید پیش از پایلوت بازبینی شوند. تضمین جلسه بدون محدودیت یا ضبط خودکار نمی‌دهیم.

## امنیت، حریم خصوصی و عملیات

OAuth client و redirect URI تحت کنترل سرویس ثبت شوند؛ state و در صورت تناسب PKCE، scope حداقلی، رمزنگاری و نگهداری امن refresh token در سرور، قطع اتصال و ابطال مجوز. توکن در کلاینت، URL یا لاگ ذخیره نشود. بررسی مجوز کلاس برای هر ساخت، تغییر یا مشاهده جلسه لازم است. لینک جلسه خصوصی است و نباید در صفحات عمومی نمایه شود.

از داده Meet برای سنجش یا نمره‌دهی عملکرد اشخاص استفاده نمی‌شود؛ قابلیت‌های احتمالی حضور و گزارش باید با شرایط استفاده API، حریم خصوصی و سیاست دانشگاه سازگار باشند. ضبط جلسه، ارسال داده دانشجو یا انتشار متن جلسه نیاز به اختیار و رضایت مناسب دارد. هیچ‌یک به‌صورت پیش‌فرض فعال نمی‌شوند.

در خطای OAuth، قطع اتصال، عدم پشتیبانی ساخت کنفرانس، سهمیه API یا خطای شبکه، کلاس و تقویم داخلی باید همچنان کار کنند. قابلیت افزودن دستی لینک و فایل ICS مسیر جایگزین است. از ایجاد لینک جعلی یا نمایش موفقیت پیش از تأیید API خودداری شود.

## الزامات پیش از عرضه

پروژه Google Cloud، پیکربندی OAuth، redirect URI تولید، مجوزهای لازم و در صورت نیاز بررسی/تأیید اپلیکیشن؛ آزمون حساب شخصی و Workspace، منطقه زمانی و تغییر ساعت، تکرار درخواست، لغو و قطع اتصال، دسترسی اعضای کلاس و شرایط حساب‌های محدود. مستندات رسمی باید در زمان پیاده‌سازی مجدداً بررسی شوند.

- [Google Calendar API: Events.insert](https://developers.google.com/workspace/calendar/api/v3/reference/events/insert)
- [Google Meet REST API](https://developers.google.com/workspace/meet/api/guides/overview)
- [OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)

## وضعیت

پیشنهاد P0 برای Classroom، هنوز توسعه و اتصال واقعی انجام نشده است. هیچ حساب گوگل، کلید API، رویداد Calendar یا جلسه Meet در این مرحله ایجاد نشده است.

## مطالعه مرتبط

- [[doc:classroom|مدیریت کلاس]]
- [[doc:assessments|تکالیف و مهلت‌ها]]
- [[doc:architecture|معماری اکوسیستم]]
- [[doc:roadmap|نقشه راه]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='live-sessions' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,1,'Communities — فوروم علمی و یادگیری جمعی','جامعه‌های موضوعی شبیه Reddit و پرسش‌وپاسخ تخصصی با اتصال به دانشنامه','## فلسفه

Community فراتر از فهرست دوستان فعلی یا فرم گزارش است. هدف ساخت فضای بحث علمی، رفع اشکال و همکاری حول مفاهیم و آثار مشترک است؛ الهام از Reddit برای جامعه‌ها، پست‌ها و بحث‌های چندسطحی، و از Stack Overflow برای پرسش‌وپاسخ و پاسخ پذیرفته‌شده. Unipedia نباید به فید سرگرمی بی‌پایان تبدیل شود.

## ساختار جامعه‌ها

| نوع | مثال | دسترسی |
| --- | --- | --- |
| Subject | مهندسی برق، ریاضی و فیزیک | عمومی یا تحت مدیریت |
| Topic | مدار الکتریکی، یادگیری ماشین | عمومی با پیوند مفهوم |
| Career | DevOps، MLOps | عمومی با پیوند مسیر |
| Organization | دانشگاه، انجمن علمی | مطابق سیاست سازمان |
| Classroom | فوروم کلاس مدار ۱ | خصوصی؛ فقط اعضای مجاز |
| Project | مستندات یا پروژه مهندسی | طبق دسترسی پروژه |

در شروع جامعه‌های عمومی از دسته‌بندی موجود دانشنامه انتخاب می‌شوند؛ ایجاد آزاد جامعه و مقابله با موارد تکراری در مرحله بعد. جامعه خصوصی کلاس نباید به عضویت عمومی یا نمایه موتور جست‌وجو راه پیدا کند.

## پست، بحث و بازخورد

نوع پست: Question، Discussion، Tutorial، Project، Resource، Announcement (با دسترسی انتشار مناسب). پست دارای عنوان، متن Markdown امن، تگ، نویسنده، زمان، ارجاع به مقاله/مستند/تمرین و وضعیت است. پاسخ‌ها و نظرها به‌صورت thread با عمق نمایش کنترل‌شده، شمارنده واقعی، ویرایش و گزارش نمایش داده می‌شوند. کاربر عضو مجاز می‌تواند رأی مثبت/منفی را تغییر دهد؛ یک رأی در هر محتوا، بدون رأی به خود. پاسخ سؤال می‌تواند توسط پرسش‌کننده پذیرفته شود؛ این وضعیت برابر تأیید علمی نیست.

مرتب‌سازی: New بر اساس زمان، Top بر اساس امتیاز در بازه روشن، Hot با سیگنال کیفیت/تعامل و افت زمانی، Unanswered برای پرسش‌های بدون پاسخ؛ Solved/Unsolved فیلتر جداگانه. محبوبیت پاسخ به تنهایی صحت علمی را ثابت نمی‌کند. الگوریتم ساده و قابل توضیح در ابتدا کافی است؛ [[doc:recommendations|پیشنهاد شخصی]] در آینده از فعالیت داوطلبانه و محتوای عمومی کمک می‌گیرد. فید کلاس به اولویت آموزشی و اعلان استاد متکی است.

## چرخه تبدیل بحث به دانش

مطالعه [[قانون اهم]] → پرسش درباره مفهوم → پاسخ مستدل و ذکر منبع → بازبینی و پیشنهاد اصلاح مقاله → انتشار نسخه بهتر. صفحه مقاله می‌تواند بحث عمومی مرتبط را نشان دهد؛ صفحه بحث به مقاله و نسخه مربوط ارجاع دهد. سؤال آموزشیِ قابل استفاده مجدد به بانک سؤال پیشنهاد شود، نه اینکه هر پست فوروم به سؤال امتحانی تبدیل شود.

بحث خصوصی کلاس بدون اجازه و حذف اطلاعات حساس وارد دانشنامه عمومی نمی‌شود. گزارش ابهام تکرارشونده به صورت حداقلی و در صورت مجاز بودن، برای بهبود درسنامه استفاده شود. محتوا و منابع عمومی قابل استناد و اصلاح باقی بمانند.

## اعتبار و انگیزه

| شاخص | معنا |
| --- | --- |
| Upvote / Downvote | ارزیابی مفید بودن از نگاه جامعه |
| Accepted Answer | پذیرش پاسخ توسط پرسش‌کننده |
| Expert Reviewed | بازبینی علمی مستقل توسط متخصص مجاز |
| Contribution XP | مشارکت معتبر طبق قواعد محصول |
| Academic Grade | نمره خصوصی کلاس، مستقل از سایر شاخص‌ها |

از رأی و حجم پست، امتیاز نامحدود تولید نمی‌شود. تقلب، حساب‌های ساختگی و هماهنگی رأی‌ها باید بررسی شوند. [[doc:professional-profile|پروفایل]] آثار عمومی واقعی و اعتبار تفکیک‌شده را نشان می‌دهد، نه محتوای خصوصی کلاس.

## حاکمیت و امنیت

مدرس/TA یا moderator مجاز در جامعه مربوط می‌تواند پست نامناسب را محدود کند، بحث را قفل کند و گزارش‌ها را بررسی کند. قواعد جامعه، جلوگیری از spam و آزار، محدودیت نرخ، امکان مسدودکردن، ثبت تصمیم تعدیل و مسیر اعتراض لازم‌اند. اطلاعات خصوصی و نمرات در بحث عمومی نمایش داده نمی‌شوند. برای دانش‌آموزان کم‌سن، پیش‌فرض خصوصی، کنترل دعوت و ارتباط، حداقل‌سازی اطلاعات عمومی و سازوکار گزارش آزار ضروری است؛ عرضه به مدارس منوط به سیاست و الزامات متناسب با سن است.

## مراحل و معیارها

P0: فوروم خصوصی کلاس، پست و پاسخ، اعلان و گزارش، دسترسی اعضا و تعدیل توسط مدرس. P1: جامعه‌های عمومی موضوعی، تگ، رأی، مرتب‌سازی، پاسخ پذیرفته‌شده، پیوند مقاله و مشارکت دانشنامه. در مراحل بعد جست‌وجوی پیشرفته، پیشنهاد مرتبط، بازبینی متخصص، مدیریت جامعه و ابزارهای همکاری.

معیارهای پیشنهادی: زمان تا نخستین پاسخ مفید، سهم پرسش‌های پاسخ‌داده‌شده، کیفیت و صحت پاسخ با نمونه‌برداری، نسبت بحث‌های مرتبط با مطالعه، نرخ گزارش و زمان رسیدگی، و اصلاح‌های علمی معتبر ناشی از بحث. تعداد کامنت و مدت اسکرول معیار نهایی موفقیت نیستند.

## وضعیت

این طراحی پیشنهادی است. شبکه دوستان، بازخورد محتوا و صف گزارش قبلی، فوروم خصوصی یا جامعه Reddit-like کامل محسوب نمی‌شوند؛ پیاده‌سازی و آزمون گردش کار هنوز انجام نشده است.

## مطالعه مرتبط

- [[doc:classroom|Classroom و فوروم خصوصی]]
- [[doc:knowledge|دانشنامه و مسیرهای یادگیری]]
- [[doc:recommendations|موتور پیشنهاددهنده]]
- [[doc:professional-profile|پروفایل و اعتبار مشارکت]]
- [[doc:roadmap|نقشه راه]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='communities' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'مستندات رسمی محصول','معرفی مجموعه، دامنه و وضعیت توسعه','## Learn Everything.

Unipedia یک شبکهٔ [[doc:mission|یادگیری، تولید و اشتراک دانش]] و کاربرد آن است. این مجموعه، مستندات رسمی محصول و تصمیم‌های طراحی را در پروفایل ناشر گروه یونی‌پدیا گردآوری می‌کند.

[[doc:open-documentation|مستندات پروژه]] از مقاله‌های مرجع [[doc:knowledge|دانشنامه]] جدا هستند: در دانشنامه می‌خواهیم مفهوم علمی واحد باشد؛ در مستندات هر تیم می‌تواند تجربه و مسیر متفاوت خود را با مالکیت و نسخه‌بندی مشخص منتشر کند.

## اجزای چشم‌انداز

| ستون | کارکرد |
| --- | --- |
| Knowledge | دانشنامهٔ مشترک و ساختاریافته |
| Learning | یادگیری مؤثر، تمرین، ویدیو و مسیرهای تحصیلی و حرفه‌ای |
| Classroom | [[doc:classroom|تدریس گروهی]]، درسنامه، تکالیف، جلسات و نمره |
| Communities | [[doc:communities|جوامع علمی]]، بحث، پرسش‌وپاسخ و بهبود دانش |
| Open Documentation | مستندات پروژه، تجربه، روش و تصمیم‌های مهندسی |
| Research & Scholar | تولید علم، انتشار آثار، کشف پژوهش و اتصال به منابع |
| People & Organizations | افراد، دانشگاه‌ها، شرکت‌ها و جامعهٔ مشارکتی |
| Opportunities | کاربرد دانش، همکاری علمی، پروژه و فرصت‌های حرفه‌ای |

## وضعیت این مجموعه

انتشار نخست، نسخه دوم و تکمیل طراحی Classroom و Communities، ۴ دسامبر ۲۰۲۶. جهت‌گیری‌های جدید محصول ثبت شده‌اند، اما ثبت در نقشه راه به معنی پیاده‌سازی نیست. صفحهٔ [[doc:roadmap|وضعیت قابلیت‌ها]] میان کد موجود، محدودیت‌ها و برنامه توسعه تفکیک می‌کند.

این مجموعه نخستین پایلوت مستندات وابسته به پروژه و پروفایل است. مسیر قدیمی /docs فعلاً محفوظ است؛ انتقال کامل آن و مدیریت خودخدمت [[doc:identities|سازمان‌ها]] در مرحلهٔ بعد انجام می‌شود.

## راه مطالعه

از مأموریت و معماری دانش آغاز کنید؛ سپس [[doc:classroom|Classroom]]، [[doc:assessments|تکالیف]]، [[doc:live-sessions|جلسات]] و [[doc:communities|Communities]] را مطالعه کنید. مستندات، پژوهش، هویت، فرصت‌ها و معماری در فصل‌های جدا قرار دارند.

## ساختار پروژه

این مجموعه در پروژه مستقل **Unipedia Software** متعلق به گروه یونی‌پدیا قرار دارد. هر پروژه می‌تواند مجموعه‌های مستندات جداگانه داشته باشد. کتابخانه پروژه‌ها، درخت پوشه‌ها و صفحه مطالعه سه نمای مستقل‌اند؛ پیوندهای قبلی همچنان معتبرند.

## اولویت استراتژیک جدید

کلاس و جامعه علمی به دلیل نیاز روزمره استاد و دانشجو و امکان تقویت مشارکت، پیش از تکمیل Scholar و Opportunities در نقشه راه قرار می‌گیرند. این تصمیم به معنی توقف سایر قابلیت‌ها نیست. جزئیات و وضعیت در [[doc:roadmap|نقشه راه]] ثبت شده است.

## مطالعه مرتبط

- [[doc:mission|مأموریت و چشم‌انداز]]
- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='overview' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'معماری دانش و مسیرهای یادگیری','دانش مرجع، گراف مفاهیم و دانشگاه تا صنعت','## یک دانش، چند مسیر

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

## آموزش گروهی روی دانش مشترک

[[doc:classroom|Classroom]] اجرای یک دوره برای گروهی مشخص است، نه مقاله یا دانش مرجع جدید. مدرس فصل‌های آموزشی خود را از مقاله، سؤال، ویدیو و مستندات انتخاب می‌کند، با ترتیب و یادداشت اختصاصی و ارجاع به نسخه معین. تکلیف خصوصی و نمره در لایه [[doc:assessments|ارزیابی کلاس]] باقی می‌مانند. [[doc:communities|بحث‌های علمی]] می‌توانند ابهام مقاله را آشکار و اصلاح معتبر آن را پیشنهاد کنند.

## مطالعه مرتبط

- [[doc:recommendations|Intelligent Wiki و موتور پیشنهاددهنده]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:scholar|Unipedia Scholar]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='knowledge' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'Intelligent Wiki و موتور پیشنهاددهنده','اولویت‌بندی جمعی، شخصی و علمی','## اولویت‌ها به جای تکثیر دانش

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

## زمینه کلاس و جامعه علمی

برنامه صریح استاد، مهلت تکلیف و پیش‌نیازهای علمی بر محبوبیت اولویت دارند. پیشنهاد تکمیلی می‌تواند بر اساس مفهوم جاری، مسیر انتخابی و تعامل عمومی داوطلبانه شکل بگیرد. داده خصوصی [[doc:classroom|کلاس]]، نمره و فایل تکلیف، یا عضویت و بحث خصوصی [[doc:communities|جامعه‌ها]] بدون مبنای مجاز و کنترل حریم خصوصی به مدل عمومی یا فرصت‌های استخدام منتقل نمی‌شوند. اثربخشی پیشنهاد با بهبود یادگیری ارزیابی می‌شود.

## مطالعه مرتبط

- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='recommendations' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'هویت، نقش و صفحات سازمانی','مدل هویت فردی و نهادی و اعتبار وابستگی‌ها','## مدل هویت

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

## دانشگاه به‌عنوان بهره‌بردار آموزش

دانشگاه علاوه بر انتشار پژوهش، می‌تواند از [[doc:classroom|کلاس‌ها]]، درسنامه و ارزیابی برای آموزش استفاده کند. حساب فردی می‌تواند در کلاس نقش Teacher، TA یا Student داشته باشد؛ نقش تخصصی خوداظهاری و مدیریت سازمان، مجوز دسترسی به کلاس یا دفتر نمرات نیستند. مدیریت چندکلاسی، سیاست داده سازمان و گزارش‌های مجاز در فاز بعد بررسی می‌شوند.

## مطالعه مرتبط

- [[doc:professional-profile|پروفایل علمی و حرفه‌ای و CV]]
- [[doc:scholar|Unipedia Scholar]]
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='identities' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'پروفایل علمی و حرفه‌ای و CV','هویت مبتنی بر آثار واقعی و شبکه تخصصی','## Professional Knowledge Portfolio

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

## جامعه علمی و کلاس

[[doc:communities|Communities]] به پروفایل یک لایه بحث موضوعی، پاسخ مستدل و آثار عمومی اضافه خواهد کرد. رأی، پاسخ پذیرفته‌شده، بازبینی متخصص و XP معناهای جداگانه دارند. نمره رسمی و فایل تکلیف [[doc:assessments|کلاس]] خصوصی‌اند و با رتبه عمومی یا CV ادغام نمی‌شوند. انتشار شواهد حرفه‌ای باید با اختیار صاحب اثر و حفظ حریم خصوصی باشد.

## مطالعه مرتبط

- [[doc:identities|هویت، نقش و صفحات سازمانی]]
- [[doc:opportunities|Opportunities و اتصال دانشگاه به صنعت]]
- [[doc:scholar|Unipedia Scholar]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='professional-profile' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'معماری اکوسیستم و حاکمیت','چهار گراف، زیرساخت و اعتماد','## چهار لایه ارتباط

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

## مدل پیشنهادی Classroom و Communities

موجودیت‌های زیر طراحی آینده‌اند، نه جدول‌های ایجادشده: course_templates، classrooms، classroom_memberships، classroom_invitations، class_modules، class_materials (ارجاع entry/revision)، assignments، submissions و submission_files، grades و grade_events، class_sessions و calendar_links، oauth_connections، communities، community_memberships، posts، comments، post_votes، accepted_answers، moderation_events و content_links.

کلاس به مدرس و اعضای دارای نقش متصل است. Course از Classroom مستقل است. درسنامه نسخه‌پذیر و قابل استفاده مجدد، سؤال عمومی و ارزیابی خصوصی از هم جدا، نمره و پیوست دارای کنترل دسترسی سطح کلاس و فرد هستند. شناسه محتوا، نسخه، منشأ و وضعیت انتشار حفظ می‌شوند. مجوزها سمت سرور برای هر درخواست بررسی می‌شوند؛ داده خصوصی با RLS، ذخیره خصوصی و حداقل دسترسی محافظت خواهد شد. تصمیم نهایی اسکیمای داده پس از طراحی تهدید و آزمون مجوز انجام می‌شود.

[[doc:live-sessions|Google Calendar و Meet]] اتصال بیرونی اختیاری با OAuth هر مدرس است؛ تقویم داخلی مستقل، جلوگیری از رویداد تکراری، مدیریت خطا و مسیر دستی الزامی‌اند. [[doc:communities|فوروم خصوصی کلاس]] از جامعه عمومی جداست؛ رأی جامعه معادل اعتبار علمی نیست و انتقال بحث خصوصی نیازمند مجوز است. برای Judge برنامه‌نویسی در آینده، سرویس ایزوله مستقل از وب لازم است.

جزئیات: [[doc:classroom|Classroom]]، [[doc:assessments|Assignments & Assessment]]، [[doc:live-sessions|Live Sessions]] و [[doc:communities|Communities]].

## مطالعه مرتبط

- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:knowledge|معماری دانش و مسیرهای یادگیری]]
- [[doc:recommendations|Intelligent Wiki و موتور پیشنهاددهنده]]
- [[doc:roadmap|وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='architecture' ON CONFLICT(document_id,version) DO NOTHING;
INSERT INTO document_revisions(document_id,version,title,summary,body) SELECT d.id,3,'وضعیت قابلیت‌ها، نقشه راه و تصمیم‌ها','تفکیک امکانات موجود، پایلوت و برنامه توسعه','## وضعیت محصول در این ثبت

| حوزه | وضعیت |
| --- | --- |
| Wiki، مقاله و سؤال، نسخه‌بندی و بازبینی | موجود |
| درس مدار ۱، ویدیوهای مرتبط، مسیرهای اولیه شغلی و آکادمیک | موجود؛ محتوا و پوشش نیازمند تکمیل |
| پروفایل، دوستی، رأی، گزارش، داشبورد و رتبه | در کد موجود؛ آزمون یکپارچه و اثربخشی نیازمند تکمیل |
| Collaborative Filtering | نسخه ساده داوطلبانه؛ نیازمند داده کافی و اعتبارسنجی |
| جست‌وجوی زنده YouTube | مشروط به پیکربندی کلید API |
| مستندات در پروفایل گروه | پایلوت پروژه و مجموعه مستندات درختی و مرتبط؛ انتشار مدیریت‌شده |
| Classroom، عضویت و Course Builder | برنامه توسعه P0؛ طراحی ثبت شد |
| تکلیف، تحویل فایل، تصحیح و دفتر نمرات | برنامه توسعه P0 |
| تقویم کلاس، Google Meet / Calendar | برنامه توسعه P0؛ نیازمند OAuth و آزمون |
| فوروم خصوصی کلاس | برنامه توسعه P0 |
| جامعه‌های عمومی، پرسش‌وپاسخ، رأی و گزارش | برنامه توسعه P1 |
| آزمون، Rubric و ارزیابی خودکار چندرشته‌ای | برنامه توسعه P1 |
| Judge برنامه‌نویسی و مدیریت چندکلاسی | برنامه توسعه P2 |
| CV، سوابق، نوع هویت و نقش‌های تخصصی | برنامه توسعه |
| سازمان، دانشگاه، اعضا، پروژه و انتشار مستندات توسط کاربران | برنامه توسعه |
| Scholar، DOI، ORCID، نمایه و انتشار پژوهش | برنامه توسعه |
| فرصت‌ها، همکاری پژوهشی و شغلی | برنامه توسعه |
| گراف کامل و یادگیری تطبیقی | برنامه توسعه |

## ترتیب به‌روزشده توسعه

اولویت جدید: [[doc:classroom|Classroom]] و [[doc:communities|Communities]] پیش از تکمیل Scholar و Opportunities؛ به دلیل کاربرد روزمره برای گروه‌های آموزشی و امکان رشد مشارکت. حفظ کیفیت دانشنامه و توسعه فیدبک‌محور در تمام مراحل ضروری است.

| مرحله | اولویت | دامنه |
| --- | --- | --- |
| ۱ | P0 | تثبیت تجربه موجود؛ ایجاد کلاس و دعوت، نقش مدرس/TA/دانشجو، Course Builder، [[doc:assessments|تکلیف و نمره دستی]]، [[doc:live-sessions|تقویم داخلی و اتصال Calendar/Meet]]، فوروم خصوصی و اعلان |
| ۲ | P1 | جامعه‌های عمومی موضوعی، پست و thread، رأی و گزارش، پاسخ پذیرفته‌شده، پیوند بحث به مقاله؛ آزمون و Rubric |
| ۳ | P2 | داوری خودکار کد در sandbox، تمرین تخصصی، گزارش و مدیریت چندکلاسی دانشگاه؛ تکمیل هویت حرفه‌ای و سازمانی و مدیریت مستندات |
| ۴ | P2 | [[doc:scholar|Scholar]] و آثار علمی؛ [[doc:opportunities|فرصت‌های شغلی و پژوهشی]]؛ پیوند پژوهش، مستندات و مهارت |
| بعدی | P2 | [[doc:recommendations|پیشنهاددهنده ترکیبی]]، یادگیری تطبیقی، قالب کلاس قابل استفاده مجدد و اتصال سایر LMSها |

P0 شرط MVP کلاس است. اتصال گوگل به تنظیمات ارائه‌دهنده وابسته است و تقویم داخلی و لینک دستی باید مستقل کار کنند. این اولویت‌بندی برنامه پیشنهادی و نه تعهد زمانی است؛ فازهای سایر ماژول‌ها با داده کاربران بازنگری می‌شوند.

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
| PD-016 | Knowledge-centric LMS؛ Course از Classroom مستقل، درسنامه مرجع نسخه‌دار |
| PD-017 | تکالیف چندرشته‌ای، ارزیابی خصوصی، نمره مستقل از XP |
| PD-018 | تقویم داخلی، Google Calendar/Meet اختیاری با OAuth مدرس و مسیر دستی |
| PD-019 | Communities؛ فوروم خصوصی کلاس و جامعه عمومی متصل به دانش، رأی مستقل از اعتبار علمی |
| PD-020 | اولویت Classroom و Communities پیش از Scholar و Opportunities؛ پایلوت استاد/دانشجو |

## آزمایش و معیارها

تعداد کاربران دارای فعالیت یادگیری معنادار، موفقیت جست‌وجو، کیفیت و پوشش محتوا، زمان رسیدگی گزارش، حفظ یادگیری و توان حل مسئله جدید. برای مستندات، نرخ انتشار معتبر، ارتباط به مفاهیم و استفاده آموزشی؛ برای پژوهش، صحت تطبیق اثر و هویت و استفاده از منابع؛ برای فرصت‌ها، کیفیت و اعتبار و همکاری واقعی. این معیارها نیازمند تعریف عملیاتی و اعتبارسنجی‌اند؛ تعداد مقاله، لایک یا زمان حضور به تنهایی معیار موفقیت نیستند.

پایلوت [[app:course/circuits-1|مدار الکتریکی]] برای یادگیری، گروه یونی‌پدیا برای مستندات، و در آینده یک پروژه صنعتی و یک گروه دانشگاهی برای پژوهش و کاربرد. داده واقعی مشارکت دانشگاه و شرکت هنوز برای اثبات ارزش محصول جمع‌آوری نشده است.

## اعتبارسنجی Classroom و Communities

پایلوت پیشنهادی با سه استاد و حدود ۶۰ تا ۱۰۰ دانشجو در مدار الکتریکی ۱ (هدف فرضی). زمان ساخت کلاس، پذیرش دعوت، تحویل تکالیف، زمان تصحیح، استفاده مجدد از درسنامه، پاسخ مفید فوروم، رسیدگی گزارش و پیشرفت حل مسئله سنجیده شود. دیدگاه استاد، دانشجو، معلم، TA، دانشگاه، خانواده، پژوهشگر و تیم توسعه در [[doc:classroom|تحلیل محصول]] ثبت است. مصاحبه و پایلوت هنوز انجام نشده‌اند؛ عرضه مدرسه‌ای نیازمند بررسی ایمنی و الزامات حریم خصوصی دانش‌آموزان است.

## مطالعه مرتبط

- [[doc:mission|مأموریت و چشم‌انداز]]
- [[doc:architecture|معماری اکوسیستم و حاکمیت]]
- [[doc:open-documentation|Open Documentation و پروژه‌ها]]
- [[doc:scholar|Unipedia Scholar]]' FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published') AND d.slug='roadmap' ON CONFLICT(document_id,version) DO NOTHING;

 IF (SELECT count(*) FROM documents d WHERE d.space_id IN (SELECT s.id FROM document_spaces s JOIN projects p ON p.id=s.project_id JOIN users u ON u.id=s.owner_id WHERE s.owner_id=1 AND u.email IS NULL AND u.name='گروه آموزشی یونی‌پدیا' AND p.owner_id=s.owner_id AND p.slug='unipedia-software' AND s.slug='product' AND s.status='published' AND p.status='published'))<>15 THEN RAISE EXCEPTION 'Publication incomplete'; END IF;
END $classroom_docs$;
