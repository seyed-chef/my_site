import type { CustomPaletteChoice } from "./types";

export interface PalettePreset {
  id: string;
  name: string;
  note: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
}

export type StyleFamily = "business" | "shop" | "personal" | "creative" | "content";

export type StyleLayout = "split" | "centered" | "showcase" | "editorial" | "menu" | "listing";

export interface StylePreset {
  id: string;
  name: string;
  note: string;
  /** Groups the style in the studio filter bar. */
  family: StyleFamily;
  /** Controls how the live preview arranges the hero and content. */
  layout: StyleLayout;
  paletteId: string;
  fontId: string;
  motionId: string;
  radius: number;
  density: "airy" | "regular" | "compact";
  headline: string;
  subline: string;
  cta: string;
}

export interface FontPreset {
  id: string;
  name: string;
  note: string;
  /** CSS font-family stack applied inside the preview */
  stack: string;
  weight: number;
  headingWeight: number;
}

export interface MotionPreset {
  id: string;
  name: string;
  note: string;
  rise: number;
  duration: number;
}

export const paletteFamilies: {
  id: "all" | "dark" | "light";
  label: string;
}[] = [
  { id: "all", label: "همه رنگ‌ها" },
  { id: "dark", label: "تیره" },
  { id: "light", label: "روشن" },
];

export const styleFamilies: { id: "all" | StyleFamily; label: string }[] = [
  { id: "all", label: "همه سبک‌ها" },
  { id: "business", label: "کسب‌وکار" },
  { id: "shop", label: "فروش و خدمات" },
  { id: "personal", label: "شخصی" },
  { id: "creative", label: "خلاق" },
  { id: "content", label: "محتوا و آموزش" },
];

