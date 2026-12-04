CREATE TEMP TABLE circuit_sprint_seed(kind TEXT NOT NULL,topic TEXT NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,solution TEXT NOT NULL,quiz TEXT NOT NULL,difficulty TEXT NOT NULL,refs TEXT NOT NULL);
INSERT INTO circuit_sprint_seed VALUES
('article','توپولوژی مدار','گره، شاخه، حلقه و درخت مدار','تعداد معادله مستقل و تشخیص اتصالات پیش از محاسبه.','## زبان مدار

گره مجموعه نقاط متصل به یکدیگر با سیم ایده‌آل است. شاخه عنصر یا مسیر تعریف‌شده بین دو گره است. حلقه مسیر بسته و مش حلقه‌ای در مدار مسطح بدون حلقه داخلی است. رسم متفاوت سیم‌ها توپولوژی را تغییر نمی‌دهد.

## معادلات مستقل

برای گراف متصل با $n$ گره و $b$ شاخه، تعداد معادلات مستقل KCL برابر $n-1$ و تعداد حلقه‌های مستقل $b-n+1$ است. درخت فراگیر $n-1$ شاخه دارد و افزودن هر شاخه خارج درخت یک حلقه بنیادی ایجاد می‌کند.

## مثال

مداری با ۵ گره و ۸ شاخه دارای ۴ معادله مستقل جریان و ۴ حلقه مستقل است. انتخاب مرجع زمین فقط مبدأ ولتاژ را تعیین می‌کند، نه جریان واقعی.

## دام امتحان

تقاطع سیم‌ها تنها با نشانه اتصال یا تعریف صریح، گره مشترک است. مقاومت‌های ظاهراً کنار هم وقتی سری‌اند که گره مشترکشان شاخه دیگری نداشته باشد.','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('article','مدار غیرخطی','مشخصه عنصر، نقطه کار و خط بار','حل هم‌زمان رابطه غیرخطی عنصر و محدودیت شبکه.','## روش خط بار

برای منبع DC $V_s$ و مقاومت سری $R$، رابطه شبکه $i=(V_s-v)/R$ است. این خط را با مشخصه عنصر $i=f(v)$ تقاطع بدهید. هر تقاطع یک نقطه کار ممکن است.

## مثال

اگر $V_s=12V$، $R=2\Omega$ و عنصر غیرخطی $i=v^2/4$ برای $v\geq0$ باشد:

$$12=v+2(v^2/4)$$

$$v^2+2v-24=0\Rightarrow v=4\;\mathrm V\quad \text{or}\quad v=-6\;\mathrm V$$

ریشه دوم خارج دامنه است؛ بنابراین $i=4A$. کنترل KVL: $4+2(4)=12$.

## مشخصه قطعه‌ای

هر ناحیه را جداگانه حل کنید؛ پاسخ باید شرط همان ناحیه را ارضا کند. نقطه کار چندگانه ممکن است و برای پایداری به مدل دینامیکی نیاز است. جمع آثار برای خود عنصر غیرخطی برقرار نیست.

## دام امتحان

شیب مماس مشخصه در نقطه کار با نسبت $v/i$ یکسان نیست؛ مقاومت تفاضلی $dv/di$ است.','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('article','ابره‌گره','تحلیل ابرگره با منبع ولتاژ','نوشتن KCL مرز ابرگره و رابطه ولتاژ منبع مستقل یا وابسته.','## چه زمانی ابرگره؟

منبع ولتاژ ایده‌آل بین دو گره غیرمرجع جریان نامعلوم دارد. دو گره و منبع بین آن‌ها را یک ابرگره در نظر بگیرید. KCL فقط برای شاخه‌هایی است که مرز ابرگره را قطع می‌کنند. سپس معادله ولتاژ منبع را جدا بنویسید.

## مثال

گره $a$ با $2\Omega$ و گره $b$ با $4\Omega$ به زمین وصل‌اند؛ $v_a-v_b=6V$.

$$v_a/2+v_b/4=0,\qquad v_a-v_b=6$$

از $2v_a+v_b=0$ نتیجه $v_a=2V$ و $v_b=-4V$ به دست می‌آید.

## منبع وابسته

اگر $v_a-v_b=\mu v_x$ باشد، رابطه تعریف $v_x$ را با جهت قطبیت اضافه کنید. ابرگره لزوماً ولتاژ یکسان درون خود ندارد. منبع ولتاژ متصل به زمین، مقدار گره را مستقیم معلوم می‌کند.

```circuit
{"width":460,"height":220,"parts":[{"type":"voltage","x1":330,"y1":50,"x2":110,"y2":50,"label":"6 V"},{"type":"resistor","x1":110,"y1":50,"x2":110,"y2":180,"label":"2 Ω"},{"type":"resistor","x1":330,"y1":50,"x2":330,"y2":180,"label":"4 Ω"},{"type":"wire","x1":110,"y1":180,"x2":330,"y2":180},{"type":"node","x":110,"y":50,"label":"a"},{"type":"node","x":330,"y":50,"label":"b"},{"type":"ground","x":220,"y":180}]}
```','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('article','ابرمش','تحلیل ابرمش با منبع جریان','KVL حلقه بیرونی و معادله اختلاف جریان مش‌ها.','## روش

در مدار مسطح، اگر منبع جریان بین دو مش باشد، ولتاژ آن معلوم نیست. KVL را دور مرز بیرونی دو مش بنویسید، شاخه منبع جریان را کنار بگذارید و قید جریان را اضافه کنید. با جهت ساعت‌گرد و منبع مشترک رو به پایین در شاخه میان دو مش، جریان شاخه $i_1-i_2$ است.

## مثال

فرض کنید مجموع افت مقاومت‌های بیرونی $2i_1+4i_2$ و افزایش ولتاژ بیرونی ۱۰ ولت باشد؛ منبع مشترک $i_1-i_2=2A$.

$$2i_1+4i_2=10,\quad i_1-i_2=2$$

با جایگذاری $i_1=i_2+2$، $i_2=1A$ و $i_1=3A$. اگر جهت منبع برعکس باشد، علامت قید تغییر می‌کند.

## دام امتحان

جریان مشترک اختلاف جریان مش است، نه جمع آن‌ها در قرارداد ساعت‌گرد مشترک. منبع وابسته را حذف نکنید؛ رابطه کنترلی را بنویسید.','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('article','تبدیل منبع','تبدیل منبع ولتاژ و جریان','معادل‌سازی دو سر شبکه، با حفظ قطبیت و جریان مرجع.','## رابطه تونن و نورتن

منبع ولتاژ $V_s$ سری با $R$ از دید پایانه‌ها معادل منبع جریان $I_s=V_s/R$ موازی با همان $R$ است. جهت منبع جریان به سمت پایانه مثبت ولتاژ بی‌باری است.

## مثال

منبع ۱۸ ولت و مقاومت سری ۶ اهم، منبع ۳ آمپر موازی ۶ اهم را می‌سازد. اگر بار ۳ اهم متصل شود، $I_L=18/(6+3)=2A$. در معادل جریان، تقسیم جریان $3\times6/(6+3)=2A$ می‌دهد.

## حدود تبدیل

معادل‌سازی فقط رفتار پایانه‌ها را حفظ می‌کند، نه توان داخلی همه عناصر. اگر متغیر کنترل‌کننده منبع وابسته داخل بخش تبدیل‌شونده باشد، آن را با رابطه صحیح نگه دارید. منبع ولتاژ ایده‌آل بدون مقاومت سری را به منبع جریان محدود تبدیل نکنید.','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('article','تونن با منابع وابسته','مقاومت معادل با منبع وابسته و منبع آزمون','محاسبه Rth بدون خاموش‌کردن منابع وابسته.','## دستور حل

۱. بار را جدا کنید و ولتاژ مدار باز $V_{oc}=V_{th}$ را به دست آورید.

۲. فقط منابع مستقل را صفر کنید: ولتاژ ایده‌آل اتصال کوتاه، جریان ایده‌آل مدار باز. منابع وابسته فعال می‌مانند.

۳. منبع آزمون $V_t$ یا $I_t$ به پایانه‌ها اعمال کنید. با قرارداد جریان واردشونده به شبکه $R_{th}=V_t/I_t$.

## مثال

پایانه‌ای به مقاومت $4\Omega$ و منبع جریان وابسته رو به بالا $0.1v$ آمپر موازی متصل است. منبع آزمون $v=1V$ جریان ورودی $1/4-0.1=0.15A$ می‌دهد.

$$R_{th}=\frac{1}{0.15}=\frac{20}{3}\Omega$$

این شبکه فعال می‌تواند مقاومت صفر یا منفی هم داشته باشد. رابطه انتقال بیشینه توان معمول برای $R_{th}>0$ و بار مقاومتی معتبر است. اگر $V_{oc}$ و $I_{sc}$ هر دو صفر باشند، نسبت آن‌ها قابل استفاده نیست و منبع آزمون لازم است.','','','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','توپولوژی مدار','آمادگی مدار ۱ — تعداد حلقه مستقل','تمرین تألیفی با پاسخ تشریحی؛ توپولوژی مدار','گراف مدار متصل ۶ گره و ۱۰ شاخه دارد. چند معادله KCL مستقل و چند حلقه مستقل داریم؟','$$n-1=5,\qquad b-n+1=10-6+1=5$$
گره مرجع یک معادله KCL وابسته را حذف می‌کند.','{"choices":["۵ و ۵","۶ و ۴","۵ و ۴","۶ و ۵"],"correct":1}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','توان و انرژی','آمادگی مدار ۱ — تشخیص قرارداد مصرف‌کننده','تمرین تألیفی با پاسخ تشریحی؛ توان و انرژی','ولتاژ دو سر عنصری ۸ ولت است و جریان ۳ آمپر از پایانه منفی وارد می‌شود. توان جذب‌شده چقدر است؟','جریان از پایانه منفی وارد شده است، پس $p_{abs}=-vi=-8(3)=-24W$. عنصر ۲۴ وات تحویل می‌دهد.','{"choices":["۲۴ وات","−۲۴ وات","۸/۳ وات","−۸/۳ وات"],"correct":2}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','توان و انرژی','آمادگی مدار ۱ — موازنه توان','تمرین تألیفی با پاسخ تشریحی؛ توان و انرژی','سه عنصر توان جذب‌شده ۱۲، ۱۸ و −۵ وات دارند. توان جذب‌شده عنصر چهارم در شبکه بسته ایده‌آل چیست؟','$$12+18-5+p_4=0\Rightarrow p_4=-25W$$
عنصر چهارم توان تحویل می‌دهد.','{"choices":["−۳۵ W","۲۵ W","−۲۵ W","۳۵ W"],"correct":3}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','بار، جریان و ولتاژ','آمادگی مدار ۱ — انتگرال جریان','تمرین تألیفی با پاسخ تشریحی؛ بار، جریان و ولتاژ','برای $0\le t\le3$ ثانیه، جریان $i(t)=2t+1$ آمپر است. بار عبوری چقدر است؟','$$q=\int_0^3(2t+1)dt=[t^2+t]_0^3=12C$$','{"choices":["۹ C","۶ C","۱۵ C","۱۲ C"],"correct":4}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','مدار غیرخطی','آمادگی مدار ۱ — نقطه کار مجاز','تمرین تألیفی با پاسخ تشریحی؛ مدار غیرخطی','منبع ۱۵ ولت، مقاومت ۲ اهم و عنصر غیرخطی سری با مشخصه $i=v^2/2$ برای $v\ge0$ داریم. ولتاژ عنصر چند ولت است؟','$$15=v+2(v^2/2)=v+v^2$$
$$v=(-1\pm\sqrt{61})/2$$
ریشه مثبت تنها ریشه مجاز است. جریان از $v^2/2$ محاسبه می‌شود.','{"choices":["۳ V","۵ V","(√61−1)/2 V","(√61+1)/2 V"],"correct":3}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','مدار غیرخطی','آمادگی مدار ۱ — بررسی ناحیه قطعه‌ای','تمرین تألیفی با پاسخ تشریحی؛ مدار غیرخطی','مدار منبع ۷ ولت، مقاومت سری ۱ اهم و عنصری با $i=0$ برای $v<1V$ و $i=2(v-1)$ آمپر برای $v\ge1V$ دارد. نقطه کار چیست؟','اگر قطع فرض کنیم، $v=7V$ می‌شود که شرط $v<1$ را نقض می‌کند. در ناحیه فعال، $7=v+2(v-1)=3v-2$؛ پس $v=3V$ و $i=4A$.','{"choices":["v=7 V, i=0 A","v=3 V, i=4 A","v=4 V, i=3 A","v=1 V, i=6 A"],"correct":2}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','سری و موازی','آمادگی مدار ۱ — شبکه ترکیبی','تمرین تألیفی با پاسخ تشریحی؛ سری و موازی','مقاومت ۳ اهم با ترکیب موازی ۶ و ۱۲ اهم سری است. مقاومت کل چند اهم است؟','$$R_p=\frac{6\times12}{6+12}=4\Omega,\quad R_{eq}=3+4=7\Omega$$','{"choices":["۵","۹","۷","۲۱"],"correct":3}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تقسیم ولتاژ و جریان','آمادگی مدار ۱ — تقسیم ولتاژ با شکل','تمرین تألیفی با پاسخ تشریحی؛ تقسیم ولتاژ و جریان','در مدار شکل، ولتاژ گره a نسبت به سیم پایینی چقدر است؟

```circuit
{"width":460,"height":220,"parts":[{"type":"voltage","x1":70,"y1":175,"x2":70,"y2":55,"label":"18 V"},{"type":"wire","x1":70,"y1":55,"x2":125,"y2":55},{"type":"resistor","x1":125,"y1":55,"x2":290,"y2":55,"label":"3 Ω"},{"type":"wire","x1":290,"y1":55,"x2":370,"y2":55},{"type":"resistor","x1":370,"y1":55,"x2":370,"y2":175,"label":"6 Ω"},{"type":"wire","x1":370,"y1":175,"x2":70,"y2":175},{"type":"node","x":370,"y":55,"label":"a"},{"type":"ground","x":250,"y":175}]}
```','$$I=18/(3+6)=2A,\quad v_a=6(2)=12V$$
جریان یکسان از مقاومت‌های سری عبور می‌کند.','{"choices":["۶ V","۹ V","۱۸ V","۱۲ V"],"correct":4}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تقسیم ولتاژ و جریان','آمادگی مدار ۱ — تقسیم جریان','تمرین تألیفی با پاسخ تشریحی؛ تقسیم ولتاژ و جریان','منبع جریان ۹ آمپر به دو مقاومت موازی ۳ و ۶ اهم جریان می‌دهد. جریان مقاومت ۶ اهم چیست؟

```circuit
{"width":460,"height":220,"parts":[{"type":"current","x1":75,"y1":175,"x2":75,"y2":55,"label":"9 A"},{"type":"wire","x1":75,"y1":55,"x2":380,"y2":55},{"type":"resistor","x1":220,"y1":55,"x2":220,"y2":175,"label":"3 Ω"},{"type":"resistor","x1":380,"y1":55,"x2":380,"y2":175,"label":"6 Ω"},{"type":"wire","x1":75,"y1":175,"x2":380,"y2":175},{"type":"node","x":220,"y":55,"label":"v"},{"type":"node","x":220,"y":175,"label":""},{"type":"ground","x":220,"y":175}]}
```','$$I_{6}=9\frac{3}{3+6}=3A$$
مقاومت بزرگ‌تر جریان کم‌تری می‌گیرد.','{"choices":["۳ A","۶ A","۴٫۵ A","۹ A"],"correct":1}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تحلیل گره','آمادگی مدار ۱ — گره تک‌مجهولی','تمرین تألیفی با پاسخ تشریحی؛ تحلیل گره','در شکل منبع ۴ آمپر به گره v تزریق می‌کند. ولتاژ v را به دست آورید.

```circuit
{"width":460,"height":220,"parts":[{"type":"current","x1":75,"y1":175,"x2":75,"y2":55,"label":"4 A"},{"type":"wire","x1":75,"y1":55,"x2":380,"y2":55},{"type":"resistor","x1":220,"y1":55,"x2":220,"y2":175,"label":"3 Ω"},{"type":"resistor","x1":380,"y1":55,"x2":380,"y2":175,"label":"6 Ω"},{"type":"wire","x1":75,"y1":175,"x2":380,"y2":175},{"type":"node","x":220,"y":55,"label":"v"},{"type":"node","x":220,"y":175,"label":""},{"type":"ground","x":220,"y":175}]}
```','$$v/3+v/6=4\Rightarrow v/2=4\Rightarrow v=8V$$
جریان دو شاخه $8/3$ و $4/3$ آمپر است.','{"choices":["۴ V","۸ V","۱۲ V","۲ V"],"correct":2}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تحلیل گره','آمادگی مدار ۱ — دو گره و کنترل علامت','تمرین تألیفی با پاسخ تشریحی؛ تحلیل گره','گره a با مقاومت ۲ اهم به زمین و گره b با مقاومت ۴ اهم به زمین وصل‌اند. بین a و b مقاومت ۲ اهم است. منبع ۵ آمپر به a تزریق می‌کند. ولتاژ b چیست؟','$$a/2+(a-b)/2=5\Rightarrow2a-b=10$$
$$b/4+(b-a)/2=0\Rightarrow3b=2a$$
جایگذاری: $a=7.5V,b=5V$.','{"choices":["۴ V","۵ V","۶ V","۸ V"],"correct":2}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','ابره‌گره','آمادگی مدار ۱ — ابره‌گره مستقل با شکل','تمرین تألیفی با پاسخ تشریحی؛ ابره‌گره','در مدار شکل، $v_a-v_b=6V$ است. ولتاژ a چیست؟

```circuit
{"width":460,"height":220,"parts":[{"type":"voltage","x1":330,"y1":50,"x2":110,"y2":50,"label":"6 V"},{"type":"resistor","x1":110,"y1":50,"x2":110,"y2":180,"label":"2 Ω"},{"type":"resistor","x1":330,"y1":50,"x2":330,"y2":180,"label":"4 Ω"},{"type":"wire","x1":110,"y1":180,"x2":330,"y2":180},{"type":"node","x":110,"y":50,"label":"a"},{"type":"node","x":330,"y":50,"label":"b"},{"type":"ground","x":220,"y":180}]}
```','$$v_a/2+v_b/4=0\Rightarrow v_b=-2v_a$$
$$v_a-v_b=3v_a=6\Rightarrow v_a=2V$$','{"choices":["۲ V","۴ V","−۴ V","۶ V"],"correct":1}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','ابره‌گره','آمادگی مدار ۱ — قید منبع وابسته','تمرین تألیفی با پاسخ تشریحی؛ ابره‌گره','دو گره a و b به ترتیب با ۲ و ۳ اهم به زمین متصل‌اند. منبع ولتاژ بینشان $v_a-v_b=2v_b$ را تحمیل می‌کند. منبع ۵ آمپر به ابرگره تزریق می‌کند. مقدار b چیست؟','$v_a=3v_b$. از KCL، $3v_b/2+v_b/3=5$. پس $11v_b/6=5\Rightarrow v_b=30/11V$.','{"choices":["۲ V","30/11 V","۳ V","۵ V"],"correct":2}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','منابع مستقل و وابسته','آمادگی مدار ۱ — گره با منبع جریان وابسته','تمرین تألیفی با پاسخ تشریحی؛ منابع مستقل و وابسته','منبع مستقل ۲ آمپر و منبع وابسته $0.1v$ آمپر هر دو به گره v تزریق می‌کنند. گره با ۴ اهم به زمین وصل است. v چیست؟

```circuit
{"width":460,"height":220,"parts":[{"type":"current","x1":70,"y1":180,"x2":70,"y2":50,"label":"2 A"},{"type":"wire","x1":70,"y1":50,"x2":390,"y2":50},{"type":"resistor","x1":235,"y1":50,"x2":235,"y2":180,"label":"4 Ω"},{"type":"dependent-current","x1":390,"y1":180,"x2":390,"y2":50,"label":"0.1 v A"},{"type":"wire","x1":70,"y1":180,"x2":390,"y2":180},{"type":"node","x":235,"y":50,"label":"v"},{"type":"node","x":235,"y":180,"label":""},{"type":"ground","x":235,"y":180}]}
```','$$v/4=2+0.1v\Rightarrow0.15v=2\Rightarrow v=40/3V$$
منبع وابسته خاموش نمی‌شود.','{"choices":["۸ V","۱۰ V","40/3 V","۲۰ V"],"correct":3}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','منابع مستقل و وابسته','آمادگی مدار ۱ — تشخیص واحد ضریب','تمرین تألیفی با پاسخ تشریحی؛ منابع مستقل و وابسته','در منبع جریان وابسته $i=gv_x$ با جریان آمپر و ولتاژ ولت، یکای g چیست؟','$$[g]=A/V=S$$
این منبع VCCS است؛ ضریب آن رسانایی است.','{"choices":["اهم","ولت","بدون بعد","زیمنس"],"correct":4}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تحلیل مش','آمادگی مدار ۱ — دو مش با مقاومت مشترک','تمرین تألیفی با پاسخ تشریحی؛ تحلیل مش','در مدار شکل، جریان ساعت‌گرد مش چپ i1 و راست i2 است. مقدار i2 چیست؟

```circuit
{"width":460,"height":220,"parts":[{"type":"voltage","x1":65,"y1":180,"x2":65,"y2":50,"label":"12 V"},{"type":"resistor","x1":65,"y1":50,"x2":235,"y2":50,"label":"2 Ω"},{"type":"resistor","x1":235,"y1":50,"x2":235,"y2":180,"label":"2 Ω"},{"type":"resistor","x1":235,"y1":50,"x2":405,"y2":50,"label":"4 Ω"},{"type":"wire","x1":405,"y1":50,"x2":405,"y2":180},{"type":"wire","x1":405,"y1":180,"x2":65,"y2":180},{"type":"node","x":235,"y":50,"label":""},{"type":"node","x":235,"y":180,"label":""}]}
```','$$4i_1-2i_2=12,\quad -2i_1+6i_2=0$$
$i_1=3i_2$، در نتیجه $10i_2=12$ و $i_2=1.2A$. $i_1=3.6A$.','{"choices":["۱٫۲ A","۲ A","۳٫۶ A","۶ A"],"correct":1}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تحلیل مش','آمادگی مدار ۱ — جریان مقاومت مشترک','تمرین تألیفی با پاسخ تشریحی؛ تحلیل مش','دو جریان مش ساعت‌گرد ۵ و ۲ آمپر هستند. در شاخه مشترک، جهت مرجع همان جهت مش اول است. جریان شاخه چند آمپر است؟','جریان دو مش در شاخه مشترک خلاف جهت است: $i=5-2=3A$.','{"choices":["۷ A","۳ A","−۳ A","۲ A"],"correct":2}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','ابرمش','آمادگی مدار ۱ — حل قید جریان مشترک','تمرین تألیفی با پاسخ تشریحی؛ ابرمش','معادله KVL ابرمش $3i_1+6i_2=18$ و قید منبع $i_1-i_2=2$ است. i1 چقدر است؟','$i_1=i_2+2$. پس $3(i_2+2)+6i_2=18$ و $i_2=4/3$. بنابراین $i_1=10/3A$.','{"choices":["۲ A","۴ A","10/3 A","۶ A"],"correct":3}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تبدیل منبع','آمادگی مدار ۱ — معادل نورتن','تمرین تألیفی با پاسخ تشریحی؛ تبدیل منبع','منبع ۲۴ ولت سری با ۸ اهم را از دو سر معادل کنید.','$$I_N=24/8=3A,\quad R_N=8\Omega$$
جریان به سمت پایانه مثبت ولتاژ بی‌باری است.','{"choices":["۲ A موازی ۸ Ω","۳ A سری ۸ Ω","۸ A موازی ۳ Ω","۳ A موازی ۸ Ω"],"correct":4}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','اصل جمع آثار','آمادگی مدار ۱ — ترکیب دو پاسخ','تمرین تألیفی با پاسخ تشریحی؛ اصل جمع آثار','در شبکه خطی، سهم منبع ولتاژ از جریان مرجع +۴ آمپر و سهم منبع جریان −۱٫۵ آمپر است. جریان کل چیست؟','جمع جبری پاسخ‌ها $4-1.5=2.5A$ است. توان را مستقیماً با جمع آثار جمع نمی‌کنیم.','{"choices":["۲٫۵ A","۵٫۵ A","−۲٫۵ A","۱٫۵ A"],"correct":1}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','اصل جمع آثار','آمادگی مدار ۱ — خاموش کردن منابع','تمرین تألیفی با پاسخ تشریحی؛ اصل جمع آثار','برای بررسی سهم یک منبع ولتاژ مستقل، در حضور منبع جریان مستقل دیگر و منبع وابسته چه می‌کنیم؟','منبع جریان مستقل صفر یعنی مدار باز؛ منبع وابسته باید فعال بماند. اصل جمع آثار پاسخ خطی را تفکیک می‌کند.','{"choices":["هر دو منبع دیگر را صفر می‌کنیم","منبع جریان مستقل مدار باز، منبع وابسته فعال","منبع جریان مستقل اتصال کوتاه، وابسته فعال","همه منابع فعال"],"correct":2}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','معادل تونن و نورتن','آمادگی مدار ۱ — تونن از تقسیم ولتاژ','تمرین تألیفی با پاسخ تشریحی؛ معادل تونن و نورتن','از پایانه a و زمین در شکل، معادل تونن چیست؟

```circuit
{"width":460,"height":220,"parts":[{"type":"voltage","x1":70,"y1":175,"x2":70,"y2":55,"label":"20 V"},{"type":"wire","x1":70,"y1":55,"x2":125,"y2":55},{"type":"resistor","x1":125,"y1":55,"x2":290,"y2":55,"label":"4 Ω"},{"type":"wire","x1":290,"y1":55,"x2":370,"y2":55},{"type":"resistor","x1":370,"y1":55,"x2":370,"y2":175,"label":"6 Ω"},{"type":"wire","x1":370,"y1":175,"x2":70,"y2":175},{"type":"node","x":370,"y":55,"label":"a"},{"type":"ground","x":250,"y":175}]}
```','ولتاژ بی‌باری $20(6/(4+6))=12V$. منبع ولتاژ مستقل را اتصال کوتاه می‌کنیم؛ $R_{th}=4\parallel6=24/10=2.4\Omega$.','{"choices":["۲۰ V و ۱۰ Ω","۸ V و ۲٫۴ Ω","۱۲ V و ۲٫۴ Ω","۱۲ V و ۱۰ Ω"],"correct":3}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تونن با منابع وابسته','آمادگی مدار ۱ — منبع آزمون','تمرین تألیفی با پاسخ تشریحی؛ تونن با منابع وابسته','شبکه پایانه‌ای شامل مقاومت ۵ اهم به زمین و منبع جریان وابسته $0.05v$ آمپر از زمین به پایانه است. مقاومت تونن چیست؟','با $v_t=1V$، جریان وارد شبکه $1/5-0.05=0.15A$. بنابراین $R_{th}=1/0.15=20/3\Omega$.','{"choices":["۵ Ω","۲۰ Ω","۴ Ω","20/3 Ω"],"correct":4}','hard','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','انتقال بیشینه توان','آمادگی مدار ۱ — بار بهینه DC','تمرین تألیفی با پاسخ تشریحی؛ انتقال بیشینه توان','معادل تونن یک شبکه $V_{th}=18V,R_{th}=6\Omega$ است. بیشینه توان بار مقاومتی چیست؟','$R_L=R_{th}=6\Omega$؛ $P_{max}=V_{th}^2/(4R_{th})=324/24=13.5W$.','{"choices":["۱۳٫۵ W","۲۷ W","۵۴ W","۹ W"],"correct":1}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','خازن','آمادگی مدار ۱ — پیوستگی و انرژی','تمرین تألیفی با پاسخ تشریحی؛ خازن','خازن ۴ میکروفاراد با ولتاژ ۱۰ ولت چه انرژی ذخیره کرده است؟','$$W=\tfrac12CV^2=0.5(4\mu F)(100)=200\mu J$$
ولتاژ خازن با جریان محدود پیوسته است.','{"choices":["۴۰ μJ","۲۰۰ μJ","۴۰۰ μJ","۲ μJ"],"correct":2}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','سلف','آمادگی مدار ۱ — انرژی و تغییر جریان','تمرین تألیفی با پاسخ تشریحی؛ سلف','سلف ۲ هنری جریان ۳ آمپر دارد. انرژی آن چیست؟','$$W=\tfrac12Li^2=0.5(2)(9)=9J$$
جریان سلف با ولتاژ محدود پیوسته است.','{"choices":["۶ J","۱۸ J","۹ J","۳ J"],"correct":3}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','مدار RC','آمادگی مدار ۱ — پاسخ گذرای مرتبه اول','تمرین تألیفی با پاسخ تشریحی؛ مدار RC','خازن با ولتاژ اولیه صفر از طریق ۲ کیلو‌اهم و ۵۰۰ میکروفاراد به منبع ۱۰ ولت وصل می‌شود. ولتاژ پس از یک ثانیه تقریباً چقدر است؟','$\tau=RC=1s$. $v_C(t)=10(1-e^{-t/\tau})$. در یک ثانیه $v_C\approx6.32V$.','{"choices":["۳٫۶۸ V","۱۰ V","۵ V","۶٫۳۲ V"],"correct":4}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','مدار RL','آمادگی مدار ۱ — پاسخ طبیعی','تمرین تألیفی با پاسخ تشریحی؛ مدار RL','سلف ۲ هنری با جریان اولیه ۴ آمپر از طریق مقاومت ۴ اهم تخلیه می‌شود. ثابت زمانی چیست؟','$$\tau=L/R=2/4=0.5s,\quad i(t)=4e^{-2t}$$','{"choices":["۰٫۵ s","۲ s","۸ s","۱ s"],"correct":1}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','مدار RLC','آمادگی مدار ۱ — نوع پاسخ طبیعی','تمرین تألیفی با پاسخ تشریحی؛ مدار RLC','مدار سری RLC با $R=4\Omega,L=1H,C=1/4F$ از نظر میرایی در چه وضعیتی است؟','$\alpha=R/(2L)=2$ و $\omega_0=1/\sqrt{LC}=2$. برابری آن‌ها میرایی بحرانی است.','{"choices":["کم‌میرایی","بحرانی","پر‌میرایی","بی‌میرایی"],"correct":2}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','فازور و امپدانس','آمادگی مدار ۱ — امپدانس سری','تمرین تألیفی با پاسخ تشریحی؛ فازور و امپدانس','مقاومت ۳ اهم و سلفی با راکتانس ۴ اهم سری‌اند. اندازه و زاویه امپدانس چیست؟','$Z=3+j4$. اندازه $\sqrt{9+16}=5\Omega$ و زاویه $\tan^{-1}(4/3)=53.13^\circ$.','{"choices":["۷ Ω و صفر","۱ Ω و ۹۰°","۵ Ω و ۵۳٫۱۳°","۵ Ω و −۵۳٫۱۳°"],"correct":3}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','توان متناوب','آمادگی مدار ۱ — توان اکتیو','تمرین تألیفی با پاسخ تشریحی؛ توان متناوب','ولتاژ RMS برابر ۱۰۰ ولت و جریان RMS برابر ۲ آمپر، با ضریب توان ۰٫۸ پس‌فاز است. توان اکتیو چیست؟','$$P=VI\cos\phi=100(2)(0.8)=160W$$
توان ظاهری ۲۰۰ VA و راکتیو ۱۲۰ var است.','{"choices":["۲۰۰ W","۱۲۰ W","۲۵۰ W","۱۶۰ W"],"correct":4}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','پاسخ فرکانسی و تشدید','آمادگی مدار ۱ — تشدید سری','تمرین تألیفی با پاسخ تشریحی؛ پاسخ فرکانسی و تشدید','برای $L=1H,C=0.01F$، فرکانس زاویه‌ای تشدید سری چقدر است؟','$$\omega_0=1/\sqrt{LC}=1/0.1=10\;rad/s$$
فرکانس هرتز $10/(2\pi)$ است.','{"choices":["۱۰ rad/s","۱۰۰ rad/s","۱ rad/s","۰٫۱ rad/s"],"correct":1}','easy','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تقویت‌کننده عملیاتی','آمادگی مدار ۱ — بهره معکوس‌کننده','تمرین تألیفی با پاسخ تشریحی؛ تقویت‌کننده عملیاتی','در تقویت‌کننده ایده‌آل با فیدبک منفی، $R_{in}=2k\Omega,R_f=10k\Omega$ و ورودی ۰٫۴ ولت است؛ خروجی در ناحیه خطی چیست؟','$$v_o=-R_f/R_{in}\,v_i=-5(0.4)=-2V$$
فرض کرده‌ایم خروجی اشباع نشده است.','{"choices":["۲ V","−۲ V","−۵ V","۰٫۰۸ V"],"correct":2}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
('question','تبدیل لاپلاس','آمادگی مدار ۱ — مدار طبیعی RC','تمرین تألیفی با پاسخ تشریحی؛ تبدیل لاپلاس','خازن با $v_C(0)=3V$ و ثابت زمانی ۲ ثانیه تخلیه می‌شود. تبدیل لاپلاس ولتاژ چیست؟','$v_C(t)=3e^{-t/2}u(t)$. از $\mathcal L\{e^{-at}u(t)\}=1/(s+a)$ نتیجه $V_C(s)=3/(s+0.5)$ است.','{"choices":["3/(s+2)","3s/(s+0.5)","3/(s+0.5)","0.5/(s+3)"],"correct":3}','medium','MIT OpenCourseWare · Circuits and Electronics | https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/');
CREATE TEMP TABLE circuit_sprint_map(entry_id INTEGER,revision_id INTEGER,seed_row INTEGER,owner_id INTEGER);
INSERT INTO circuit_sprint_map
SELECT (SELECT COALESCE(max(id),0) FROM entries)+row_number() OVER(ORDER BY s.rowid),
(SELECT COALESCE(max(id),0) FROM revisions)+row_number() OVER(ORDER BY s.rowid),s.rowid,u.id
FROM circuit_sprint_seed s CROSS JOIN (SELECT id FROM users WHERE email IS NULL AND name='گروه آموزشی یونی‌پدیا' ORDER BY id LIMIT 1) u
WHERE NOT EXISTS(SELECT 1 FROM entries e JOIN revisions r ON r.entry_id=e.id WHERE r.title=s.title AND r.course='مدار الکتریکی ۱');
INSERT INTO entries(id,kind,creator_id,demo)
SELECT m.entry_id,s.kind,m.owner_id,1 FROM circuit_sprint_map m JOIN circuit_sprint_seed s ON s.rowid=m.seed_row;
INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,solution,field,course,topic,language,refs,difficulty,reviewed_at,quiz)
SELECT m.revision_id,m.entry_id,m.owner_id,'approved',s.title,s.summary,s.body,s.solution,'electrical','مدار الکتریکی ۱',s.topic,'fa',s.refs,s.difficulty,CURRENT_TIMESTAMP,s.quiz FROM circuit_sprint_map m JOIN circuit_sprint_seed s ON s.rowid=m.seed_row;
UPDATE entries SET current_id=(SELECT revision_id FROM circuit_sprint_map m WHERE m.entry_id=entries.id) WHERE id IN (SELECT entry_id FROM circuit_sprint_map);
DROP TABLE circuit_sprint_map;
DROP TABLE circuit_sprint_seed;
