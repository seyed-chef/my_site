export const projectTypes: { id: string; label: string; note: string; pages: string[] }[] = [
  { id: "corporate", label: "وب‌سایت شرکتی", note: "معرفی سازمان و خدمات", pages: ["صفحه اصلی", "درباره ما", "خدمات", "پروژه‌ها", "تماس"] },
  { id: "store", label: "فروشگاه آنلاین", note: "کاتالوگ محصول و خرید", pages: ["صفحه اصلی", "فروشگاه", "صفحه محصول", "سبد خرید", "تسویه حساب", "تماس"] },
  { id: "personal", label: "وب‌سایت شخصی", note: "برند شخصی و معرفی", pages: ["صفحه اصلی", "درباره من", "خدمات", "تماس"] },
  { id: "portfolio", label: "پورتفولیو", note: "نمایش نمونه‌کارها", pages: ["صفحه اصلی", "پروژه‌ها", "جزئیات پروژه", "درباره من", "تماس"] },
  { id: "dashboard", label: "داشبورد", note: "مدیریت داده و فرایند", pages: ["ورود", "داشبورد", "گزارش‌ها", "تنظیمات"] },
  { id: "webapp", label: "وب‌اپلیکیشن", note: "ابزار یا سرویس تحت وب", pages: ["صفحه اصلی", "ثبت‌نام و ورود", "پنل کاربری", "تماس"] },
  { id: "custom-system", label: "سامانه اختصاصی", note: "راهکار متناسب با فرایند شما", pages: [] },
  { id: "other", label: "سایر", note: "موارد دیگر را توضیح دهید", pages: [] },
];

export const projectGoals: { id: string; label: string; note: string }[] = [
  { id: "brand", label: "معرفی برند", note: "حضور حرفه‌ای و اعتمادساز" },
  { id: "leads", label: "جذب مشتری", note: "دریافت تماس و درخواست" },
  { id: "sales", label: "فروش", note: "نمایش محصول و فروش آنلاین" },
  { id: "services", label: "ارائه خدمات", note: "توضیح دقیق خدمات و تعرفه" },
  { id: "process", label: "مدیریت فرایندها", note: "ساده‌سازی کارهای داخلی" },
  { id: "platform", label: "ایجاد پلتفرم", note: "محصول دیجیتال برای کاربران" },
  { id: "other", label: "سایر", note: "هدف خود را بنویسید" },
];

export const commonPages = [
  "صفحه اصلی",
  "درباره ما",
  "خدمات",
  "پروژه‌ها",
  "وبلاگ",
  "سؤالات متداول",
  "تماس",
];

export const featureOptions: { id: string; label: string; note: string }[] = [
  { id: "search", label: "جست‌وجو", note: "جست‌وجو در محتوا یا محصولات" },
  { id: "contact-form", label: "فرم تماس", note: "دریافت پیام از بازدیدکننده" },
  { id: "user-panel", label: "پنل کاربری", note: "حساب کاربری برای مشتریان" },
  { id: "auth", label: "ثبت‌نام و ورود", note: "احراز هویت کاربران" },
  { id: "payment", label: "پرداخت آنلاین", note: "اتصال به درگاه پرداخت" },
  { id: "store", label: "فروشگاه", note: "محصولات، سبد خرید و سفارش" },
  { id: "dashboard", label: "داشبورد مدیریت", note: "مدیریت محتوا و داده‌ها" },
  { id: "multilang", label: "چندزبانه", note: "فارسی و انگلیسی یا بیشتر" },
  { id: "api", label: "API اختصاصی", note: "اتصال سرویس‌ها و اپلیکیشن‌ها" },
  { id: "integration", label: "اتصال سرویس خارجی", note: "پیامک، ایمیل، نقشه، CRM و…" },
];

export const preferredMethods = ["ایمیل", "تلفن", "واتساپ", "تلگرام"];

export const infrastructureOptions: { id: "have" | "need" | "unknown"; label: string; note: string }[] = [
  { id: "have", label: "دارم", note: "آماده است و فقط باید وصل شود" },
  { id: "need", label: "نیاز دارم", note: "خرید آن هزینه جدا دارد" },
  { id: "unknown", label: "نمی‌دانم", note: "در تماس اول با هم بررسی می‌کنیم" },
];

export const artisticDetailOptions: { id: string; label: string }[] = [
  { id: "texture", label: "بافت دستی و کاغذی" },
  { id: "illustration", label: "تصویرسازی اختصاصی" },
  { id: "big-type", label: "تیپوگرافی درشت" },
  { id: "photo", label: "عکاسی محصول" },
  { id: "line-art", label: "خط و نقش هندسی" },
  { id: "motion", label: "حرکت و انیمیشن" },
];
