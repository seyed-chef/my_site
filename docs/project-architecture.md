# معماری پروژه — وب‌سایت شخصی و استودیوی دیجیتال سید حسین شفائی

این سند ساختار فنی، مسیرها، مدل داده، امنیت و روش اجرای پروژه را توضیح می‌دهد.
آخرین به‌روزرسانی: ۱۴۰۵ (دسامبر ۲۰۲۶) — نسخه ۱.۰.۰

## ۱. خلاصه

پروژه یک وب‌سایت **فول‌استک** است که هم‌زمان نقش پورتفولیوی شخصی، ویترین خدمات، ابزار انتخاب سبک طراحی، سفارش‌ساز چندمرحله‌ای و پنل مدیریت سفارش‌ها را دارد.
زبان اصلی فارسی و جهت پیش‌فرض `rtl` است. همه داده‌های محتوایی و سفارش‌ها در یک دیتابیس SQLite محلی ذخیره می‌شوند و سرور Next.js هم صفحه‌ها و هم APIها را در یک پروژه ارائه می‌دهد.

## ۲. پشته فناوری

| لایه | فناوری | نسخه | توضیح |
| --- | --- | --- | --- |
| فریم‌ورک | Next.js (App Router) | 16.5.3 | رندر سمت سرور، مسیرهای API و متادیتا |
| رابط | React | 19.3.1 | کامپوننت‌های تعاملی |
| زبان | TypeScript | 5.9 | تایپ‌های سخت‌گیرانه |
| استایل | Tailwind CSS v4 (`@tailwindcss/postcss`) | 4.1 | توکن‌ها با `@theme inline` در `app/globals.css` |
| دیتابیس | better-sqlite3 | 12.x | فایل `data/site.db` (WAL) |
| اعتبارسنجی | Zod | 4.x | اسکیمای مشترک سمت کلاینت و سرور در `lib/validation.ts` |
| آیکون | lucide-react | 0.545 | آیکون‌های خطی |
| فونت | next/font/google | — | Vazirmatn، Noto Naskh Arabic، Lalezar، Instrument Serif، JetBrains Mono |
| کیفیت کد | ESLint 9 + eslint-config-next | 16.x | `npm run lint` |

## ۳. اجرا و تنظیمات

```bash
npm install                 # نصب وابستگی‌ها (better-sqlite3 به build بومی نیاز دارد)
npm run dev                 # http://127.0.0.1:3010
npm run build               # بیلد تولیدی (webpack)
npm run start               # اجرای بیلد روی 3010
npm run typecheck           # tsc --noEmit
npm run lint                # eslint .
```

نکته‌های مهم محیط:

- اسکریپت‌ها عمداً از `--webpack` استفاده می‌کنند. روی این دستگاه ویندوزی Turbopack هنگام ساخت junction point خطای دسترسی می‌دهد.
- پورت **3010** روی `127.0.0.1` انتخاب شده چون پورت 3000 توسط سرویس دیگری اشغال بود.
- اگر نصب better-sqlite3 با پیام blocked build scripts متوقف شد: `npm install-scripts approve better-sqlite3` و سپس `npm rebuild better-sqlite3`.

### متغیرهای محیطی

فایل `.env.local` (در git نیست؛ نمونه در `.env.example`):

| متغیر | نقش |
| --- | --- |
| `ADMIN_USERNAME` | نام کاربری ورود مدیر |
| `ADMIN_PASSWORD` | رمز ورود مدیر؛ اگر خالی باشد ورود غیرفعال است |
| `SESSION_SECRET` | کلید امضای HMAC کوکی نشست (رشته تصادفی بلند) |
| `NEXT_PUBLIC_SITE_URL` | آدرس عمومی سایت برای canonical، sitemap، Open Graph و تصمیم Secure بودن کوکی |

هیچ‌کدام از این مقادیر در کد کلاینت استفاده نمی‌شوند. فقط `NEXT_PUBLIC_SITE_URL` عمومی است.

### مسیرهای داده

