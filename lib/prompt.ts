import { getFont, getMotion, getPalette, getStyle } from "./design-presets";
import { artisticDetailOptions } from "./order-options";

const artisticLabels: Record<string, string> = Object.fromEntries(
  artisticDetailOptions.map((option) => [option.id, option.label]),
);
import type { OrderRecord, OrderStatus, SiteSettings } from "./types";
import { formatDateFa, toFaDigits } from "./utils";

const statusLabels: Record<OrderStatus, string> = {
  new: "جدید",
  reviewing: "در حال بررسی",
  approved: "تأییدشده",
  in_progress: "در حال اجرا",
  done: "تکمیل‌شده",
  archived: "بایگانی",
};

function listOrNone(items: string[]): string {
  return items.length ? items.map((i) => `- ${i}`).join("\n") : "- ثبت نشده است";
}

function valueOrUnknown(value: string): string {
  return value.trim() ? value.trim() : "[ثبت نشده]";
}

/**
 * Builds a project master brief from the data the customer actually submitted.
 * Missing fields are listed under open questions instead of being guessed.
 */
export function generateMasterPrompt(order: OrderRecord, settings: SiteSettings): string {
  const d = order.data;
  const style = getStyle(d.style.styleId);
  const palette = getPalette(d.style.paletteId);
  const font = getFont(d.style.fontId);
  const motion = getMotion(d.style.motionId);

  const pages = [...d.pages, ...d.customPages.map((p) => `${p} (صفحه اختصاصی)`)];
  const features = [...d.features, ...d.customFeatures.map((f) => `${f} (امکان اختصاصی)`)];

  const knownContent: string[] = [];
  if (d.content.hasLogo) knownContent.push("لوگو");
  if (d.content.hasImages) knownContent.push("تصاویر");
  if (d.content.hasTexts) knownContent.push("متن‌ها");
  if (d.content.hasPortfolio) knownContent.push("نمونه‌کار");
  if (d.content.hasVideo) knownContent.push("ویدئو");
  if (d.content.hasReferences) knownContent.push("فایل‌های مرجع");

  const infrastructureLabels: Record<string, string> = {
    have: "دارد و آماده اتصال است",
    need: "ندارد و باید خریداری شود (هزینه جدا)",
    unknown: "نامشخص؛ در تماس اول بررسی می‌شود",
    "": "ثبت نشده است",
  };
  const needsPurchase = [d.infrastructure.domain, d.infrastructure.hosting, d.infrastructure.email].includes("need");

  const missing: string[] = [];
  if (!d.business.brandName) missing.push("نام برند");
  if (!d.business.field) missing.push("حوزه فعالیت");
  if (!d.business.description) missing.push("توضیح خدمات یا محصولات");
  if (!d.business.audience) missing.push("مخاطبان اصلی");
  if (!d.business.market) missing.push("بازار هدف");
  if (!d.business.competitors) missing.push("رقبا یا کسب‌وکارهای مرجع");
  if (!pages.length) missing.push("فهرست صفحات");
  if (!features.length) missing.push("فهرست امکانات");
  if (!knownContent.length) missing.push("محتواهای موجود (لوگو، تصویر، متن و…)");
  if (!d.references.some((r) => r.url || r.note)) missing.push("نمونه‌های مورد علاقه");
  if (!d.contact.phone) missing.push("شماره تماس");
  if (!d.contact.note) missing.push("توضیح تکمیلی مشتری");
  if (!d.style.customColors) missing.push("رنگ‌های مورد علاقه مشتری");
  if (!d.style.artisticDetails.length && !d.style.artisticNote) missing.push("جزئیات هنری و حال‌وهوای بصری");
  if (!d.infrastructure.domain) missing.push("وضعیت دامنه");
  if (!d.infrastructure.hosting) missing.push("وضعیت سرور یا هاست");

  const lines: string[] = [];

  lines.push(`# بریف پروژه — ${valueOrUnknown(d.business.brandName || d.contact.name)}`);
  lines.push("");
  lines.push(`- شناسه سفارش: ${order.id}`);
  lines.push(`- تاریخ ثبت: ${formatDateFa(order.createdAt, false)}`);
  lines.push(`- وضعیت سفارش: ${statusLabels[order.status] ?? order.status}`);
  lines.push("- منبع: این بریف به‌صورت خودکار از پاسخ‌های سفارش‌ساز ساخته شده است. هیچ اطلاعاتی حدس زده نشده و موارد خالی در بخش «موارد نامشخص» آمده‌اند.");
  lines.push("");

  lines.push("## ۱. اطلاعات قطعی ثبت‌شده");
  lines.push("");
  lines.push("### کسب‌وکار");
  lines.push(`- نام برند: ${valueOrUnknown(d.business.brandName)}`);
  lines.push(`- حوزه فعالیت: ${valueOrUnknown(d.business.field)}`);
  lines.push(`- توضیح خدمات یا محصولات: ${valueOrUnknown(d.business.description)}`);
  lines.push(`- مخاطبان: ${valueOrUnknown(d.business.audience)}`);
  lines.push(`- بازار هدف: ${valueOrUnknown(d.business.market)}`);
  lines.push(`- رقبا: ${valueOrUnknown(d.business.competitors)}`);
  lines.push("");
  lines.push("### هدف و نوع پروژه");
  if (d.service) lines.push(`- خدمت درخواستی: ${d.service}`);
  lines.push(`- نوع پروژه: ${d.projectType}`);
  lines.push(`- هدف پروژه: ${d.goal}`);
  lines.push("");

  lines.push("### هویت بصری و سبک طراحی");
  lines.push(`- سبک انتخاب‌شده: ${style.name} — ${style.note}`);
  if (d.style.paletteId === "custom" && d.style.customPalette) {
    const cp = d.style.customPalette;
    lines.push(`- پالت رنگ: رنگ دلخواه مشتری — پس‌زمینه ${cp.bg}، سطح ${cp.surface}، متن ${cp.text}، تاکید ${cp.accent}`);
  } else {
    lines.push(`- پالت رنگ: ${palette.name} — پس‌زمینه ${palette.bg}، سطح ${palette.surface}، متن ${palette.text}، متن ثانویه ${palette.muted}، تاکید ${palette.accent}، متن روی تاکید ${palette.accentText}`);
  }
  lines.push(`- تایپوگرافی: ${font.name} — ${font.note}`);
  lines.push(`- حالت حرکت: ${motion.name} — ${motion.note}`);
  const densityLabels: Record<string, string> = {
    airy: "باز و سخاوتمند",
    regular: "متعادل",
    compact: "جمع‌وجور",
  };
  const radiusValue = d.style.radiusOverride ?? style.radius;
  const densityValue = d.style.densityOverride ?? style.density;
  lines.push(
    `- شعاع گوشه‌ها: ${toFaDigits(radiusValue)} پیکسل، تراکم چیدمان: ${densityLabels[densityValue] ?? densityValue}`,
  );
  lines.push(`- رنگ‌های مورد علاقه مشتری: ${valueOrUnknown(d.style.customColors)}`);
  const artistic = d.style.artisticDetails
    .map((id) => artisticLabels[id] ?? id)
    .filter(Boolean);
  lines.push(`- جزئیات هنری درخواستی: ${artistic.length ? artistic.join("، ") : "[ثبت نشده]"}`);
  lines.push(`- توضیح هنری مشتری: ${valueOrUnknown(d.style.artisticNote)}`);
  lines.push("");

  lines.push("### زیرساخت و دامنه");
  lines.push(`- دامنه: ${infrastructureLabels[d.infrastructure.domain]}`);
  lines.push(`- سرور یا هاست: ${infrastructureLabels[d.infrastructure.hosting]}`);
  lines.push(`- ایمیل سازمانی: ${infrastructureLabels[d.infrastructure.email]}`);
  if (d.infrastructure.notes) lines.push(`- توضیح زیرساخت: ${d.infrastructure.notes}`);
  if (needsPurchase) {
    lines.push(
      "- توجه: مشتری دامنه یا سرور را ندارد. خرید دامنه، سرور و ایمیل سازمانی هزینه جدا دارد و باید پیش از شروع کار جداگانه اعلام شود.",
    );
  }
  lines.push("");

  lines.push("### صفحات موردنیاز");
  lines.push(listOrNone(pages));
  lines.push("");

  lines.push("### امکانات موردنیاز");
  lines.push(listOrNone(features));
  lines.push("");

  lines.push("### محتوای موجود");
  lines.push(knownContent.length ? listOrNone(knownContent) : "- ثبت نشده است");
  if (d.content.notes) {
    lines.push(`- توضیح محتوا: ${d.content.notes}`);
  }
  lines.push("");

  lines.push("### نمونه‌های مورد علاقه");
  const refs = d.references.filter((r) => r.url || r.note);
  if (refs.length) {
    for (const r of refs) {
      lines.push(`- ${valueOrUnknown(r.url)}${r.note ? ` — چه چیزی دوست داشتید: ${r.note}` : ""}`);
    }
  } else {
    lines.push("- ثبت نشده است");
  }
  lines.push("");

  lines.push("### بودجه و زمان");
  lines.push(`- محدوده بودجه: ${d.budget}`);
  lines.push(`- زمان مورد انتظار: ${d.timeline}`);
  lines.push("");

  lines.push("### اطلاعات تماس مشتری");
  lines.push(`- نام: ${d.contact.name}`);
  lines.push(`- ایمیل: ${d.contact.email}`);
  lines.push(`- شماره تماس: ${valueOrUnknown(d.contact.phone)}`);
  lines.push(`- روش ارتباط ترجیحی: ${d.contact.preferred}`);
  lines.push(`- توضیح نهایی: ${valueOrUnknown(d.contact.note)}`);
  lines.push("");

  lines.push("## ۲. پیشنهادهای فنی (قابل تغییر و نیازمند توافق)");
  lines.push("");
  lines.push("- معماری رابط: کامپوننت‌محور و واکنش‌گرا با اولویت Mobile-first.");
  lines.push("- زبان و جهت: فارسی به‌صورت پیش‌فرض با راست‌به‌چپ کامل (RTL)؛ ساختار برای افزودن انگلیسی آماده باشد.");
  lines.push("- دسترس‌پذیری: کنتراست کافی متن‌ها، حالت فوکوس واضح، احترام به تنظیم کاهش حرکت.");
  lines.push("- SEO پایه: عنوان و توضیح اختصاصی هر صفحه، ساختار معنایی HTML، نقشه سایت و robots.");
  lines.push("- فرم‌ها: اعتبارسنجی در سمت مرورگر و سرور، بازخورد موفقیت و خطای روشن.");
  lines.push("- امنیت: متغیرهای محیطی جدا، اعتبارسنجی آپلود، کنترل دسترسی مسیرهای مدیریتی.");
  lines.push("- کارایی: بارگذاری تنبل تصاویر و بخش‌های پایین صفحه، تصاویر بهینه.");
  lines.push("");

  lines.push("## ۳. معیارهای پذیرش پیشنهادی");
  lines.push("");
  lines.push("- همه صفحات فهرست‌شده روی دسکتاپ، تبلت و موبایل بدون شکست چیدمان نمایش داده شوند.");
  lines.push("- همه امکانات فهرست‌شده به داده واقعی متصل باشند و فقط ظاهری نباشند.");
  lines.push("- سبک، پالت، فونت و حالت حرکت انتخاب‌شده در محصول نهایی قابل مشاهده باشند.");
  lines.push("- متن‌های فارسی روان و بدون غلط باشند و اعداد و تاریخ‌ها یکدست نمایش داده شوند.");
  lines.push("- فرم‌های عمومی در برابر ورودی نامعتبر و ارسال مکرر محافظت شوند.");
  lines.push("");

  lines.push("## ۴. موارد نامشخص / نیازمند تأیید");
  lines.push("");
  if (missing.length) {
    for (const item of missing) lines.push(`- ${item}: هنوز ثبت نشده است و باید قبل از شروع توسعه پرسیده شود.`);
  } else {
    lines.push("- مورد نامشخصی در پاسخ‌های سفارش ثبت نشده است.");
  }
  lines.push("- هرگونه ادعا درباره مشتریان قبلی، آمار، نظرات یا مدارک نباید بدون تأیید مشتری در سایت نوشته شود.");
  lines.push("");

  if (order.notes.trim()) {
    lines.push("## ۵. یادداشت خصوصی مدیر (در نسخه مشتری نمایش داده نشود)");
    lines.push("");
    lines.push(order.notes.trim());
    lines.push("");
  }

  lines.push("---");
  lines.push(`تهیه‌شده برای ${settings.brandFa} (${settings.brandEn})`);
  lines.push("");

  return lines.join("\n");
}
