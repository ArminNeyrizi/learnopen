import {careers,getSkill} from './career-catalog.mjs';
// Curated educational views; article identities remain in the database.
export const learningPaths = [
  {
    "slug": "computer-engineering",
    "kind": "academic",
    "title": "مهندسی کامپیوتر",
    "en": "Computer Engineering",
    "description": "ریاضیات، محاسبات، سیستم‌ها و طراحی نرم‌افزار.",
    "enDescription": "Mathematics, computation, systems and software design.",
    "sections": [
      {
        "title": "ریاضیات و مبانی",
        "en": "Mathematical foundations",
        "topics": [
          "مشتق و نرخ تغییر",
          "انتگرال معین و مساحت",
          "احتمال شرطی و قاعدهٔ بیز",
          "جبر خطی",
          "آشنایی با نظریهٔ گراف"
        ]
      },
      {
        "title": "محاسبات",
        "en": "Computation",
        "topics": [
          "برنامه‌نویسی مقدماتی",
          "Binary search on a sorted array",
          "ساختمان داده و الگوریتم",
          "پیچیدگی زمانی"
        ]
      },
      {
        "title": "سیستم‌ها و مهندسی",
        "en": "Systems and engineering",
        "topics": [
          "معماری کامپیوتر",
          "سیستم‌عامل",
          "شبکه‌های کامپیوتری",
          "پایگاه داده",
          "مهندسی نرم‌افزار"
        ]
      }
    ]
  },
  {
    "slug": "electrical-engineering",
    "kind": "academic",
    "title": "مهندسی برق",
    "en": "Electrical Engineering",
    "description": "از مبانی مدار و ریاضیات تا الکترونیک، سیگنال و سیستم.",
    "enDescription": "Circuits, mathematics, electronics, signals and systems.",
    "sections": [
      {
        "title": "مبانی",
        "en": "Foundations",
        "topics": [
          "مشتق و نرخ تغییر",
          "انتگرال معین و مساحت",
          "بار، جریان و ولتاژ",
          "قانون اهم",
          "قوانین کیرشهف"
        ]
      },
      {
        "title": "تحلیل مدار",
        "en": "Circuit analysis",
        "topics": [
          "تحلیل گره",
          "تحلیل مش",
          "معادل تونن و نورتن",
          "مدار RC",
          "مدار RL",
          "مدار RLC",
          "فازور و امپدانس",
          "توان متناوب"
        ]
      },
      {
        "title": "تخصص",
        "en": "Specialization",
        "topics": [
          "تقویت‌کننده عملیاتی",
          "تبدیل لاپلاس",
          "سیگنال‌ها و سیستم‌ها",
          "الکترونیک",
          "کنترل خطی"
        ]
      }
    ]
  },
  {
    "slug": "software-engineering",
    "kind": "career",
    "title": "توسعه نرم‌افزار",
    "en": "Software Engineering",
    "description": "مبانی برنامه‌نویسی، طراحی، آزمون و ساخت نرم‌افزار.",
    "enDescription": "Programming, design, testing and maintainable delivery.",
    "sections": [
      {
        "title": "مبانی مشترک",
        "en": "Shared foundations",
        "topics": [
          "برنامه‌نویسی مقدماتی",
          "آشنایی با نظریهٔ گراف",
          "Binary search on a sorted array",
          "ساختمان داده و الگوریتم"
        ]
      },
      {
        "title": "ساخت محصول",
        "en": "Building products",
        "topics": [
          "Git و کنترل نسخه",
          "پایگاه داده",
          "طراحی API",
          "آزمون نرم‌افزار",
          "معماری نرم‌افزار"
        ]
      },
      {
        "title": "تحویل و نگهداری",
        "en": "Delivery and maintenance",
        "topics": [
          "CI/CD",
          "کانتینر و Docker",
          "پایش و مشاهده‌پذیری"
        ]
      }
    ]
  },
  {
    "slug": "devops",
    "kind": "career",
    "title": "DevOps",
    "en": "DevOps",
    "description": "سیستم‌ها، شبکه، خودکارسازی، تحویل پیوسته و قابلیت اطمینان.",
    "enDescription": "Systems, networking, automation, delivery and reliability.",
    "sections": [
      {
        "title": "مبانی سیستم و شبکه",
        "en": "Systems and networking",
        "topics": [
          "آشنایی با نظریهٔ گراف",
          "سیستم‌عامل",
          "Linux و خط فرمان",
          "شبکه‌های کامپیوتری",
          "HTTP و DNS"
        ]
      },
      {
        "title": "تحویل و زیرساخت",
        "en": "Delivery and infrastructure",
        "topics": [
          "Git و کنترل نسخه",
          "CI/CD",
          "کانتینر و Docker",
          "Kubernetes",
          "Infrastructure as Code"
        ]
      },
      {
        "title": "عملیات و اطمینان",
        "en": "Operations and reliability",
        "topics": [
          "پایش و مشاهده‌پذیری",
          "مدیریت رخداد",
          "امنیت نرم‌افزار",
          "SRE و قابلیت اطمینان"
        ]
      }
    ]
  },
  {
    "slug": "mlops",
    "kind": "career",
    "title": "MLOps",
    "en": "MLOps",
    "description": "پیوند ریاضیات، یادگیری ماشین، مهندسی داده و عملیات نرم‌افزار.",
    "enDescription": "Mathematics, ML, data engineering and software operations.",
    "sections": [
      {
        "title": "مبانی علمی",
        "en": "Scientific foundations",
        "topics": [
          "مشتق و نرخ تغییر",
          "جبر خطی",
          "احتمال شرطی و قاعدهٔ بیز",
          "آشنایی با نظریهٔ گراف",
          "یادگیری ماشین",
          "ارزیابی مدل"
        ]
      },
      {
        "title": "داده و بازتولید",
        "en": "Data and reproducibility",
        "topics": [
          "Python",
          "پایگاه داده",
          "مهندسی داده",
          "Git و کنترل نسخه",
          "مدیریت آزمایش و نسخه مدل"
        ]
      },
      {
        "title": "استقرار و عملیات",
        "en": "Deployment and operations",
        "topics": [
          "CI/CD",
          "کانتینر و Docker",
          "Kubernetes",
          "پایش و مشاهده‌پذیری",
          "پایش مدل و رانش داده"
        ]
      }
    ]
  }
];
// Indicative academic routes, not accredited degree curricula. Missing lessons
// remain explicitly planned; titles resolve to the single approved reference.
const academic=(slug,title,en,description,enDescription,sections)=>({slug,kind:'academic',title,en,description,enDescription,sections:sections.map(([title,en,topics])=>({title,en,topics}))});
learningPaths.push(
 academic('mathematics','ریاضیات','Mathematics','ساختار، تغییر و استدلال کمی.','Structure, change and quantitative reasoning.',[['آنالیز','Analysis',['مشتق و نرخ تغییر','انتگرال معین و مساحت','حد و پیوستگی']],['گسسته و جبر','Discrete mathematics and algebra',['آشنایی با نظریهٔ گراف','جبر خطی','اثبات ریاضی']],['احتمال','Probability',['احتمال شرطی و قاعدهٔ بیز']]]),
 academic('physics','فیزیک','Physics','مدل‌سازی حرکت، نیرو، انرژی و پدیده‌های طبیعی.','Model motion, force and energy.',[['مبانی ریاضی','Mathematical foundations',['مشتق و نرخ تغییر','انتگرال معین و مساحت']],['مکانیک','Mechanics',['قوانین حرکت نیوتن','کار و انرژی','تکانه']],['الکتریسیته','Electricity',['بار، جریان و ولتاژ','قانون اهم']]]),
 academic('statistics','آمار و احتمال','Statistics','استدلال درباره عدم قطعیت، داده و نتیجه‌گیری.','Reasoning about uncertainty and data.',[['مبانی','Foundations',['احتمال شرطی و قاعدهٔ بیز','متغیر تصادفی','توزیع احتمال']],['استنباط','Inference',['نمونه‌گیری','برآورد و آزمون فرض']],['کاربرد','Applications',['رگرسیون','تحلیل داده']]]),
 academic('computer-science','علوم کامپیوتر','Computer Science','الگوریتم، ساختار گسسته و محاسبه.','Algorithms, discrete structure and computation.',[['گسسته','Discrete foundations',['آشنایی با نظریهٔ گراف','احتمال شرطی و قاعدهٔ بیز','جبر خطی']],['الگوریتم','Algorithms',['Binary search on a sorted array','ساختمان داده و الگوریتم','پیچیدگی زمانی']],['محاسبه','Computation',['نظریه محاسبات','سیستم‌عامل','پایگاه داده']]]),
 academic('industrial-engineering','مهندسی صنایع','Industrial Engineering','تحلیل سیستم، بهینه‌سازی و مدیریت عملیات.','Systems, optimization and operations.',[['مبانی کمی','Quantitative foundations',['مشتق و نرخ تغییر','آشنایی با نظریهٔ گراف','احتمال شرطی و قاعدهٔ بیز']],['سیستم و عملیات','Operations',['تحقیق در عملیات','مدیریت تولید','کنترل کیفیت']],['پروژه','Projects',['مدیریت پروژه','بهینه‌سازی']]]),
 academic('architecture','معماری','Architecture','شناخت فضا، طراحی و مستندات معماری.','Space, design and architectural documentation.',[['مبانی','Foundations',['مبانی طراحی معماری','هندسه و ترسیم']],['طراحی','Design',['برنامه‌ریزی فضا','تاریخ معماری']],['فناوری','Technology',['مدل‌سازی اطلاعات ساختمان','مصالح ساختمانی']]]),
 academic('civil-engineering','مهندسی عمران','Civil Engineering','مبانی علمی ساختمان و زیرساخت.','Scientific foundations of buildings and infrastructure.',[['مبانی','Foundations',['قوانین حرکت نیوتن','انتگرال معین و مساحت','جبر خطی']],['مهندسی','Engineering',['استاتیک','مقاومت مصالح','تحلیل سازه']],['اجرا','Execution',['مدیریت ساخت','متره و برآورد']]]),
 academic('business-management','مدیریت و کسب‌وکار','Business & Management','تصمیم‌گیری، مدیریت منابع، بازار و سازمان.','Decisions, resources, markets and organizations.',[['مبانی','Foundations',['احتمال شرطی و قاعدهٔ بیز','مبانی مدیریت','اقتصاد خرد']],['کاربرد','Applications',['بازاریابی','رفتار سازمانی','مدیریت عملیات']]]),
 academic('accounting-finance','حسابداری و مالی','Accounting & Finance','مبانی ثبت مالی، تحلیل و تصمیم‌گیری.','Financial records, analysis and decisions.',[['مبانی','Foundations',['معادله حسابداری','مبانی اقتصاد','احتمال شرطی و قاعدهٔ بیز']],['گزارش و تحلیل','Reporting and analysis',['صورت‌های مالی','مدیریت مالی','بودجه‌ریزی']]]),
 academic('visual-communication','ارتباط تصویری و طراحی','Visual Communication','مبانی ارتباط بصری، رسانه و طراحی.','Visual messaging, media and design.',[['مبانی','Foundations',['مبانی طراحی بصری','تئوری رنگ','تایپوگرافی']],['کاربرد','Applications',['هویت بصری','طراحی گرافیک','روایت تصویری']]])
);
for(const c of careers)if(!learningPaths.some(p=>p.slug===c.slug))learningPaths.push({slug:c.slug,kind:'career',title:c.title,en:c.en,description:c.description,enDescription:c.en+' — practical skills, competencies and projects.',sections:c.sections.map(s=>({title:s.title,en:s.en,topics:s.skillIds.map(id=>getSkill(id).title)}))});
export const getLearningPath = slug => learningPaths.find(p=>p.slug===slug);