- `data/site.db` — دیتابیس SQLite (در git نیست).
- `data/uploads/` — فایل‌های پیوست سفارش‌ها (خارج از `public/`، در git نیست).
- `lib/seed.ts` و `lib/db.ts` در اولین اجرا ساختار جدول‌ها و محتوای اولیه را می‌سازند.

## ۴. ساختار پوشه‌ها

```text
app/
  layout.tsx               ریشه: فونت‌ها، <html lang="fa" dir="rtl">، metadataBase
  globals.css              توکن‌های طراحی، لایه base، کلاس‌های کامپوننت (btn, choice, tag, reveal, ticks …)
  not-found.tsx            صفحه ۴۰۴
  sitemap.ts, robots.ts    SEO
  (site)/                  صفحات عمومی با هدر و فوتر
    page.tsx               صفحه اصلی
    about, skills, projects, projects/[slug], services, process, studio, start, contact
  admin/
    login/page.tsx         ورود مدیر (خارج از گارد پنل)
    (panel)/               پنل محافظت‌شده: layout با AdminShell + pages
      page.tsx (داشبورد), orders, orders/[id], projects, projects/new, projects/[id],
      skills, services, experiences, content, messages
  api/                     مسیرهای API (بخش ۶)
components/
  site/                    Header, Footer, HeroScene, StudioPreview, DesignStudio, SkillsHands, FingertipArt,
                           OrderBuilder, ContactForm, ProjectCard, ProjectVisual,
                           PageHero, SectionHead, ServiceIcon, Reveal
  admin/                   AdminShell, LoginForm, OrderDetail, ProjectsAdmin, ProjectForm,
                           SkillsAdmin, ServicesAdmin, ExperiencesAdmin, ContentAdmin, MessagesAdmin
lib/
  types.ts                 تایپ‌های مشترک
  seed.ts                  محتوای اولیه (settings, projects, skills, experiences, services)
  db.ts                    اتصال SQLite، ساخت جدول‌ها، seed، توابع CRUD، مسیر آپلود
  auth.ts                  بررسی اعتبارنامه، ساخت/تأیید کوکی HMAC، throttle ورود
  api.ts                   پاسخ‌های JSON و requireAdminApi
  rate-limit.ts            محدودیت نرخ در حافظه، بررسی same-origin
  validation.ts            اسکیماهای Zod
  prompt.ts                تولید بریف/پرامپت پروژه از داده سفارش
  design-presets.ts        ۲۰ سبک، ۲۵ پالت، ۱۶ فونت، ۶ حالت حرکت استودیو + ساخت پالت دلخواه
  order-options.ts         گزینه‌های مراحل سفارش‌ساز (زیرساخت و جزئیات هنری هم اینجاست)
  order-data.ts            پرکردن فیلدهای جدید برای سفارش‌های قدیمی
  utils.ts                 اعداد فارسی، تاریخ شمسی، حجم فایل، URL
docs/                      همین مستندات
```

## ۵. صفحات

### عمومی (`app/(site)`)

| مسیر | صفحه |
| --- | --- |
| `/` | صفحه اصلی: Hero تعاملی، نمونه‌کارهای منتخب (۰۱)، خدمات (۰۲)، اثر امضای دو دست «از هر انگشت، یک هنر»، مسیر همکاری (۰۳، چهار گام اول)، استودیو (۰۴)، CTA (۰۵) |
| `/about` | داستان، اصول کاری و تایم‌لاین تجربه‌ها |
| `/skills` | اثر دو دست («دست فنی» و «دست خلاق»)؛ روی هر انگشت بروید یا بزنید تا هنر نوک انگشت، جزئیات، ابزارها، سطح تجربه و پروژه‌های مرتبط را ببینید |
| `/projects` | فهرست پروژه‌ها با کارت‌های پیش‌نمایش‌دار (بدون فیلتر) |
| `/projects/[slug]` | Case Study کامل پروژه؛ پروژه‌های `draft` در این مسیر ۴۰۴ می‌دهند |
| `/services` | خدمات فعال؛ هر خدمت دکمه «ثبت درخواست» با `?service=slug` به `/start` دارد |
| `/process` | ۸ مرحله همکاری |
| `/studio` | استودیوی تعاملی انتخاب سبک (۲۰ سبک گروه‌بندی‌شده)، پالت (۲۵ رنگ + رنگ دلخواه)، ۱۶ فونت، ۶ حرکت، گردی گوشه، تراکم چیدمان و متن پیش‌نمایش + پیش‌نمایش زنده دسکتاپ/موبایل |
| `/start` | سفارش‌ساز ۱۲ مرحله‌ای |
| `/contact` | فرم تماس + اطلاعات تماس (فقط اگر در تنظیمات پر شده باشد) |

