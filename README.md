# لرن‌اوپن | learnopen

**Learning for everyone** مأموریت: کمک به همه برای یادگیری بهتر و به‌کارگیری دانش.

دانشنامهٔ مشارکتی یادگیری با رابط فارسی راست‌به‌چپ و رابط انگلیسی چپ‌به‌راست، پوستهٔ خنثی با الهام از Vercel، تصاویر آموزشی رنگی و حالت روشن اختیاری. خواننده می‌تواند بدون حساب مقاله بخواند، بین رشته، درس و مبحث جست‌وجو کند، پاسخ تشریحی را باز کند و نسخه‌های منتشرشده را ببیند. ثبت‌نام، نگهداری پیوست‌ها، بازبینی و انتشار روی سرور محلی انجام می‌شود.

[مستندات رسمی نرم‌افزار لرن‌اوپن](https://learnopen-eight.vercel.app/fa/profile/1?tab=documents&project=learnopen-software&space=product) در سیستم مستندسازی داخلی محصول و در پروژه learnopen Software نگهداری می‌شوند. مسیر قدیمی `/docs` به مرجع رسمی هدایت می‌شود. در Vercel اطلاعات و پیوست‌ها در فضای اختصاصی لرن‌اوپن در Supabase نگهداری می‌شوند.


آدرس اصلی محصول: [learnopen-eight.vercel.app](https://learnopen-eight.vercel.app). آدرس و شناسه‌های فنی قدیمی برای حفظ دسترسی و سازگاری حفظ شده‌اند.

## اجرای محلی

Node.js نسخهٔ ۲۴٫۱۴ یا جدیدتر و npm لازم است. این پروژه با Node 26 روی ویندوز ARM64 آزمایش شده است. در پوشهٔ پروژه اجرا کنید:

```sh
npm install
npm run db:migrate
npm run dev
```

[صفحهٔ فارسی](http://127.0.0.1:3000/fa) و [English interface](http://127.0.0.1:3000/en) روی پورت پیش‌فرض در دسترس‌اند. می‌توانید پورت را با `npm run dev -- -p 3186` انتخاب کنید. برای اجرای نسخهٔ بهینه، `npm run build` و سپس `npm start` را اجرا کنید. در PowerShell با محدودیت اجرای اسکریپت، `npm.cmd` معادل `npm` است.


## محیط تست با داده مصنوعی (Demo Workspace)

برای آزمایش تعاملی بدون حساب‌ها یا داده‌های واقعی:

```sh
npm install
npm run demo
```

سرور فقط روی `http://127.0.0.1:3187/fa` بالا می‌آید. هر اجرا یک SQLite تازه در `.data/demo-*/unipedia-demo.sqlite` می‌سازد و اطلاعات ورود با گذرواژه تصادفی همان اجرا را در پایانه چاپ می‌کند. از `circuits.teacher@unipedia.invalid` و `circuits.student1@unipedia.invalid` در دو پروفایل مرورگر جدا برای تجربه استاد و دانشجو استفاده کنید. حساب‌های `computing.*` و `statistics.*`، `reviewer@unipedia.invalid` و `outsider@unipedia.invalid` نیز وجود دارند. ایمیل‌ها غیرواقعی‌اند و تمام حساب‌ها، کلاس‌ها و آگهی‌ها با برچسب آزمایشی معرفی می‌شوند. جلسات لینک واقعی ندارند و آگهی‌ها قابل درخواست نیستند.

- ۲۶ حساب قابل ورود (۳ مدرس، ۳ دستیار، ۱۸ دانشجو، یک بازبین، یک کاربر خارج از کلاس)، ۳ کلاس، ۹ درسنامه، تکالیف ارسال‌شده و تصحیح‌شده، PDF نمونه، جلسه لغوشده، پست عمومی و خصوصی، گزارش و فرصت‌های باز/بسته/منقضی؛ رفتارهای مطالعه هم‌پوشان برای Collaborative Filtering، پاسخ نادرست و تمرین جدید برای Adaptive Learning، و کاربر opt-out برای بررسی حریم خصوصی.
- `npm run demo:seed` فقط پایگاه جداگانه را ایجاد می‌کند. `npm run test:demo` آزمون مجموعه داده و گردش‌کار را در SQLite حافظه اجرا می‌کند. Build نیز این آزمون را اجرا می‌کند و پایگاه تولید را تغییر نمی‌دهد.
- اجرای مجدد `npm run demo` مجموعه جدید می‌سازد و هیچ پایگاه قبلی را حذف نمی‌کند. اگر سرور dev دیگر به پوشه build دسترسی دارد، ابتدا آن را متوقف کنید. فایل‌های `.data` در Git ثبت نمی‌شوند. رمز تولیدشده صرفاً برای همان محیط محلی است.
- اتصال به Supabase، Storage و YouTube در اجرای demo عمداً غیرفعال است؛ داده مصنوعی به تولید، رتبه‌بندی واقعی، آمار یا پیشنهاددهنده کاربران واقعی وارد نمی‌شود. انتقال این fixture به تولید پشتیبانی نمی‌شود.

## اولین مشارکت و بازبینی

1. در «ورود / ثبت‌نام»، دو حساب با ایمیل‌های متفاوت بسازید. حساب جدید نقش دانشجو می‌گیرد. حساب نمونهٔ نویسنده امکان ورود ندارد.
2. در پایانه و در همین پوشه، به یکی از حساب‌های ثبت‌شده نقش مدیر بدهید. نشانی زیر را با ایمیل همان حساب عوض کنید.

   ```sh
   npm run db:role -- reviewer@example.edu admin
   ```

3. با حساب دانشجو یک سؤال، راه‌حل و در صورت نیاز پیوست بفرستید. در «مشارکت‌های من» می‌توانید وضعیت و بازخورد را ببینید.
4. با مرورگر یا پروفایل مرورگر دیگری وارد حساب مدیر شوید. «صف بازبینی» امکان مطالعه، دریافت پیوست و ثبت تصمیم را می‌دهد. برای درخواست اصلاح یا رد کردن، بازخورد لازم است. پس از تأیید، صفحه و پیوست آن برای عموم قابل دسترسی‌اند.
5. برای مقالهٔ جدید، مدیر در «مدیریت کاربران» به نویسنده نقش مشارکت‌کننده می‌دهد. برای اصلاح مقالهٔ منتشرشده، هر دانشجو می‌تواند «پیشنهاد ویرایش» را بزند. در «تاریخچه» نسخه‌های پیشین قابل خواندن‌اند.

نقش‌های قابل‌استفاده در دستور محلی عبارت‌اند از `student`، `contributor`، `reviewer` و `admin`. نقش‌های مدیر و بازبین نیز برای انتشار نوشتهٔ خود به بازبین دیگری نیاز دارند.

## داده و تنظیمات

- پایگاه SQLite و پیوست‌های بازپردازش‌شده در `.data/unipedia.sqlite` نگهداری می‌شوند. اجرای دوباره، داده‌ها را حفظ می‌کند. فایل پایگاه و حساب‌های آزمایشی خارج از Git هستند.
- مهاجرت‌ها با ترتیب نام از `migrations/` اجرا و در جدول `migrations` ثبت می‌شوند. هر مهاجرت در تراکنش مستقل انجام می‌شود. اجرای سرور نیز مهاجرت‌های باقیمانده را اعمال می‌کند.
- اولین اجرای پایگاه تازه، ۶ مقاله و ۴ سؤال در ۴ رشته می‌سازد. عنوان‌های نمونه برچسب دارند. متن‌ها تألیفی‌اند و منابع مقاله‌ها برای مطالعهٔ بیشتر آمده‌اند. برای شروع خالی، پیش از ساخت پایگاه `UNIPEDIA_SEED=0` تنظیم کنید.
- `UNIPEDIA_DB` مسیر فایل را تعیین می‌کند. مسیر نسبی از پوشهٔ اجرای برنامه محاسبه می‌شود. کلیدها در [.env.example](.env.example) آمده‌اند. برنامه و دستورهای مدیریت پایگاه، `.env.local` را می‌خوانند. متغیرهای محیطی صریح اولویت دارند.
- `UNIPEDIA_ORIGIN` برای اجرای محلی اختیاری است. پشت پراکسی HTTPS آن را برابر نشانی کامل سرویس، بدون اسلش انتهایی قرار دهید تا بررسی مبدأ و ویژگی Secure کوکی با دامنه هماهنگ شود.

## آزمون‌ها

```sh
npm run build
npm run check
npm test
npm run test:browser
npm run test:docs
```

آزمون‌ها **سرور Next.js ساخته‌شده** را روی پورت آزاد بالا می‌آورند. پس از تغییر کد، build را دوباره اجرا کنید. هر اجرا پایگاه مستقلی زیر `.test-output/` دارد. آزمون مرورگر به Chrome، Edge یا Chromium نصب‌شده نیاز دارد. برای انتخاب مرورگر دلخواه، `BROWSER_PATH` را به فایل اجرایی آن تنظیم کنید.

- آزمون HTTP ثبت‌نام، تکراری بودن ایمیل، هش گذرواژه، نشست، خروج، ویرایش پروفایل، اختیار هر نقش و درخواست بین‌مبدأ را بررسی می‌کند.
- گردش بازبینی شامل ارسال خصوصی، اصلاح و ارسال مجدد، تأیید، رد، جلوگیری از تأیید کار خود، برخورد دو ویرایش و بازیابی نسخهٔ قبلی است.
- آزمون فایل شامل تصویر واقعی، PDF معتبر، فایل مخدوش، پسوند یا نوع ناسازگار، سند تعاملی و سقف اندازه است. مجوز دانلود پیش و پس از انتشار نیز بررسی می‌شود.
- Playwright در دو نشست مرورگر، فرم‌های ثبت‌نام، ارسال تصویر، درخواست اصلاح، انتشار، مشاهدهٔ راه‌حل، دانلود فایل، تاریخچه، خروج و ورود مجدد را طی می‌کند. جست‌وجوی موضوعی، فرمول، تغییر زبان، فهرست موبایل و عرض صفحه نیز بررسی می‌شوند.

[معماری و محدودیت‌ها](docs/ARCHITECTURE.md) · [بررسی و مجوز منابع متن‌باز](docs/OPEN-SOURCE.md)


## Network UX and staging isolation

Discover shows available registered members without a search, with public profile headline and avatar; search by name/headline/bio, direct connect, separate received/sent requests, accepted connections and privacy controls. No fabricated suggestions are shown in production. UX-first: clear empty/loading/error states, explicit consent, minimal clicks, mobile/RTL, and immediate confirmation of server-acknowledged actions.

`UNIPEDIA_STAGE=1` is reserved for the isolated Preview staging deployment with a dedicated `unipedia_staging_web` database role and `unipedia_staging` schema. The runtime verifies role, rejects production staging mode, uses separate session cookie and advisory lock, disables production object storage and live YouTube searches, and marks pages noindex. Production and staging share Supabase compute and quota only. Do not copy real user/password/session records or grant staging role access to production.

## UX First — اصل بنیادین محصول

تجربه کاربری در تعریف مسئله، طراحی و Definition of Done مقدم است. کشف‌پذیری، اصطکاک کم، بازخورد معتبر، افشای تدریجی، سازگاری، حالت خالی راهنما، دسترس‌پذیری، RTL/LTR، اختیار و حریم خصوصی و کیفیت واقعی یادگیری معیار طراحی و انتشار هستند. آزمون خودکار جای آزمون تعاملی و کاربر واقعی را نمی‌گیرد. [سند کامل UX First](https://learnopen-eight.vercel.app/fa/profile/1?tab=documents&project=learnopen-software&space=product&doc=ux-first).

### Staging handoff (maintainer-managed credentials)

The staging role is created with NOLOGIN until the maintainer configures its own secure login credential. Never reset the shared project's postgres password or reuse production credentials. In Supabase, activate the dedicated `unipedia_staging_web` role using a fresh strong password under your own access. In Vercel, update only the `UNIPEDIA_DATABASE_URL` variable scoped to Preview / branch `staging` with that role's transaction-pooler URI; keep `UNIPEDIA_STAGE=1`. No production configuration changes are required.

After configuring access, supply the dedicated URI as `UNIPEDIA_STAGING_DATABASE_URL` in a trusted local terminal (not in Git, chat or a command log) and run:

```sh
npm run staging:accounts
```

The command verifies the database role and lack of production schema access, initializes only known synthetic accounts with NULL passwords, and prints each newly generated demo-only password locally. It never resets an existing account's password. Use the protected Preview deployment for testing. Redeploy staging after environment changes and verify that pages load and two demo users can connect. Do not treat a successful build as a successful database connection.

## Industry Bridge — career skills and project marketplace

Public career paths `/fa/path/<slug>`, shared skill lessons `/fa/skills` and `/fa/skill/<id>`, competency pages `/fa/competency/<id>`, live member opportunities `/fa/opportunities`, project marketplace `/fa/projects`, educational examples `?examples=1`. Catalog is curated starter content (15 roles, 56 shared skills, 30 competencies); sample briefs are not jobs or real commissions. Structured listings reference stable registry IDs; project proposals are private to applicant and owner, with one award, no payment or escrow. Run `npm run test:careers` for catalog, references, filtering, proposal privacy and award checks. Contents are original introductory lessons and need expert review; no credential claims.

## Dynamic Ontology & Learning Journey

`/fa/subjects` explores disciplines and courses with bilingual/alias search, faceted filters, and shared knowledge. `/fa/tag/<slug>` resolves stable academic tags. `/fa/paths` explores and compares learning paths, while `?tab=plan` manages multiple private goals and one primary goal. Shared skill self-checks are private, reversible, and never professional certification. Academic maps are indicative, not official curricula. Old field/course and path URLs remain. `npm run test:ontology` tests distinct approved counts, faceted filters, isolated plans and multi-role listings. Taxonomy moderation, merge/split and validated competency evidence remain future work.

## Assessment workspace

`/fa/questions`, `/fa/assessments`, `/fa/test/<id>`, `/fa/review-questions`, `/fa/issues`, `/fa/diagram`, `/fa/question-import`. Timed self-tests with revision snapshots and private saved choices, raw topic reports, error review (1/3/7/14 days), issue lifecycle, constrained vector circuit rendering and atomic CSV/TSV imports into pending review. Personal practice is not a proctored exam or national t-score. Official 1405 archive and coordinated tests are high-priority roadmap work, not imported. Run `npm run test:assessments`.
