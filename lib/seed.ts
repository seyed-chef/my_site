import type {
  Experience,
  ProcessStep,
  Project,
  Service,
  SiteSettings,
  Skill,
} from "./types";

/*
 * Seed data for the site.
 * Every item marked with needsConfirmation is a draft that the site owner
 * must verify from the admin panel. No employment history, clients, awards
 * or statistics are invented here.
 */

export const seedSettings: SiteSettings = {
  brandFa: "سید حسین شفائی",
  brandEn: "Seyed Hossein Shafaie",
  studioFa: "استودیوی دیجیتال شفائی",
  roleFa: "سازنده محصولات دیجیتال و توسعه‌دهنده وب",
  roleEn: "Digital Creator & Web Developer",
  heroEyebrow: "سید حسین شفائی — استودیوی دیجیتال",
  heroTitle: "طراحی و ساخت محصولات دیجیتال، از اولین ایده تا سفارش واقعی مشتری",
  heroLead:
    "وب‌سایت، داشبورد و ابزارهای تحت وب اختصاصی می‌سازم؛ تجربه‌هایی که برند شما را دقیق نشان می‌دهند و مسیر مشتری را کوتاه می‌کنند.",
  workTitle: "کارهایی که می‌توانید از نزدیک بررسی کنید",
  servicesTitle: "چه چیزی برای شما می‌سازم؟",
  skillsTitle: "از هر انگشت، یک هنر.",
  processTitle: "از سفارش تا تحویل، در چهار گام روشن",
  studioTitle: "قبل از شروع، ظاهر موردعلاقه‌تان را ببینید",
  studioLead:
    "سبک، رنگ، فونت و حرکت را انتخاب کنید و نتیجه را زنده ببینید؛ انتخاب شما مستقیم به سفارش‌ساز منتقل می‌شود.",
  ctaTitle: "پروژه بعدی را با یک گفت‌وگوی ساختارمند شروع کنیم",
  ctaLead:
    "سفارش‌ساز در چند دقیقه نیازمندی‌ها را ثبت می‌کند و پیش‌نویس شما ذخیره می‌ماند.",
  availability: "",
  contactEmail: "",
  phone: "",
  location: "",
  socials: {
    github: "",
    linkedin: "",
    instagram: "",
    telegram: "",
    x: "",
  },
  aboutLead:
    "من سید حسین شفائی هستم؛ محصولات دیجیتال طراحی و توسعه می‌دهم. کارم از یک صفحه زیبا شروع نمی‌شود، از فهم مسئله شروع می‌شود و با محصولی تمام می‌شود که کار می‌کند.",
  aboutBody: `تمرکز من روی ساخت تجربه‌های وب است: از وب‌سایت شخصی و شرکتی تا داشبورد و ابزارهای تعاملی. برای هر پروژه اول ساختار و مسیر کاربر را می‌فهمم، بعد طراحی و پیاده‌سازی را شروع می‌کنم.

به جزئیات اهمیت می‌دهم: فاصله‌ها، خوانایی فارسی، سرعت صفحه، دسترس‌پذیری و این‌که هر بخش یک دلیل مشخص داشته باشد. باور دارم یک وب‌سایت خوب هم‌زمان اعتمادساز است و مسیر تماس و سفارش را ساده می‌کند.

این وب‌سایت خودش نمونه‌ای از همین رویکرد است: طراحی اختصاصی، استودیوی انتخاب سبک، سفارش‌ساز چندمرحله‌ای و پنل مدیریتی که سفارش‌ها را به بریف قابل اجرا تبدیل می‌کند.`,
  aboutPrinciples: [
    "اول مسئله، بعد طراحی؛ هر عنصر باید دلیلی داشته باشد",
    "فارسی‌خوانی و راست‌به‌چپ از روز اول، نه به‌عنوان اضافه",
    "کارکردن با داده واقعی؛ بدون آمار و ادعای بی‌پشتوانه",
    "ساختار تمیز و قابل توسعه برای ادامه کار روی پروژه",
  ].join("\n"),
  contactIntro:
    "برای شروع همکاری می‌توانید فرم تماس را پر کنید یا از سفارش‌ساز پروژه استفاده کنید. سفارش‌ساز کمک می‌کند نیازمندی‌ها را دقیق‌تر ثبت کنیم و پاسخ سریع‌تری بگیرید.",
  budgets: [
    { id: "under-5", label: "تا ۵ میلیون تومان" },
    { id: "5-10", label: "۵ تا ۱۰ میلیون تومان" },
    { id: "10-25", label: "۱۰ تا ۲۵ میلیون تومان" },
    { id: "over-25", label: "بیش از ۲۵ میلیون تومان" },
    { id: "unsure", label: "هنوز مشخص نیست" },
  ],
  timelines: ["در اسرع وقت(کمتر از ۲ هفته)", "۲ تا ۴ هفته", "۱ تا ۲ ماه", "بیش از ۲ ماه", "انعطاف‌پذیر"],
  seoTitle: "سید حسین شفائی | سازنده محصولات دیجیتال و توسعه‌دهنده وب",
  seoDescription:
    "سید حسین شفائی (Seyed Hossein Shafaie) — طراحی و توسعه وب‌سایت، داشبورد و محصولات دیجیتال اختصاصی. مشاهده پروژه‌ها، انتخاب سبک طراحی و ثبت سفارش پروژه.",
  siteUrl: "http://127.0.0.1:3000",
  processSteps: [
    {
      title: "دریافت نیازمندی‌ها",
      description: "سفارش‌ساز یا فرم تماس، اطلاعات اولیه پروژه شما را در یک ساختار مشخص جمع می‌کند.",
    },
    {
      title: "بررسی و تحلیل",
      description: "هدف کسب‌وکار، مخاطب و رقبا را بررسی می‌کنم و شکاف‌های اطلاعاتی را می‌نویسم.",
    },
    {
      title: "تعیین محدوده پروژه",
      description: "فهرست صفحات، امکانات، خروجی‌ها و مرزهای کار در یک جمع‌بندی روشن ثبت می‌شود.",
    },
    {
      title: "طراحی تجربه و رابط",
      description: "ساختار صفحه‌ها، سیستم بصری، تایپوگرافی و حالت‌های تعاملی طراحی می‌شود.",
    },
    {
      title: "توسعه و پیاده‌سازی",
      description: "رابط، منطق سمت سرور و اتصال دیتابیس با کد تمیز و ماژولار ساخته می‌شود.",
    },
    {
      title: "تست و اصلاح",
      description: "مسیرهای اصلی روی دسکتاپ و موبایل بررسی و خطاهای عملکردی و بصری رفع می‌شود.",
    },
    {
      title: "تحویل",
      description: "پروژه روی سرور قرار می‌گیرد، دسترسی‌ها تحویل داده می‌شود و مستندات کوتاه آماده می‌شود.",
    },
    {
      title: "پشتیبانی",
      description: "در صورت توافق، رفع خطا و بهبودهای دوره کوتاه بعد از تحویل انجام می‌شود.",
    },
  ] satisfies ProcessStep[],
};