### مدیریت (`app/admin`)

| مسیر | صفحه |
| --- | --- |
| `/admin/login` | ورود مدیر |
| `/admin` | داشبورد: آمار سفارش‌ها، پروژه‌ها و پیام‌ها، دسترسی سریع به بخش‌ها، آخرین سفارش‌ها و پیام‌ها |
| `/admin/orders` | فهرست سفارش‌ها |
| `/admin/orders/[id]` | جزئیات سفارش: تغییر وضعیت، یادداشت خصوصی، فایل‌های پیوست، تولید/ویرایش/دانلود بریف، حذف سفارش |
| `/admin/projects`، `/new`، `/[id]` | مدیریت پروژه‌ها (نمایش/پیش‌نویس، انتشار/مخفی‌کردن سریع، حذف منطقی) |
| `/admin/skills` | مدیریت مهارت‌ها، سطح تجربه، دست و جایگاه انگشت، افکت هنری نوک انگشت، ابزارها و پروژه‌های مرتبط |
| `/admin/services` | مدیریت خدمات (افزودن، ویرایش، فعال/غیرفعال، حذف دائمی) |
| `/admin/experiences` | مدیریت تجربه‌های صفحه «درباره من» (افزودن، ویرایش، حذف) |
| `/admin/content` | تنظیمات برند، تماس، شبکه‌های اجتماعی، متن‌ها، عنوان بخش‌های صفحه اصلی، بودجه‌ها، مراحل، SEO — با زبانه‌های جدا |
| `/admin/messages` | پیام‌های فرم تماس |

`app/admin/(panel)/layout.tsx` در سمت سرور نشست را بررسی می‌کند و در غیر این صورت به `/admin/login` هدایت می‌کند.

## ۶. APIها

همه پاسخ‌ها JSON با شکل `{ ok: true, ... }` یا `{ ok: false, error }` هستند. مسیرهای مدیریتی با `requireAdminApi()` محافظت می‌شوند.

| متد و مسیر | دسترسی | کار |
| --- | --- | --- |
| `POST /api/orders` | عمومی (same-origin + rate limit 8/ساعت/IP) | ثبت سفارش با اعتبارسنجی Zod و اتصال فایل‌های آپلودشده |
| `GET /api/orders` | مدیر | فهرست سفارش‌ها |
| `GET/PATCH/DELETE /api/orders/[id]` | مدیر | مشاهده، تغییر وضعیت/یادداشت، حذف (CASCADE برای بریف‌ها) |
| `GET/POST/PATCH /api/orders/[id]/prompt` | مدیر | فهرست نسخه‌های بریف، تولید نسخه جدید، ویرایش متن نسخه |
| `POST /api/uploads` | عمومی (same-origin + rate limit 20/ساعت/IP) | آپلود فایل سفارش |
| `GET /api/admin/files/[id]` | مدیر | دانلود امن فایل پیوست |
| `POST /api/messages` | عمومی | ثبت پیام فرم تماس |
| `GET /api/messages` | مدیر | فهرست پیام‌ها |
| `PATCH/DELETE /api/messages/[id]` | مدیر | خوانده‌شدن، حذف |
| `POST /api/admin/login`، `/logout` | عمومی/مدیر | ورود با throttle، خروج و پاک کردن کوکی |
| `GET/PUT /api/admin/settings` | مدیر | خواندن/ذخیره تنظیمات سایت |
| `GET/POST /api/admin/projects`، `GET/PUT/DELETE /api/admin/projects/[id]` | مدیر | CRUD پروژه؛ `DELETE` فقط `visibility` را `draft` می‌کند |
| `GET/POST /api/admin/skills`، `PUT/DELETE /api/admin/skills/[id]` | مدیر | CRUD مهارت |
| `GET/POST /api/admin/services`، `PUT/DELETE /api/admin/services/[id]` | مدیر | خدمات؛ ویرایش، فعال/غیرفعال و حذف دائمی |
| `GET/POST /api/admin/experiences`، `PUT/DELETE /api/admin/experiences/[id]` | مدیر | CRUD تجربه‌های صفحه درباره من |