export const palettes: PalettePreset[] = [
  {
    id: "warm-luxury",
    name: "وارم لاکچری",
    note: "شکلاتی تیره، کرم استخوانی و برنز",
    bg: "#17120E",
    surface: "#221B15",
    text: "#F3EBDD",
    muted: "#B3A696",
    border: "rgba(243,235,221,0.14)",
    accent: "#C9A227",
    accentText: "#1A140C",
  },
  {
    id: "midnight-premium",
    name: "نیمه‌شب پریمیوم",
    note: "سرمه‌ای عمیق با آبی الکتریک",
    bg: "#0B1016",
    surface: "#121B25",
    text: "#EEF2F7",
    muted: "#93A1B2",
    border: "rgba(238,242,247,0.12)",
    accent: "#5B95FF",
    accentText: "#07101F",
  },
  {
    id: "modern-blue",
    name: "آبی مدرن",
    note: "سطح روشن تمیز با آبی مطمئن",
    bg: "#F4F7FB",
    surface: "#FFFFFF",
    text: "#0F1B2D",
    muted: "#5A6B82",
    border: "rgba(15,27,45,0.12)",
    accent: "#1F5AE0",
    accentText: "#FFFFFF",
  },
  {
    id: "earthy-natural",
    name: "خاکی طبیعی",
    note: "کاغذ گرم، سبز مریم‌گلی و خاک",
    bg: "#F2EDE2",
    surface: "#FBF8F1",
    text: "#23291F",
    muted: "#6B6A58",
    border: "rgba(35,41,31,0.14)",
    accent: "#3F6B4A",
    accentText: "#F7F4EA",
  },
  {
    id: "minimal-mono",
    name: "مینیمال تک‌رنگ",
    note: "سفید خالص، مشکی و خطوط باریک",
    bg: "#FFFFFF",
    surface: "#F5F5F3",
    text: "#101010",
    muted: "#666666",
    border: "rgba(16,16,16,0.14)",
    accent: "#101010",
    accentText: "#FFFFFF",
  },
  {
    id: "vibrant-creative",
    name: "خلاق پرانرژی",
    note: "زغالی، نارنجی آتشین و کرم",
    bg: "#191A1D",
    surface: "#23252A",
    text: "#FBF3E6",
    muted: "#AFA9A0",
    border: "rgba(251,243,230,0.14)",
    accent: "#FF6B35",
    accentText: "#1A0E06",
  },
  {
    id: "elegant-neutral",
    name: "نترال ظریف",
    note: "خاکستری گرم، زغالی و شامپاینی",
    bg: "#ECEAE4",
    surface: "#F8F7F3",
    text: "#1D1D1B",
    muted: "#6D6B65",
    border: "rgba(29,29,27,0.12)",
    accent: "#3D3A34",
    accentText: "#F8F7F3",
  },
  {
    id: "emerald-night",
    name: "زمرد شب",
    note: "سبز عمیق با زمرد روشن",
    bg: "#06120E",
    surface: "#0C1E17",
    text: "#EDF7F1",
    muted: "#93B3A5",
    border: "rgba(237,247,241,0.12)",
    accent: "#34D399",
    accentText: "#04120B",
  },
  {
    id: "ocean-teal",
    name: "اقیانوس فیروزه‌ای",
    note: "آبی دریایی با فیروزه‌ای درخشان",
    bg: "#07171C",
    surface: "#0D242B",
    text: "#EAF6F8",
    muted: "#8EAAB3",
    border: "rgba(234,246,248,0.12)",
    accent: "#22D3EE",
    accentText: "#04161B",
  },
  {
    id: "royal-purple",
    name: "بنفش سلطنتی",
    note: "بنفش شب با یاسی روشن",
    bg: "#120D1E",
    surface: "#1C1530",
    text: "#F2EEFB",
    muted: "#A79BC2",
    border: "rgba(242,238,251,0.12)",
    accent: "#A78BFA",
    accentText: "#120A24",
  },
  {
    id: "rose-blush",
    name: "رز صورتی",
    note: "صورتی شبانه با رز گرم",
    bg: "#1A0F14",
    surface: "#26161D",
    text: "#FBEEF2",
    muted: "#C2A0AC",
    border: "rgba(251,238,242,0.12)",
    accent: "#FB7185",
    accentText: "#25090F",
  },
  {
    id: "sunset",
    name: "غروب نارنجی",
    note: "قهوه‌ای گرم با نارنجی غروب",
    bg: "#1B0F0A",
    surface: "#2A1810",
    text: "#FFF1E6",
    muted: "#C7A695",
    border: "rgba(255,241,230,0.12)",
    accent: "#FB923C",
    accentText: "#231005",
  },
  {
    id: "gold-black",
    name: "طلایی مشکی",
    note: "مشکی عمیق و طلایی کلاسیک",
    bg: "#0D0C0A",
    surface: "#181613",
    text: "#F5EFE2",
    muted: "#B5AA96",
    border: "rgba(245,239,226,0.12)",
    accent: "#D4AF37",
    accentText: "#171206",
  },
  {
    id: "coffee",
    name: "قهوه گرم",
    note: "قهوه‌ای تیره با کاراملی ملایم",
    bg: "#17110D",
    surface: "#241B15",
    text: "#F5ECE2",
    muted: "#B8A594",
    border: "rgba(245,236,226,0.12)",
    accent: "#D9A066",
    accentText: "#1B1109",
  },
  {
    id: "wine",
    name: "شرابی",
    note: "شرابی تیره با صورتی شرابی",
    bg: "#180A0F",
    surface: "#26121A",
    text: "#FBEEF1",
    muted: "#BE9AA5",
    border: "rgba(251,238,241,0.12)",
    accent: "#F06595",
    accentText: "#200710",
  },
  {
    id: "neon-cyber",
    name: "نئون سایبری",
    note: "سرمه‌ای شب با سبز نئون",
    bg: "#060A14",
    surface: "#0C1424",
    text: "#E9F2FF",
    muted: "#8296B5",
    border: "rgba(233,242,255,0.12)",
    accent: "#38F2A0",
    accentText: "#04140C",
  },
  {
    id: "slate",
    name: "خاکستری مدرن",
    note: "گرافیتی آرام با نقره‌ای سرد",
    bg: "#0F1318",
    surface: "#171D24",
    text: "#EEF2F6",
    muted: "#9AA6B4",
    border: "rgba(238,242,246,0.12)",
    accent: "#9DB2CC",
    accentText: "#0B1015",
  },
  {
    id: "terracotta",
    name: "تراکوتا",
    note: "خاک رس گرم و کرم",
    bg: "#1B110D",
    surface: "#2A1A13",
    text: "#FAEEE7",
    muted: "#C4A392",
    border: "rgba(250,238,231,0.12)",
    accent: "#E2725B",
    accentText: "#210C07",
  },
  {
    id: "forest-light",
    name: "جنگلی روشن",
    note: "سطح روشن با سبز جنگلی",
    bg: "#F3F5EE",
    surface: "#FFFFFF",
    text: "#14231A",
    muted: "#5A6E60",
    border: "rgba(20,35,26,0.12)",
    accent: "#2F6B4F",
    accentText: "#FFFFFF",
  },
  {
    id: "cream-rose",
    name: "کرم و رز",
    note: "کرم ملایم با رز تیره",
    bg: "#FAF3EF",
    surface: "#FFFFFF",
    text: "#261A1C",
    muted: "#7A676B",
    border: "rgba(38,26,28,0.12)",
    accent: "#B8435E",
    accentText: "#FFFFFF",
  },
  {
    id: "sky-light",
    name: "آبی آسمانی",
    note: "روشن و تمیز با آبی آسمان",
    bg: "#F1F7FC",
    surface: "#FFFFFF",
    text: "#10202E",
    muted: "#5B7085",
    border: "rgba(16,32,46,0.12)",
    accent: "#0369A1",
    accentText: "#FFFFFF",
  },
  {
    id: "lavender-light",
    name: "یاسی روشن",
    note: "سفید یاسی با بنفش آرام",
    bg: "#F6F3FB",
    surface: "#FFFFFF",
    text: "#1D1730",
    muted: "#6E6485",
    border: "rgba(29,23,48,0.12)",
    accent: "#6D4FD8",
    accentText: "#FFFFFF",
  },
  {
    id: "sand",
    name: "شنی گرم",
    note: "شنی روشن با کهربایی",
    bg: "#F5EFE2",
    surface: "#FFFDF8",
    text: "#2A2418",
    muted: "#776C58",
    border: "rgba(42,36,24,0.12)",
    accent: "#9A6A1F",
    accentText: "#FFFFFF",
  },
  {
    id: "ice",
    name: "یخی",
    note: "روشن و بالینی با آبی آرام",
    bg: "#EEF4F8",
    surface: "#FFFFFF",
    text: "#0D1B24",
    muted: "#5D7382",
    border: "rgba(13,27,36,0.12)",
    accent: "#1E6FA8",
    accentText: "#FFFFFF",
  },
  {
    id: "olive-light",
    name: "زیتونی روشن",
    note: "کرم زیتونی با سبز زیتونی",
    bg: "#F3F4E8",
    surface: "#FFFFFF",
    text: "#24271A",
    muted: "#6B7055",
    border: "rgba(36,39,26,0.12)",
    accent: "#5F6F2E",
    accentText: "#FFFFFF",
  },
];

