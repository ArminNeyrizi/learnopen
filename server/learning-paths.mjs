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
for(const c of careers)if(!learningPaths.some(p=>p.slug===c.slug))learningPaths.push({slug:c.slug,kind:'career',title:c.title,en:c.en,description:c.description,enDescription:c.en+' — practical skills, competencies and projects.',sections:c.sections.map(s=>({title:s.title,en:s.en,topics:s.skillIds.map(id=>getSkill(id).title)}))});
export const getLearningPath = slug => learningPaths.find(p=>p.slug===slug);