## ۷. مدل داده (SQLite)

| جدول | ستون‌های کلیدی | نکته |
| --- | --- | --- |
| `settings` | `key`, `value` (JSON) | یک ردیف با کلید `site` شامل `SiteSettings`: برند، تماس، شبکه‌ها، متن‌های درباره/تماس، عنوان و متن بخش‌های صفحه اصلی، بودجه‌ها، زمان‌بندی‌ها، مراحل، SEO |
| `projects` | `slug` (UNIQUE), `visibility` (`public`/`draft`), `featured`, `needs_confirmation`, `features`/`tech`/`sections` (JSON) | کوئری‌های عمومی فقط `visibility='public'` را برمی‌گردانند |
| `skills` | `category`, `level` (`hands-on`/`familiar`/`learning`/`unconfirmed`), `related_project`, `related_projects` (JSON)، `tools` (JSON)، `hand` (`technical`/`creative`/خالی)، `finger` (۱ شست … ۵ کوچک؛ ۰ بدون جایگاه)، `art`، `needs_confirmation`, `active`, `sort` | بدون درصد و بدون سطح ساختگی؛ ده مهارت انتخاب‌شده یک‌بار در `skillFingerPlacements` (`lib/seed.ts`) روی دو دست چیده می‌شوند و مهاجرت خودکار ستون‌های جدید را به دیتابیس موجود اضافه می‌کند |
| `experiences` | `field`, `period`, `type`, `problem`, `tech` (JSON), `related_project`, `needs_confirmation` | در seed همه «پروژه شخصی» هستند |
| `services` | `slug` (UNIQUE), `active`, `problem`, `audience`, `deliverable`, `steps` (JSON) | فقط `active=1` عمومی است |
| `orders` | `id` (`SHS-<year>-<5 chars>`), `data` (JSON کامل پاسخ‌ها), `status`, `notes`, `contact_*`, زمان‌ها | `status`: new / reviewing / approved / in_progress / done / archived |
| `order_files` | `id` (UUID), `order_id` (nullable تا زمان اتصال), `original_name`, `stored_name`, `mime`, `size` | فایل‌های بدون سفارش پس از مهلت پاک می‌شوند |
| `order_prompts` | `order_id` (FK CASCADE), `version`, `content`, `created_at` | نسخه‌بندی بریف |
| `messages` | `name`, `email`, `subject`, `body`, `read`, `created_at` | پیام‌های فرم تماس |

داده‌های JSON با `JSON.parse/stringify` در توابع `lib/db.ts` به تایپ‌های `lib/types.ts` تبدیل می‌شوند. اتصال دیتابیس به‌صورت singleton روی `globalThis` نگه داشته می‌شود تا در حالت توسعه با هر بار بارگذاری مجدد، اتصال تکراری ساخته نشود.

## ۸. احراز هویت و امنیت