export const styles: StylePreset[] = [
  {
    id: "luxury",
    name: "لوکس / پریمیوم",
    note: "فضای خالی سخاوتمند، جزئیات ظریف، حس برند گران‌قیمت",
    family: "business",
    layout: "editorial",
    paletteId: "warm-luxury",
    fontId: "naskh",
    motionId: "subtle",
    radius: 2,
    density: "airy",
    headline: "ظریف، ماندگار و ساخته‌شده برای برندهای جدی",
    subline: "تجربه‌ای آرام با تایپوگرافی ادیتوریال و جزئیات دقیق.",
    cta: "مشاهده مجموعه",
  },
  {
    id: "futuristic",
    name: "مدرن / آینده‌نگر",
    note: "تیره، فنی و دقیق؛ مناسب محصولات دیجیتال و فناوری",
    family: "business",
    layout: "split",
    paletteId: "midnight-premium",
    fontId: "vazir",
    motionId: "balanced",
    radius: 10,
    density: "regular",
    headline: "محصول دیجیتال شما، دقیق و آماده رشد",
    subline: "رابط کاربری روشن، معماری تمیز و جزئیات فنی حساب‌شده.",
    cta: "شروع همکاری",
  },
  {
    id: "editorial",
    name: "ادیتوریال / هنری",
    note: "روایت‌محور، تیترهای درشت و ریتم مجله‌ای",
    family: "creative",
    layout: "editorial",
    paletteId: "earthy-natural",
    fontId: "naskh",
    motionId: "subtle",
    radius: 0,
    density: "airy",
    headline: "هر برند یک داستان دارد؛ آن را درست روایت می‌کنیم",
    subline: "چیدمان نامتقارن، فضای سفید و تمرکز کامل روی محتوا.",
    cta: "خواندن داستان",
  },
  {
    id: "corporate",
    name: "شرکتی سطح بالا",
    note: "اعتمادساز، منظم و خوانا برای سازمان‌ها",
    family: "business",
    layout: "split",
    paletteId: "modern-blue",
    fontId: "vazir",
    motionId: "subtle",
    radius: 8,
    density: "regular",
    headline: "راهکاری شفاف برای سازمان‌هایی که جدی کار می‌کنند",
    subline: "ساختار منطقی، اطلاعات قابل دسترس و مسیر تماس روشن.",
    cta: "درخواست مشاوره",
  },
  {
    id: "minimal",
    name: "مینیمال / تمیز",
    note: "ساده، بی‌حاشیه و متمرکز روی محتوا",
    family: "business",
    layout: "centered",
    paletteId: "minimal-mono",
    fontId: "vazir",
    motionId: "subtle",
    radius: 6,
    density: "airy",
    headline: "کمتر، اما دقیق‌تر",
    subline: "هر عنصر فقط وقتی می‌ماند که کاری انجام دهد.",
    cta: "ببینید چه می‌سازیم",
  },
  {
    id: "bold",
    name: "جسور / خلاق",
    note: "تضاد رنگی بالا، تایپوگرافی نمایشی و انرژی زیاد",
    family: "creative",
    layout: "centered",
    paletteId: "vibrant-creative",
    fontId: "lalezar",
    motionId: "immersive",
    radius: 14,
    density: "compact",
    headline: "ایده‌های بزرگ، اجرای بی‌تعارف",
    subline: "رنگی، صریح و به‌یادماندنی برای برندهایی که می‌خواهند دیده شوند.",
    cta: "ایده‌ات را بگو",
  },
  {
    id: "commerce",
    name: "فروشگاهی / محصول‌محور",
    note: "تمرکز روی محصول، اعتماد و خرید بدون اصطکاک",
    family: "shop",
    layout: "listing",
    paletteId: "elegant-neutral",
    fontId: "vazir",
    motionId: "balanced",
    radius: 12,
    density: "regular",
    headline: "محصولی که خوب دیده می‌شود، بهتر فروش می‌رود",
    subline: "کارت محصول روشن، دسته‌بندی ساده و مسیر خرید کوتاه.",
    cta: "دیدن محصولات",
  },
  {
    id: "portfolio",
    name: "پورتفولیو / نمایش کار",
    note: "قاب‌های درشت تصویر و تمرکز روی نمونه‌کارها",
    family: "personal",
    layout: "showcase",
    paletteId: "slate",
    fontId: "kufi",
    motionId: "balanced",
    radius: 4,
    density: "airy",
    headline: "کارهایی که خودشان حرف می‌زنند",
    subline: "نمونه‌کارها در قاب‌های بزرگ با توضیح کوتاه و مسیر تماس روشن.",
    cta: "دیدن نمونه‌کارها",
  },
  {
    id: "cafe",
    name: "کافه و رستوران",
    note: "گرم، اشتهابرانگیز و منو‌محور",
    family: "shop",
    layout: "menu",
    paletteId: "coffee",
    fontId: "messiri",
    motionId: "subtle",
    radius: 8,
    density: "regular",
    headline: "قهوه‌ای که با حوصله دم می‌شود",
    subline: "منوی فصلی، فضای گرم و میزهایی برای ماندن.",
    cta: "دیدن منو",
  },
  {
    id: "clinic",
    name: "پزشکی و سلامت",
    note: "آرام، تمیز و اعتمادساز برای مطب و کلینیک",
    family: "business",
    layout: "split",
    paletteId: "ice",
    fontId: "cairo",
    motionId: "subtle",
    radius: 12,
    density: "regular",
    headline: "درمانی آرام و مطمئن، نزدیک به شما",
    subline: "نوبت‌دهی آسان، تیم متخصص و توضیح شفاف مسیر درمان.",
    cta: "رزرو نوبت",
  },
  {
    id: "realestate",
    name: "املاک و ساختمان",
    note: "فهرست‌محور با تمرکز روی موقعیت و متراژ",
    family: "business",
    layout: "listing",
    paletteId: "sand",
    fontId: "plex",
    motionId: "balanced",
    radius: 8,
    density: "regular",
    headline: "خانه‌ای که دنبالش هستید، اینجاست",
    subline: "فهرست شفاف املاک با تصویر، موقعیت و جزئیات کامل.",
    cta: "مشاهده املاک",
  },
  {
    id: "education",
    name: "آموزش و آکادمی",
    note: "مسیر یادگیری روشن و دوره‌های قابل مقایسه",
    family: "content",
    layout: "listing",
    paletteId: "lavender-light",
    fontId: "reem",
    motionId: "balanced",
    radius: 14,
    density: "regular",
    headline: "یادگیری قدم‌به‌قدم، با مسیر روشن",
    subline: "دوره‌های دسته‌بندی‌شده، مدرس مشخص و شروع آسان.",
    cta: "دیدن دوره‌ها",
  },
  {
    id: "personal-brand",
    name: "برند شخصی / مربی",
    note: "روایت اول‌شخص و تصویر حرفه‌ای از شما",
    family: "personal",
    layout: "editorial",
    paletteId: "cream-rose",
    fontId: "tajawal",
    motionId: "subtle",
    radius: 6,
    density: "airy",
    headline: "ایده‌های شما، با صدای خودتان",
    subline: "معرفی کوتاه، خدمات روشن و راهی ساده برای شروع گفت‌وگو.",
    cta: "درباره من",
  },
  {
    id: "event",
    name: "رویداد و کنفرانس",
    note: "پرانرژی با شمارش معکوس و ثبت‌نام برجسته",
    family: "creative",
    layout: "centered",
    paletteId: "royal-purple",
    fontId: "changa",
    motionId: "immersive",
    radius: 16,
    density: "compact",
    headline: "رویدادی که در ذهن می‌ماند",
    subline: "برنامه، سخنرانان و ثبت‌نام در یک صفحه پرانرژی.",
    cta: "ثبت‌نام",
  },
  {
    id: "blog",
    name: "مجله و وبلاگ",
    note: "خواندنی و آرام با تیترهای کتابی",
    family: "content",
    layout: "editorial",
    paletteId: "elegant-neutral",
    fontId: "amiri",
    motionId: "subtle",
    radius: 2,
    density: "airy",
    headline: "خواندنی‌های تازه، هر هفته",
    subline: "مقاله‌های دسته‌بندی‌شده با تایپوگرافی راحت برای خواندن.",
    cta: "خواندن مقاله‌ها",
  },
  {
    id: "startup",
    name: "استارتاپ فناوری",
    note: "مدرن، سریع و محصول‌محور",
    family: "business",
    layout: "split",
    paletteId: "emerald-night",
    fontId: "sans",
    motionId: "balanced",
    radius: 12,
    density: "regular",
    headline: "محصولی که سریع رشد می‌کند، از اینجا",
    subline: "معرفی ارزش، امکانات کلیدی و دعوت به دموی محصول.",
    cta: "درخواست دمو",
  },
  {
    id: "nonprofit",
    name: "سازمان مردم‌نهاد",
    note: "امیدبخش، انسانی و کنش‌محور",
    family: "content",
    layout: "centered",
    paletteId: "forest-light",
    fontId: "almarai",
    motionId: "subtle",
    radius: 10,
    density: "airy",
    headline: "تغییری که با هم می‌سازیم",
    subline: "هدف روشن، گزارش شفاف و راه‌های ساده برای همراهی.",
    cta: "همراه شوید",
  },
  {
    id: "beauty",
    name: "زیبایی و سالن",
    note: "لطیف، لوکس و رزرو‌محور",
    family: "shop",
    layout: "showcase",
    paletteId: "rose-blush",
    fontId: "tajawal",
    motionId: "subtle",
    radius: 18,
    density: "airy",
    headline: "زیبایی، ساده و دقیق",
    subline: "خدمات، نمونه‌کارها و رزرو وقت در چند ثانیه.",
    cta: "رزرو وقت",
  },
  {
    id: "fitness",
    name: "باشگاه و تناسب اندام",
    note: "پرانرژی با برنامه و مربی",
    family: "shop",
    layout: "listing",
    paletteId: "sunset",
    fontId: "changa",
    motionId: "immersive",
    radius: 14,
    density: "compact",
    headline: "بدنی که آماده‌تر می‌شود",
    subline: "برنامه‌های تمرینی، مربیان و ثبت‌نام آنلاین.",
    cta: "شروع تمرین",
  },
  {
    id: "agency",
    name: "آژانس خلاق",
    note: "جسور، نمایشی و پروژه‌محور",
    family: "creative",
    layout: "showcase",
    paletteId: "gold-black",
    fontId: "kufi",
    motionId: "dramatic",
    radius: 10,
    density: "regular",
    headline: "برندها را به تجربه تبدیل می‌کنیم",
    subline: "پروژه‌های منتخب، تیم و روش کار در یک روایت منسجم.",
    cta: "دیدن کارها",
  },
];