type SeedProject = Omit<Project, "id" | "createdAt" | "updatedAt">;

export const seedProjects: SeedProject[] = [
  {
    slug: "personal-portfolio-studio",
    title: "وب‌سایت شخصی و استودیوی دیجیتال",
    kind: "وب‌سایت شخصی و تجاری",
    category: "fullstack",
    summary:
      "پلتفرم شخصی سید حسین شفائی؛ از معرفی و نمونه‌کار تا استودیوی طراحی، سفارش‌ساز و پنل مدیریت.",
    year: "۱۴۰۵",
    status: "منتشرشده",
    visibility: "public",
    featured: true,
    needsConfirmation: false,
    role: "طراحی محصول، طراحی بصری و توسعه فول‌استک",
    goal:
      "ساخت یک حضور دیجیتال واحد که هم‌زمان اعتبار حرفه‌ای را نشان دهد، مسیر تماس را کوتاه کند و سفارش مشتریان را با ساختار مشخص دریافت کند.",
    problem:
      "قالب‌های آماده پورتفولیو فقط کارها را فهرست می‌کنند. دلیل تصمیم‌ها را توضیح نمی‌دهند، سبک موردعلاقه مشتری را نمی‌فهمند و درخواست‌ها در چند پیام پراکنده گم می‌شوند.",
    solution:
      "یک تجربه یکپارچه ساخته شد: بخش‌های روایت‌محور، صفحه Case Study برای هر پروژه، استودیوی تعاملی انتخاب سبک، سفارش‌ساز چندمرحله‌ای با ذخیره خودکار و پنل مدیریتی که سفارش، فایل پیوست و بریف پروژه را در یک جا نگه می‌دارد.",
    architecture:
      "رابط کاربری با Next.js App Router و React ساخته شده و APIهای مسیر‌محور در همان پروژه قرار دارند. داده‌ها در SQLite با کتابخانه better-sqlite3 ذخیره می‌شوند و ورودی همه مسیرها با Zod اعتبارسنجی می‌شود. نشست مدیر با کوکی HttpOnly امضاشده مدیریت می‌شود و فایل‌های پیوست فقط از مسیر احرازشده قابل دریافت‌اند.",
    designNotes:
      "جهت هنری «استودیوی طراحی در شب»: کاغذ گرم برای بخش‌های خواندنی، مرکب سرمه‌ای برای قاب اصلی و یک رنگ تاکید آبی الکتریک. نشانه بصری سایت خط‌کش‌های کوچک اندازه‌گیری است که در عنوان بخش‌ها و کارت‌ها تکرار می‌شود.",
    features: [
      "صفحه اصلی با صحنه تعاملی زنده از استودیوی طراحی",
      "معرفی، مهارت‌ها، تجربه‌ها، خدمات و مسیر همکاری",
      "نمونه‌کارها با صفحه Case Study و فیلتر بر اساس دسته و تکنولوژی",
      "استودیوی تعاملی انتخاب سبک، پالت رنگ، فونت و حالت حرکت",
      "سفارش‌ساز ۱۲ مرحله‌ای با منطق شرطی و ذخیره خودکار",
      "پنل مدیریت سفارش‌ها، پروژه‌ها، مهارت‌ها، خدمات و محتوا",
      "تولید بریف اختصاصی پروژه با نسخه‌بندی، ویرایش و خروجی Markdown",
      "راست‌به‌چپ کامل، SEO پایه و نقشه سایت",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "SQLite", "Node.js", "Zod"],
    sections: [
      {
        heading: "اعتبارسنجی و امنیت",
        body:
          "همه ورودی‌ها در سمت کلاینت و سرور بررسی می‌شوند. سفارش‌ها شناسه یکتا دارند و از مسیر عمومی قابل مشاهده نیستند. ورود مدیر محدود به تعداد تلاش مشخص است و هر مسیر مدیریتی نشست را دوباره بررسی می‌کند. فایل‌های پیوست با محدودیت نوع و حجم ذخیره می‌شوند و دانلود آن‌ها فقط برای مدیر ممکن است.",
      },
      {
        heading: "وضعیت فعلی",
        body:
          "این وب‌سایت اکنون روی محیط محلی اجرا می‌شود و همه قابلیت‌های اصلی آن کار می‌کنند. متن‌ها، مهارت‌ها و خدمات از پنل مدیریت قابل ویرایش‌اند تا اطلاعات تأییدشده جای پیش‌نویس‌ها را بگیرد.",
      },
    ],
    liveUrl: "https://seyedhossein-site.onrender.com",
    repoUrl: "",
    visual: "portfolio",
    sort: 1,
  },
  {
    slug: "lara-store",
    title: "فروشگاه لارا — فروشگاه آنلاین تجهیزات گیمینگ",
    kind: "فروشگاه اینترنتی · پلتفرم e-commerce",
    category: "fullstack",
    summary:
      "فروشگاه اینترنتی تجهیزات گیمینگ با شعار «For Skill, Not Skin»؛ کاتالوگ، سبد خرید، سفارش، دیدگاه مشتریان و داشبورد مدیریت.",
    year: "۱۴۰۵",
    status: "منتشرشده",
    visibility: "public",
    featured: true,
    needsConfirmation: false,
    role: "طراحی محصول و رابط کاربری، توسعه فول‌استک و پیاده‌سازی دیتابیس",
    goal:
      "ساخت یک فروشگاه اینترنتی کامل برای تجهیزات گیمینگ که خرید را ساده نگه دارد و اعتماد مشتری را با اطلاعات شفاف جلب کند.",
    problem:
      "فروشگاه‌های گیمینگ معمولاً شلوغ و پر از جلوه‌های تبلیغاتی‌اند. کاربر باید برای رسیدن به قیمت، موجودی و شرایط ارسال چند مرحله اضافه طی کند و مدیریت محصولات و سفارش‌ها هم پراکنده است.",
    solution:
      "یک فروشگاه دوزبانه (فارسی و انگلیسی) و تاریک با کاتالوگ دسته‌بندی‌شده، جست‌وجوی فوری، سبد خرید و پرداخت، سفارش با قیمت‌گذاری سمت سرور، دیدگاه مشتریان با تأیید مدیر و پنل مدیریتی برای محصولات، سفارش‌ها، کدهای تخفیف و آمار.",
    architecture:
      "Next.js App Router با مسیرهای دوزبانه fa/en، React و TypeScript. داده‌ها با Prisma و SQLite ذخیره می‌شوند و برای استقرار روی Postgres آماده‌اند. ورود با bcrypt و نشست‌های کوکی HttpOnly، اعتبارسنجی ورودی با Zod، محدودیت نرخ درخواست و محاسبه قیمت و موجودی در سمت سرور.",
    designNotes:
      "جهت هنری «تاریک، آرام و انتخابی»: پس‌زمینه عمیق، سطوح ذغالی و یک آبی الکتریک کنترل‌شده. عکاسی محصول در فضای تیره، تایپوگرافی ساده و فاصله‌گذاری سخاوتمندانه؛ بدون رنگ‌های RGB و بدون شلوغی.",
    features: [
      "کاتالوگ محصولات با دسته‌بندی، فیلتر و مرتب‌سازی",
      "جست‌وجوی فوری با پیشنهاد محصول",
      "سبد خرید کشویی و پرداخت با قیمت‌گذاری سمت سرور",
      "حساب کاربری، سفارش‌ها، علاقه‌مندی‌ها و مقایسه محصولات",
      "دیدگاه مشتریان با تأیید مدیر و نشان خرید تأییدشده",
      "کد تخفیف، ارسال و رهگیری سفارش",
      "راهنمای انتخاب تجهیزات (Gear Finder) برای کاربران",
      "داشبورد مدیریت با آمار زنده، محصولات، سفارش‌ها و پیام‌ها",
      "رابط دوزبانه فارسی و انگلیسی",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Prisma", "SQLite", "Zod", "Node.js"],
    sections: [
      {
        heading: "امنیت و اعتبارسنجی",
        body:
          "ورودی‌ها در سمت کلاینت و سرور با Zod بررسی می‌شوند. رمز عبور با bcrypt ذخیره می‌شود، نشست‌ها با کوکی HttpOnly مدیریت می‌شوند و مسیرهای مدیریتی نقش کاربر را در سرور بررسی می‌کنند.",
      },
      {
        heading: "وضعیت فعلی",
        body:
          "نسخه فعلی روی محیط محلی اجرا می‌شود. ساختار درگاه پرداخت آماده اتصال است و سفارش‌ها پیش از اتصال درگاه با وضعیت در انتظار پرداخت ثبت می‌شوند.",
      },
    ],
    liveUrl: "",
    repoUrl: "",
    visual: "lara",
    sort: 2,
  },
  {
    slug: "interactive-design-studio",
    title: "استودیوی تعاملی طراحی",
    kind: "ابزار تحت وب",
    category: "frontend",
    summary:
      "انتخاب سبک، پالت رنگ، فونت و حالت حرکت با پیش‌نمایش زنده یک وب‌سایت کوچک در حالت دسکتاپ و موبایل.",
    year: "۱۴۰۵",
    status: "منتشرشده",
    visibility: "public",
    featured: true,
    needsConfirmation: false,
    role: "طراحی تعامل و توسعه فرانت‌اند",
    goal:
      "کمک به مشتری برای این‌که به‌جای توصیف شفاهی سلیقه‌اش، ظاهر موردعلاقه‌اش را ببیند و انتخاب کند.",
    problem:
      "عبارت‌هایی مثل «مدرن و شیک» برای هر کسی معنی متفاوتی دارد. اختلاف سلیقه در مرحله طراحی گران تمام می‌شود.",
    solution:
      "بیش از بیست سبک آماده با پالت، فونت و حالت حرکت پیش‌فرض ساخته شد. هر انتخاب فوراً روی یک وب‌سایت کوچک واقعی اعمال می‌شود: هدر، منو، Hero، دکمه‌ها، کارت‌ها و فوتر. مشتری می‌تواند رنگ دلخواه، گردی گوشه‌ها و تراکم چیدمان را هم تنظیم کند و خروجی انتخاب‌ها به سفارش‌ساز منتقل می‌شود.",
    architecture:
      "پیش‌نمایش یک کامپوننت React است که رنگ‌ها، شعاع گوشه‌ها، فاصله‌ها و تایپوگرافی را از متغیرهای CSS می‌گیرد. سوییچ دسکتاپ و موبایل فقط عرض قالب را تغییر می‌دهد و همان محتوای واقعی را نشان می‌دهد.",
    designNotes:
      "هر سبک با نام و توضیح کوتاه معرفی می‌شود و پالت‌های رنگی با نمونه رنگ واقعی نمایش داده می‌شوند. انیمیشن‌ها فقط برای توضیح تغییر حالت‌ها هستند و با تنظیم کاهش حرکت مرورگر خاموش می‌شوند.",
    features: [
      "بیش از ۲۰ سبک آماده برای کسب‌وکار، فروشگاه، پرتفولیو، کافه، آموزش و رویداد",
      "۲۵ پالت رنگ در طیف تیره و روشن",
      "۱۶ فونت فارسی با پیش‌نمایش واقعی",
      "۶ حالت حرکت از بدون حرکت تا نمایشی",
      "رنگ دلخواه مشتری با انتخاب دقیق چهار رنگ",
      "تنظیم گردی گوشه‌ها و تراکم چیدمان",
      "پیش‌نمایش زنده دسکتاپ و موبایل",
      "خلاصه انتخاب‌ها برای انتقال به سفارش‌ساز",
    ],
    tech: ["React", "TypeScript", "Tailwind CSS", "CSS Variables"],
    sections: [
      {
        heading: "اتصال به سفارش‌ساز",
        body:
          "در مرحله چهارم سفارش‌ساز، همان انتخاب‌ها به‌صورت پیش‌فرض بارگذاری می‌شوند. مشتری می‌تواند در همان صفحه بین سبک‌ها جابه‌جا شود یا برای مقایسه کامل به استودیو برگردد.",
      },
    ],
    liveUrl: "",
    repoUrl: "",
    visual: "studio",
    sort: 3,
  },
  {
    slug: "project-brief-builder",
    title: "سفارش‌ساز پروژه و تولید بریف اختصاصی",
    kind: "وب‌اپلیکیشن · اتوماسیون",
    category: "ai",
    summary:
      "فرایند دریافت سفارش در ۱۲ مرحله بدون حس فرم طولانی؛ همراه با آپلود امن فایل و تولید بریف اجرایی برای هر سفارش.",
    year: "۱۴۰۵",
    status: "منتشرشده",
    visibility: "public",
    featured: true,
    needsConfirmation: false,
    role: "طراحی تجربه کاربری، توسعه فول‌استک و طراحی منطق تولید بریف",
    goal:
      "جمع‌آوری نیازمندی‌های پروژه به شکلی که هم برای مشتری ساده باشد و هم برای شروع توسعه قابل استفاده.",
    problem:
      "درخواست‌های اولیه معمولاً ناقص‌اند: بودجه، صفحات، امکانات و نمونه‌های مرجع مشخص نیستند و زمان زیادی صرف پرسیدن سؤال‌های تکراری می‌شود.",
    solution:
      "سفارش‌ساز مرحله‌به‌مرحله با نوار پیشرفت، ذخیره خودکار و امکان بازگشت به هر مرحله ساخته شد. پس از ثبت، مدیر می‌تواند از روی اطلاعات سفارش یک بریف کامل بسازد که حقایق قطعی، پیشنهادها و موارد نیازمند تأیید را از هم جدا می‌کند.",
    architecture:
      "داده سفارش به‌صورت JSON ساختاریافته در جدول سفارش‌ها ذخیره می‌شود و فایل‌های پیوست در جدول جداگانه به شناسه سفارش وصل می‌شوند. تولید بریف یک تابع سمت سرور است که نسخه‌های مختلف را با شماره نسخه نگه می‌دارد.",
    designNotes:
      "فرم روی موبایل ساخته شده و در هر مرحله فقط سؤال‌های مرتبط دیده می‌شود. کارت‌های انتخاب به‌جای منوی کشویی، روند را قابل حدس‌تر می‌کنند و متن راهنمای کوتاه بالای هر مرحله است.",
    features: [
      "۱۲ مرحله با نوار پیشرفت و ناوبری روان",
      "منطق شرطی و حذف سؤال‌های نامرتبط",
      "ذخیره خودکار در مرورگر و ادامه در جلسه بعد",
      "آپلود امن فایل با محدودیت نوع و حجم",
      "شناسه یکتا و وضعیت برای هر سفارش",
      "تولید بریف اختصاصی با نسخه‌بندی، ویرایش، کپی و دانلود Markdown",
    ],
    tech: ["Next.js", "React", "TypeScript", "SQLite", "Zod", "Node.js"],
    sections: [
      {
        heading: "ساختار بریف تولیدی",
        body:
          "بریف شامل معرفی کسب‌وکار، هدف، نوع پروژه، مخاطب، هویت بصری، صفحات، امکانات، نمونه‌های مرجع، محتوا، الزامات فنی و معیارهای پذیرش است. بخش پایانی به‌طور صریح موارد نامشخص را فهرست می‌کند تا حدس زده نشود.",
      },
      {
        heading: "حریم داده مشتری",
        body:
          "سفارش‌ها فقط از پنل مدیر قابل مشاهده‌اند. هیچ مسیر عمومی برای خواندن سفارش‌ها یا فایل‌ها وجود ندارد و فایل‌های پیوست از مسیر احرازشده دانلود می‌شوند.",
      },
    ],
    liveUrl: "",
    repoUrl: "",
    visual: "order",
    sort: 4,
  },
  {
    slug: "sample-client-project",
    title: "قالب نمونه پروژه مشتری",
    kind: "وب‌سایت شرکتی",
    category: "fullstack",
    summary:
      "این مورد یک پیش‌نویس در پنل مدیریت است تا فرم افزودن پروژه جدید آزمایش شود. تا زمانی که تأیید نشود در سایت نمایش داده نمی‌شود.",
    year: "—",
    status: "پیش‌نویس",
    visibility: "draft",
    featured: false,
    needsConfirmation: true,
    role: "—",
    goal: "—",
    problem: "—",
    solution: "—",
    architecture: "—",
    designNotes: "—",
    features: [],
    tech: [],
    sections: [],
    liveUrl: "",
    repoUrl: "",
    visual: "portfolio",
    sort: 99,
  },
];

type SeedSkill = Omit<Skill, "id" | "hand" | "finger" | "art" | "tools" | "relatedProjects">;

export const seedSkills: SeedSkill[] = [
  { name: "HTML و CSS", nameEn: "HTML & CSS", category: "frontend", level: "hands-on", description: "ساختار معنایی صفحه و استایل‌دهی دقیق، شامل راست‌به‌چپ کامل.", usage: "ساخت تمام صفحات سایت، استودیوی طراحی و حالت‌های واکنش‌گرا.", icon: "FileCode2", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 1 },
  { name: "JavaScript", nameEn: "JavaScript", category: "frontend", level: "familiar", description: "منطق تعاملات سمت کاربر و کار با DOM و رویدادها.", usage: "تعاملات استودیو، فرم سفارش‌ساز و ذخیره خودکار.", icon: "Braces", relatedProject: "interactive-design-studio", needsConfirmation: false, active: true, sort: 2 },
  { name: "TypeScript", nameEn: "TypeScript", category: "frontend", level: "hands-on", description: "نوشتن کد با تایپ مشخص برای کاهش خطا و افزایش خوانایی.", usage: "مدل داده سفارش‌ها، پریست‌های طراحی و کامپوننت‌های سایت.", icon: "Code2", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 3 },
  { name: "React", nameEn: "React", category: "frontend", level: "hands-on", description: "ساخت رابط‌های کامپوننت‌محور با مدیریت حالت روشن.", usage: "استودیوی طراحی زنده، سفارش‌ساز چندمرحله‌ای و پنل مدیریت.", icon: "Atom", relatedProject: "interactive-design-studio", needsConfirmation: false, active: true, sort: 4 },
  { name: "Next.js و طراحی API", nameEn: "Next.js & API Design", category: "frontend", level: "hands-on", description: "مسیر‌یابی، رندر سمت سرور و طراحی APIهای یکپارچه در یک پروژه.", usage: "کل وب‌سایت، مسیرهای API سفارش، تماس، فروشگاه لارا و پنل مدیریت.", icon: "Layers", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 5 },
  { name: "Tailwind CSS", nameEn: "Tailwind CSS", category: "frontend", level: "hands-on", description: "پیاده‌سازی منظم رابط با مقیاس‌های ثابت و کمکی به طراحی سیستم.", usage: "سیستم بصری سایت و صفحه‌های نمایشی.", icon: "Palette", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 6 },
  { name: "طراحی رابط کاربری", nameEn: "UI Design", category: "frontend", level: "familiar", description: "چیدمان، سلسله‌مراتب بصری و انتخاب رنگ و تایپوگرافی برای محصول.", usage: "جهت هنری سایت، استودیو و کارت‌های پروژه.", icon: "PenTool", relatedProject: "personal-portfolio-studio", needsConfirmation: true, active: true, sort: 7 },
  { name: "طراحی واکنش‌گرا", nameEn: "Responsive Design", category: "frontend", level: "hands-on", description: "تجربه یکپارچه از موبایل کوچک تا نمایشگر بزرگ.", usage: "همه صفحات سایت و پیش‌نمایش موبایل در استودیوی طراحی.", icon: "MonitorSmartphone", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 8 },

  { name: "Node.js", nameEn: "Node.js", category: "backend", level: "familiar", description: "اجرای کد جاوااسکریپت سمت سرور برای منطق سایت و ابزارها.", usage: "مسیرهای API، تولید بریف و اسکریپت‌های سرور.", icon: "Server", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 9 },
  { name: "طراحی API", nameEn: "API Design", category: "backend", level: "hands-on", description: "ساخت مسیرهای ساختاریافته با پاسخ‌های روشن و کد وضعیت درست.", usage: "مسیرهای سفارش، تماس، آپلود و مدیریت محتوا.", icon: "Route", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 10 },
  { name: "اعتبارسنجی داده", nameEn: "Zod Validation", category: "backend", level: "hands-on", description: "بررسی ورودی در سمت کلاینت و سرور با قواعد مشترک.", usage: "فرم سفارش، تماس و همه مسیرهای مدیریتی.", icon: "ShieldCheck", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 11 },
  { name: "احراز هویت و نشست", nameEn: "Auth & Sessions", category: "backend", level: "hands-on", description: "ورود مدیر با کوکی امضاشده HttpOnly و کنترل دسترسی مسیرها.", usage: "پنل مدیریت و دانلود امن فایل‌های پیوست.", icon: "KeyRound", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 12 },

  { name: "SQLite", nameEn: "SQLite", category: "database", level: "hands-on", description: "دیتابیس رابطه‌ای سبک و بدون سرور برای پروژه‌های متوسط.", usage: "ذخیره سفارش‌ها، پروژه‌ها، مهارت‌ها، خدمات و پیام‌ها.", icon: "Database", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 13 },
  { name: "SQL", nameEn: "SQL", category: "database", level: "familiar", description: "طراحی جدول‌ها، کوئری‌های پارامتری و رابطه بین داده‌ها.", usage: "ساختار داده سایت و اتصال فایل‌های پیوست به سفارش.", icon: "Table2", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 14 },

  { name: "Git", nameEn: "Git", category: "devops", level: "familiar", description: "مدیریت نسخه‌ها، ثبت تغییرات و بازگشت به نقطه امن.", usage: "ثبت مرحله‌ای تغییرات این پروژه در مخزن محلی.", icon: "GitBranch", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 15 },
  { name: "GitHub", nameEn: "GitHub", category: "devops", level: "familiar", description: "نگهداری مخزن کد و همکاری روی پروژه‌های نرم‌افزاری.", usage: "نگهداری کد پروژه‌ها و پیگیری تغییرات.", icon: "Github", relatedProject: "personal-portfolio-studio", needsConfirmation: true, active: true, sort: 16 },
  { name: "ابزارهای Node و npm", nameEn: "Node Tooling", category: "devops", level: "hands-on", description: "نصب وابستگی‌ها، اجرای اسکریپت‌ها و ساخت نسخه نهایی پروژه.", usage: "ساخت، تست نوع‌ها و اجرای محلی وب‌سایت.", icon: "Package", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 17 },
  { name: "Linux و خط فرمان", nameEn: "Linux & Shell", category: "devops", level: "learning", description: "کار با خط فرمان و دستورهای پایه مدیریت فایل و سرویس.", usage: "در حال یادگیری برای راه‌اندازی و نگهداری سرور.", icon: "Terminal", relatedProject: "", needsConfirmation: false, active: true, sort: 18 },
  { name: "Docker", nameEn: "Docker", category: "devops", level: "learning", description: "مفاهیم کانتینر و اجرای یکپارچه سرویس‌ها.", usage: "در حال یادگیری؛ هنوز در پروژه منتشرشده استفاده نشده است.", icon: "Boxes", relatedProject: "", needsConfirmation: false, active: true, sort: 19 },

  { name: "مهندسی پرامپت برای توسعه", nameEn: "Prompt Engineering", category: "ai", level: "hands-on", description: "نوشتن بریف و دستور دقیق برای تولید محصول با کیفیت قابل تکرار.", usage: "تولید بریف اختصاصی هر سفارش در پنل مدیریت.", icon: "Sparkles", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 20 },
  { name: "اتصال API هوش مصنوعی", nameEn: "AI API Integration", category: "ai", level: "learning", description: "آشنایی با اتصال مدل‌های زبانی از طریق API و مدیریت پاسخ‌ها.", usage: "در حال یادگیری؛ در نسخه فعلی از مدل خارجی استفاده نمی‌شود.", icon: "Cpu", relatedProject: "", needsConfirmation: false, active: true, sort: 21 },

  { name: "اتوماسیون و اسکریپت‌نویسی", nameEn: "Automation & Scripting", category: "programming", level: "familiar", description: "خودکارسازی کارهای تکراری و تولید خروجی‌های ساختاریافته.", usage: "تولید خودکار بریف Markdown از داده سفارش.", icon: "Workflow", relatedProject: "project-brief-builder", needsConfirmation: false, active: true, sort: 22 },
  { name: "ابزارهای تحت وب اختصاصی", nameEn: "Custom Web Tools", category: "programming", level: "hands-on", description: "ساخت ابزارهای کوچک و هدفمند برای حل یک مسئله مشخص.", usage: "استودیوی انتخاب طراحی و سفارش‌ساز تعاملی.", icon: "Wrench", relatedProject: "interactive-design-studio", needsConfirmation: false, active: true, sort: 23 },
  { name: "Python", nameEn: "Python", category: "programming", level: "learning", description: "زبان عمومی برای اسکریپت‌نویسی و پروژه‌های داده و هوش مصنوعی.", usage: "در حال یادگیری؛ در نسخه فعلی سایت استفاده نشده است.", icon: "FileCode", relatedProject: "", needsConfirmation: false, active: true, sort: 24 },

  { name: "SEO پایه", nameEn: "Technical SEO", category: "other", level: "familiar", description: "ساختار معنایی، متادیتا، نقشه سایت و کنترل ایندکس.", usage: "عنوان و توضیح اختصاصی، sitemap، robots و داده ساختاریافته سایت.", icon: "Search", relatedProject: "personal-portfolio-studio", needsConfirmation: false, active: true, sort: 25 },
  { name: "ریزتعاملات و حرکت", nameEn: "Micro-interactions", category: "other", level: "familiar", description: "حرکت‌های کوتاه و هدفمند که تغییر وضعیت را توضیح می‌دهند.", usage: "استودیوی طراحی، ورود بخش‌ها و بازخورد دکمه‌ها.", icon: "MousePointerClick", relatedProject: "interactive-design-studio", needsConfirmation: true, active: true, sort: 26 },
];

/**
 * Placement of the ten chosen skills on the two hands. Every entry maps to a
 * real skill from seedSkills; nothing new is invented here.
 */
export const skillFingerPlacements: Record<
  string,
  { hand: Skill["hand"]; finger: number; art: string; tools: string[]; relatedProjects: string[] }
> = {
  TypeScript: {
    hand: "technical",
    finger: 1,
    art: "code",
    tools: ["TypeScript", "tsconfig", "ESLint"],
    relatedProjects: ["project-brief-builder", "personal-portfolio-studio"],
  },
  React: {
    hand: "technical",
    finger: 2,
    art: "atom",
    tools: ["React 19", "Hooks", "Client Components"],
    relatedProjects: ["interactive-design-studio", "personal-portfolio-studio"],
  },
  "Next.js & API Design": {
    hand: "technical",
    finger: 3,
    art: "route",
    tools: ["Next.js 16", "App Router", "Route Handlers", "REST", "Zod"],
    relatedProjects: ["personal-portfolio-studio", "project-brief-builder", "lara-store"],
  },
  "HTML & CSS": {
    hand: "technical",
    finger: 4,
    art: "layout",
    tools: ["HTML5", "CSS3", "CSS Grid", "RTL"],
    relatedProjects: ["personal-portfolio-studio", "interactive-design-studio", "lara-store"],
  },
  SQLite: {
    hand: "technical",
    finger: 5,
    art: "data",
    tools: ["SQLite", "better-sqlite3", "WAL"],
    relatedProjects: ["personal-portfolio-studio", "project-brief-builder"],
  },
  "Prompt Engineering": {
    hand: "creative",
    finger: 1,
    art: "prompt",
    tools: ["Markdown", "قالب بریف", "پنل مدیریت"],
    relatedProjects: ["project-brief-builder"],
  },
  "UI Design": {
    hand: "creative",
    finger: 2,
    art: "canvas",
    tools: ["سیستم طراحی", "تایپوگرافی", "رنگ"],
    relatedProjects: ["personal-portfolio-studio", "interactive-design-studio"],
  },
  "Tailwind CSS": {
    hand: "creative",
    finger: 3,
    art: "tokens",
    tools: ["Tailwind CSS v4", "@theme", "Container Queries"],
    relatedProjects: ["personal-portfolio-studio", "interactive-design-studio"],
  },
  "Responsive Design": {
    hand: "creative",
    finger: 4,
    art: "devices",
    tools: ["CSS Grid", "Flexbox", "Media Queries"],
    relatedProjects: ["personal-portfolio-studio"],
  },
  "Micro-interactions": {
    hand: "creative",
    finger: 5,
    art: "motion",
    tools: ["CSS Transitions", "Keyframes", "IntersectionObserver"],
    relatedProjects: ["interactive-design-studio", "personal-portfolio-studio"],
  },
};

export const skillHands: { id: Skill["hand"]; label: string; labelEn: string }[] = [
  { id: "technical", label: "دست فنی", labelEn: "Technical Craft" },
  { id: "creative", label: "دست خلاق", labelEn: "Creative & Digital Craft" },
];

export const skillFingers: { id: number; label: string }[] = [
  { id: 1, label: "شست" },
  { id: 2, label: "اشاره" },
  { id: 3, label: "میانی" },
  { id: 4, label: "حلقه" },
  { id: 5, label: "کوچک" },
];

export const skillArtOptions: { id: string; label: string }[] = [
  { id: "auto", label: "خودکار" },
  { id: "code", label: "جریان کد" },
  { id: "interface", label: "پنل‌های رابط" },
  { id: "route", label: "مسیر و صفحه" },
  { id: "network", label: "شبکه سرویس‌ها" },
  { id: "data", label: "لایه‌های داده" },
  { id: "prompt", label: "متن به ساختار" },
  { id: "canvas", label: "قلم و قاب طراحی" },
  { id: "tokens", label: "توکن‌های طراحی" },
  { id: "devices", label: "دستگاه‌های واکنش‌گرا" },
  { id: "motion", label: "موج تعامل" },
  { id: "atom", label: "اتم ری‌اکت" },
  { id: "layout", label: "ستون و چیدمان صفحه" },
];

export const skillCategories: { id: string; label: string; labelEn: string }[] = [
  { id: "frontend", label: "توسعه فرانت‌اند", labelEn: "Frontend Development" },
  { id: "backend", label: "توسعه بک‌اند", labelEn: "Backend Development" },
  { id: "database", label: "دیتابیس و داده", labelEn: "Database & Data" },
  { id: "devops", label: "ابزارهای توسعه", labelEn: "DevOps & Tools" },
  { id: "ai", label: "هوش مصنوعی و اتوماسیون", labelEn: "AI & Automation" },
  { id: "programming", label: "برنامه‌نویسی و نرم‌افزار", labelEn: "Programming & Software" },
  { id: "other", label: "علاقه‌مندی‌های فنی", labelEn: "Other Technical Interests" },
];

export const skillLevels: { id: Skill["level"]; label: string; note: string }[] = [
  { id: "hands-on", label: "تجربه عملی", note: "در پروژه واقعی استفاده و تحویل شده است" },
  { id: "familiar", label: "آشنایی کاربردی", note: "می‌توانم از آن در پروژه استفاده کنم" },
  { id: "learning", label: "در حال یادگیری", note: "در مسیر یادگیری و تمرین هستم" },
  { id: "unconfirmed", label: "نیازمند تأیید", note: "سطح این مورد هنوز توسط من تأیید نشده است" },
];

type SeedExperience = Omit<Experience, "id">;

export const seedExperiences: SeedExperience[] = [
  {
    title: "طراحی و توسعه وب‌سایت شخصی و استودیوی دیجیتال",
    field: "توسعه وب · فول‌استک",
    period: "۱۴۰۵",
    type: "پروژه شخصی",
    description:
      "ساخت یک وب‌سایت کامل با طراحی اختصاصی، معماری فول‌استک و پنل مدیریت. هدف این بود که سایت فقط نمونه‌کار نباشد و خودش مسیر جذب مشتری و دریافت سفارش را انجام دهد.",
    role: "طراحی محصول و بصری، پیاده‌سازی رابط و سرور، تست و مستندسازی",
    problem:
      "پورتفولیوهای آماده اعتبار واقعی نمی‌سازند و درخواست مشتری را ساختارمند دریافت نمی‌کنند.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "SQLite"],
    relatedProject: "personal-portfolio-studio",
    needsConfirmation: false,
    sort: 1,
  },
  {
    title: "ساخت استودیوی تعاملی انتخاب سبک طراحی",
    field: "طراحی رابط کاربری · فرانت‌اند",
    period: "۱۴۰۵",
    type: "پروژه شخصی",
    description:
      "ابزاری که سلیقه بصری مشتری را قابل مشاهده می‌کند: سبک‌ها، پالت‌های رنگ و فونت‌های متنوع با پیش‌نمایش زنده دسکتاپ و موبایل.",
    role: "طراحی تعامل، ساخت پریست‌های بصری و پیاده‌سازی پیش‌نمایش زنده",
    problem:
      "توصیف شفاهی سبک طراحی دقیق نیست و باعث رفت‌وبرگشت طولانی در مرحله طراحی می‌شود.",
    tech: ["React", "TypeScript", "CSS Variables", "Tailwind CSS"],
    relatedProject: "interactive-design-studio",
    needsConfirmation: false,
    sort: 2,
  },
  {
    title: "طراحی سفارش‌ساز و سیستم تولید بریف پروژه",
    field: "محصول دیجیتال · اتوماسیون",
    period: "۱۴۰۵",
    type: "پروژه شخصی",
    description:
      "فرایند دریافت سفارش در ۱۲ مرحله با ذخیره خودکار، آپلود امن فایل و تولید بریف اختصاصی که اطلاعات قطعی، پیشنهادها و موارد نامشخص را جدا نگه می‌دارد.",
    role: "طراحی تجربه کاربری، توسعه API و دیتابیس، طراحی منطق تولید بریف",
    problem:
      "نیازمندی‌های پروژه در پیام‌های پراکنده گم می‌شوند و شروع کار با حدس و سؤال‌های تکراری همراه است.",
    tech: ["Next.js", "React", "SQLite", "Zod", "TypeScript"],
    relatedProject: "project-brief-builder",
    needsConfirmation: false,
    sort: 3,
  },
];

type SeedService = Omit<Service, "id">;

export const seedServices: SeedService[] = [
  {
    slug: "custom-website",
    title: "طراحی و توسعه وب‌سایت اختصاصی",
    icon: "LayoutTemplate",
    summary: "وب‌سایتی که دقیقاً برای کسب‌وکار شما طراحی می‌شود، نه از روی قالب آماده.",
    problem: "برند شما با یک قالب عمومی دیده نمی‌شود و نمی‌توانید آن را مطابق روند کارتان تغییر دهید.",
    audience: "کسب‌وکارهایی که به حضور دیجیتال متمایز و قابل توسعه نیاز دارند.",
    deliverable: "وب‌سایت کامل روی سرور، پنل مدیریت محتوا و راهنمای کوتاه استفاده.",
    steps: ["دریافت نیازمندی", "طراحی ساختار و ظاهر", "توسعه و تست", "تحویل و آموزش کوتاه"],
    active: true,
    sort: 1,
  },
  {
    slug: "landing-page",
    title: "لندینگ پیج",
    icon: "Rocket",
    summary: "صفحه‌ای متمرکز برای معرفی یک خدمت، محصول یا کمپین با مسیر تبدیل روشن.",
    problem: "ترافیک تبلیغاتی به صفحه‌ای می‌رسد که پیام و دکمه تماس آن واضح نیست.",
    audience: "کسب‌وکارهایی که کمپین، محصول یا خدمت مشخصی را معرفی می‌کنند.",
    deliverable: "لندینگ واکنش‌گرا با متن‌های پیشنهادی، فرم تماس و سرعت مناسب.",
    steps: ["تعیین پیام اصلی", "طراحی بخش‌ها", "پیاده‌سازی و تست موبایل", "تحویل"],
    active: true,
    sort: 2,
  },
  {
    slug: "corporate-website",
    title: "وب‌سایت شرکتی",
    icon: "Building2",
    summary: "ساختار اعتمادساز برای معرفی سازمان، خدمات، پروژه‌ها و راه‌های تماس.",
    problem: "سازمان در وب حضور دارد اما اطلاعات منظم و قابل استنادی ندارد.",
    audience: "شرکت‌ها، استودیوها و تیم‌های خدماتی.",
    deliverable: "وب‌سایت چندصفحه‌ای با ساختار محتوایی روشن و فرم تماس.",
    steps: ["بررسی محتوا", "ساختاردهی صفحات", "طراحی و توسعه", "تحویل"],
    active: true,
    sort: 3,
  },
  {
    slug: "personal-portfolio",
    title: "وب‌سایت شخصی و پورتفولیو",
    icon: "UserRound",
    summary: "معرفی حرفه‌ای شما و کارهایتان با Case Study و مسیر تماس مشخص.",
    problem: "کارهای خوب وجود دارند اما در یک جا و با توضیح کافی نمایش داده نمی‌شوند.",
    audience: "طراحان، توسعه‌دهندگان و متخصصانی که به نمونه‌کار قابل ارائه نیاز دارند.",
    deliverable: "پورتفولیوی شخصی با صفحه پروژه، فرم تماس و پنل ویرایش محتوا.",
    steps: ["جمع‌آوری نمونه‌کارها", "روایت هر پروژه", "طراحی و توسعه", "تحویل"],
    active: true,
    sort: 4,
  },
  {
    slug: "web-app-dashboard",
    title: "وب‌اپلیکیشن و داشبورد",
    icon: "LayoutDashboard",
    summary: "ابزار تحت وب برای مدیریت داده، سفارش‌ها، مشتریان یا فرایندهای داخلی.",
    problem: "کارهای تکراری با فایل‌ها و پیام‌های پراکنده انجام می‌شود و دید کلی وجود ندارد.",
    audience: "تیم‌ها و کسب‌وکارهایی که فرایند داخلی مشخصی دارند.",
    deliverable: "وب‌اپلیکیشن با احراز هویت، نقش‌ها و صفحه‌های مدیریتی موردنیاز.",
    steps: ["تحلیل فرایند", "طراحی جریان کاربر", "توسعه مرحله‌ای", "تست و تحویل"],
    active: true,
    sort: 5,
  },
  {
    slug: "backend-api",
    title: "بک‌اند و API",
    icon: "Server",
    summary: "منطق سمت سرور، دیتابیس و APIهای ساختاریافته برای محصول شما.",
    problem: "رابط کاربری بدون پشتوانه داده‌ای درست نمی‌تواند کار واقعی انجام دهد.",
    audience: "پروژه‌هایی که به ذخیره امن داده، فرم و سرویس‌های سمت سرور نیاز دارند.",
    deliverable: "API مستندشده، ساختار دیتابیس، اعتبارسنجی و کنترل دسترسی.",
    steps: ["طراحی داده", "پیاده‌سازی API", "اعتبارسنجی و امنیت", "تحویل مستندات"],
    active: true,
    sort: 6,
  },
  {
    slug: "ai-brief-automation",
    title: "بریف و پرامپت اختصاصی پروژه",
    icon: "FileText",
    summary: "تبدیل نیازمندی‌های کسب‌وکار به یک سند اجرایی دقیق برای شروع توسعه.",
    problem: "شروع پروژه با اطلاعات ناقص انجام می‌شود و حدس‌ها بعداً هزینه می‌سازند.",
    audience: "تیم‌هایی که می‌خواهند پروژه را با دیگران توسعه دهند یا با ابزارهای هوش مصنوعی بسازند.",
    deliverable: "سند بریف کامل شامل هدف، صفحات، امکانات، هویت بصری و معیارهای پذیرش.",
    steps: ["جلسه یا پرسش‌نامه", "جمع‌بندی نیازمندی‌ها", "نوشتن بریف", "تحویل و توضیح"],
    active: false,
    sort: 7,
  },
  {
    slug: "performance-upgrade",
    title: "بهینه‌سازی و ارتقای وب‌سایت",
    icon: "Gauge",
    summary: "بهبود سرعت، ساختار، خوانایی و تجربه موبایل در سایت‌های موجود.",
    problem: "سایت بارگذاری کند، تجربه موبایل ضعیف یا ساختار نامناسبی دارد.",
    audience: "وب‌سایت‌هایی که راه‌اندازی شده‌اند و به بهبود نیاز دارند.",
    deliverable: "گزارش مشکلات و اعمال اصلاحات فنی و بصری اولویت‌دار.",
    steps: ["بررسی وضعیت", "اولویت‌بندی", "اعمال اصلاحات", "گزارش نتیجه"],
    active: true,
    sort: 8,
  },
  {
    slug: "online-store",
    title: "فروشگاه اینترنتی",
    icon: "ShoppingCart",
    summary: "پیش‌نویس خدمت؛ آماده فعال‌سازی پس از تأیید توانایی و جزئیات توسط مالک سایت.",
    problem: "نیاز به کاتالوگ محصول، سبد خرید و پرداخت آنلاین.",
    audience: "فروشندگان آنلاین.",
    deliverable: "هنوز توسط مالک سایت تأیید نشده است.",
    steps: ["نیازمند تأیید"],
    active: false,
    sort: 9,
  },
];

export const projectCategories: { id: string; label: string }[] = [
  { id: "fullstack", label: "فول‌استک" },
  { id: "frontend", label: "فرانت‌اند" },
  { id: "backend", label: "بک‌اند" },
  { id: "ai", label: "هوش مصنوعی و اتوماسیون" },
  { id: "software", label: "نرم‌افزار" },
  { id: "other", label: "سایر پروژه‌ها" },
];

export const orderStatusLabels: Record<string, string> = {
  new: "جدید",
  reviewing: "در حال بررسی",
  approved: "تأییدشده",
  in_progress: "در حال اجرا",
  done: "تکمیل‌شده",
  archived: "بایگانی",
};