- **ورود مدیر:** نام کاربری و رمز از متغیرهای محیطی خوانده می‌شوند و با `crypto.timingSafeEqual` مقایسه می‌شوند.
- **نشست:** توکن `<payload>.<hmac-sha256>` با انقضای ۷ روز در کوکی `shs_admin_session` با ویژگی‌های `HttpOnly`, `SameSite=Lax`, `Path=/` قرار می‌گیرد. `Secure` فقط وقتی فعال است که `NODE_ENV=production` و آدرس عمومی با `http://` شروع نشود (تا پیش‌نمایش محلی روی `127.0.0.1` هم بتواند وارد شود؛ هر استقرار HTTPS کوکی امن می‌گیرد).
- **throttle ورود:** حداکثر ۸ تلاش ناموفق در ۱۰ دقیقه برای هر کلید (IP + نام کاربری). این شمارنده در حافظه است و با راه‌اندازی مجدد سرور صفر می‌شود.
- **کنترل دسترسی:** `requireAdminApi()` در همه مسیرهای مدیریتی و بررسی نشست در `app/admin/(panel)/layout.tsx`. صفحه `/admin/login` اگر نشست معتبر باشد به `/admin` هدایت می‌کند.
- **هم‌مبدأ بودن:** درخواست‌های نوشتاری عمومی و مدیریتی با بررسی هدر `Origin` در برابر `Host` رد می‌شوند (۴۰۳ برای منشأ متفاوت).
- **محدودیت نرخ:** سفارش ۸ در ساعت، آپلود ۲۰ در ساعت، پیام تماس و ورود نیز سهمیه جدا دارند (در حافظه؛ با ری‌استارت صفر می‌شود).
- **داده سفارش:** هیچ مسیر عمومی برای خواندن سفارش‌ها وجود ندارد؛ شناسه‌ها غیرقابل حدس‌اند و پاسخ ثبت سفارش فقط شناسه و تاریخ است.
- **فایل‌ها:** فقط با شناسه UUID و از مسیر مدیر دانلود می‌شوند (`Content-Disposition: attachment`). نام ذخیره‌شده `<uuid>.<ext>` است و نام اصلی در دیتابیس می‌ماند.
- **اعتبارسنجی:** همه ورودی‌ها در سرور با Zod بررسی می‌شوند؛ فرم‌ها در کلاینت هم راهنمای خطا دارند.
- **رازها:** `.env.local`، `data/` و `.preview/` در `.gitignore` هستند.

## ۹. آپلود فایل در سفارش‌ساز

- حداکثر **۸ مگابایت** برای هر فایل و حداکثر **۵ فایل** در هر درخواست آپلود؛ سفارش حداکثر **۶** شناسه فایل می‌پذیرد.
- انواع مجاز (بر اساس MIME و پسوند): PDF، PNG، JPG/JPEG، WebP، GIF، ZIP، DOC/DOCX، XLS/XLSX، PPT/PPTX، TXT، MD، CSV.
- فایل ابتدا با `POST /api/uploads` ذخیره و سپس شناسه‌های آن با `fileIds` در `POST /api/orders` به سفارش متصل می‌شود. فقط فایل‌های بدون سفارش (`order_id IS NULL`) قابل اتصال‌اند تا کسی نتواند فایل سفارش دیگری را بدزدد.
- `cleanupOrphanUploads()` فایل‌های آپلودشده‌ای را که پس از ۲۴ ساعت به سفارشی وصل نشده‌اند پاک می‌کند.

## ۱۰. تولید بریف پروژه

`lib/prompt.ts` تابع `generateMasterPrompt(order, settings)` یک بریف Markdown قطعی (بدون فراخوانی مدل خارجی) از داده واقعی سفارش می‌سازد:

1. **اطلاعات قطعی ثبت‌شده:** کسب‌وکار، هدف، نوع پروژه، سبک/پالت/فونت/حرکت انتخاب‌شده با کدهای رنگ، صفحات، امکانات، محتوای موجود، نمونه‌های مرجع، بودجه/زمان، تماس.
2. **پیشنهادهای فنی** (قابل تغییر): معماری، RTL، دسترس‌پذیری، SEO، فرم‌ها، امنیت، کارایی.
3. **معیارهای پذیرش پیشنهادی.**
4. **موارد نامشخص / نیازمند تأیید:** فیلدهای خالی به‌عنوان سؤال فهرست می‌شوند و هیچ مقداری حدس زده نمی‌شود.
5. **یادداشت خصوصی مدیر** فقط اگر یادداشتی ثبت شده باشد، با هشدار «در نسخه مشتری نمایش داده نشود».