export const fonts: FontPreset[] = [
  {
    id: "vazir",
    name: "وزیرمتن",
    note: "مدرن، خوانا و مناسب رابط کاربری",
    stack: "var(--font-vazir), Tahoma, sans-serif",
    weight: 400,
    headingWeight: 600,
  },
  {
    id: "kufi",
    name: "کوفی",
    note: "هندسی و محکم، مناسب تیتر و برند",
    stack: "var(--font-kufi), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "sans",
    name: "عربی مدرن",
    note: "تمیز و خنثی با خوانایی بالا",
    stack: "var(--font-sans-ar), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "plex",
    name: "پلکس",
    note: "دقیق و حرفه‌ای با حس محصول دیجیتال",
    stack: "var(--font-plex), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 600,
  },
  {
    id: "cairo",
    name: "قاهره",
    note: "گرد و دوستانه، مناسب کسب‌وکارهای امروزی",
    stack: "var(--font-cairo), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "tajawal",
    name: "تجوال",
    note: "ظریف و سبک، مناسب برندهای شخصی",
    stack: "var(--font-tajawal), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "almarai",
    name: "المرعی",
    note: "ساده و اقتصادی با تیترهای تمیز",
    stack: "var(--font-almarai), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "changa",
    name: "چنگا",
    note: "پرانرژی و پهن، مناسب تیترهای جسور",
    stack: "var(--font-changa), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "messiri",
    name: "مسیـری",
    note: "نرم و گرم با حس دست‌ساز",
    stack: "var(--font-messiri), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 600,
  },
  {
    id: "reem",
    name: "ریم کوفی",
    note: "هندسی و نو، مناسب آکادمی و رویداد",
    stack: "var(--font-reem), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 600,
  },
  {
    id: "naskh",
    name: "نسخ تحریری",
    note: "ادیتوریال و کلاسیک با حس چاپی",
    stack: "var(--font-naskh), 'Times New Roman', serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "amiri",
    name: "امیری",
    note: "کتابی و ادبی، مناسب مجله و روایت",
    stack: "var(--font-amiri), 'Times New Roman', serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "markazi",
    name: "مرکزی",
    note: "سریف خوانا با تیترهای ظریف",
    stack: "var(--font-markazi), var(--font-vazir), serif",
    weight: 400,
    headingWeight: 700,
  },
  {
    id: "ruqaa",
    name: "عارف رقعه",
    note: "خوشنویسی نمایشی، مناسب عناوین کوتاه",
    stack: "var(--font-ruqaa), var(--font-vazir), serif",
    weight: 400,
    headingWeight: 400,
  },
  {
    id: "lalezar",
    name: "لاله‌زار",
    note: "نمایشی و جسور برای تیترهای بزرگ",
    stack: "var(--font-lalezar), var(--font-vazir), sans-serif",
    weight: 400,
    headingWeight: 400,
  },
  {
    id: "mono",
    name: "تک‌نویسه",
    note: "فنی و کدمحور با جزئیات مونو",
    stack: "var(--font-mono), var(--font-vazir), monospace",
    weight: 400,
    headingWeight: 600,
  },
];