هر بار `POST /api/orders/[id]/prompt` نسخه جدید (`v1`, `v2`, …) می‌سازد. ویرایش با `PATCH` همان نسخه را به‌روز می‌کند. در پنل، مدیر می‌تواند نسخه‌ها را ببیند، ویرایش کند، کپی بگیرد و فایل `.md` دانلود کند.

## ۱۱. SEO

- `generateMetadata` در `app/(site)/layout.tsx`: قالب عنوان `%s | سید حسین شفائی`، توضیح، `alternates.canonical`، Open Graph و Twitter card؛ همه از تنظیمات سایت خوانده می‌شوند.
- صفحه اصلی `generateMetadata` با عنوان مطلق دارد تا نام برند تکرار نشود.
- هر صفحه عمومی metadata اختصاصی دارد. صفحه پروژه در صورت نبود یا `draft` بودن، ۴۰۴ برمی‌گرداند.
- `app/sitemap.ts` (پویا): صفحات ثابت + پروژه‌های عمومی با `lastModified`.
- `app/robots.ts`: اجازه همه‌جا به‌جز `/admin` و `/api/`.
- داده ساختاریافته JSON-LD از نوع `Person` در layout عمومی (فقط فیلدهایی که مقدار دارند).
- `public/icon.svg` به‌عنوان favicon.

## ۱۲. فارسی، RTL و آمادگی چندزبانه

- `<html lang="fa" dir="rtl">`؛ همه فاصله‌ها با ویژگی‌های منطقی (`ms/me/ps/pe/start/end`) نوشته شده‌اند.
- اعداد با `toFaDigits` / `formatNumberFa` و تاریخ با `Intl.DateTimeFormat("fa-IR")` نمایش داده می‌شوند.
- ورودی‌های لاتین (ایمیل، URL، نام انگلیسی) در جاهای لازم `dir="ltr"` دارند.
- آمادگی انگلیسی: فیلدهای `brandEn`, `roleEn`, `nameEn`, `labelEn`, `roleEn` وجود دارند و کامپوننت‌ها از رشته‌های ثابت مرکزی استفاده می‌کنند. **نسخه انگلیسی کامل پیاده‌سازی نشده است**؛ برای چندزبانه کامل باید مسیر `[locale]`، دیکشنری پیام‌ها و سوییچ زبان اضافه شود.

## ۱۳. محدودیت‌های شناخته‌شده و نکات استقرار

- SQLite و آپلودها روی دیسک محلی هستند؛ برای استقرار واقعی به دیسک پایدار نیاز است و باید `data/` پشتیبان‌گیری شود.
- throttle و rate limit در حافظه‌اند و بین چند نمونه مشترک نیستند؛ برای مقیاس چندسروری باید به ذخیره‌ساز مشترک منتقل شوند.
- `x-forwarded-for` برای کلید محدودیت نرخ استفاده می‌شود و باید پشت پراکسی معتبر باشد.
- بهتر است `ADMIN_PASSWORD` و `SESSION_SECRET` قبل از هر استقرار عوض شوند و `NEXT_PUBLIC_SITE_URL` روی دامنه HTTPS تنظیم شود.
- تصاویر پروژه‌ها اسکرین‌شات‌های واقعی در `public/projects/*.jpg` هستند (بر اساس مقدار `visual` پروژه: `portfolio`، `lara`، `studio`، `order`)؛ آپلود تصویر برای پروژه‌ها در پنل وجود ندارد و در صورت نیاز باید اضافه شود.
- یک سفارش واقعی (`SHS-2026-N86F9`) از طریق فرم توسط مالک سایت ثبت شده و باید حفظ شود؛ تست‌های خودکار فقط ردیف‌های آزمایشی خود را حذف می‌کنند.