export const motions: MotionPreset[] = [
  {
    id: "static",
    name: "بدون حرکت",
    note: "ثابت و آرام؛ فقط تغییر رنگ و سطح",
    rise: 0,
    duration: 1,
  },
  {
    id: "subtle",
    name: "ظریف",
    note: "فقط تغییر رنگ و سطح؛ بدون حرکت اضافه",
    rise: 0,
    duration: 120,
  },
  {
    id: "snappy",
    name: "چابک",
    note: "ورود سریع و کوتاه",
    rise: 6,
    duration: 160,
  },
  {
    id: "balanced",
    name: "متعادل",
    note: "ورود آرام بخش‌ها با فاصله کم",
    rise: 12,
    duration: 280,
  },
  {
    id: "immersive",
    name: "سینمایی",
    note: "ورود مرحله‌ای عناصر با حرکت بیشتر",
    rise: 28,
    duration: 460,
  },
  {
    id: "dramatic",
    name: "نمایشی",
    note: "حرکت کشیده با فاصله واضح بین بخش‌ها",
    rise: 40,
    duration: 620,
  },
];

export const motionEase = "cubic-bezier(0.22, 0.61, 0.36, 1)";

export const CUSTOM_PALETTE_ID = "custom";

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function toHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Mixes two hex colours: weight is how much of `a` is kept. */
export function mixHex(a: string, b: string, weight: number): string {
  const [ar, ag, ab] = parseHex(a);
  const [br, bg, bb] = parseHex(b);
  return toHex(
    ar * weight + br * (1 - weight),
    ag * weight + bg * (1 - weight),
    ab * weight + bb * (1 - weight),
  );
}

export function readableOn(hex: string): string {
  const [r, g, b] = parseHex(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.42 ? "#0b1015" : "#ffffff";
}

/** Turns four customer-picked colours into a full palette. */
export function buildCustomPalette(choice: CustomPaletteChoice): PalettePreset {
  const { bg, surface, text, accent } = choice;
  const [tr, tg, tb] = parseHex(text);
  return {
    id: CUSTOM_PALETTE_ID,
    name: "رنگ دلخواه",
    note: "پالت ساخته‌شده از رنگ‌های انتخابی شما",
    bg,
    surface,
    text,
    muted: mixHex(text, bg, 0.58),
    border: `rgba(${tr},${tg},${tb},0.14)`,
    accent,
    accentText: readableOn(accent),
  };
}

export function getPalette(id: string): PalettePreset {
  return palettes.find((p) => p.id === id) ?? palettes[1];
}

/** Resolves a palette id, including the customer's own colour set. */
export function resolvePalette(
  id: string,
  custom?: CustomPaletteChoice | null,
): PalettePreset {
  if (id === CUSTOM_PALETTE_ID && custom) return buildCustomPalette(custom);
  return getPalette(id);
}

export function getStyle(id: string): StylePreset {
  return styles.find((s) => s.id === id) ?? styles[1];
}

export function getFont(id: string): FontPreset {
  return fonts.find((f) => f.id === id) ?? fonts[0];
}

export function getMotion(id: string): MotionPreset {
  return motions.find((m) => m.id === id) ?? motions[3];
}
