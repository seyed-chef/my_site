import {
  getFont,
  getMotion,
  getStyle,
  motionEase,
  resolvePalette,
} from "@/lib/design-presets";
import type { CustomPaletteChoice } from "@/lib/types";
import type { CSSProperties } from "react";

type Props = {
  styleId: string;
  paletteId: string;
  fontId: string;
  motionId: string;
  device?: "desktop" | "mobile";
  className?: string;
  brandName?: string;
  /** Optional headline override typed by the customer in the studio. */
  headline?: string;
  /** Custom palette chosen in the studio (used when paletteId is "custom"). */
  customPalette?: CustomPaletteChoice | null;
  radiusOverride?: number;
  densityOverride?: "airy" | "regular" | "compact";
};

const MENU_ITEMS = [
  { title: "اسپرسو تخصصی", note: "دانه تک‌خاستگاه، دم‌آوری دستی", meta: "۹۸٬۰۰۰" },
  { title: "صبحانه کامل", note: "نان تازه، پنیر، گردو و مربای خانگی", meta: "۲۶۰٬۰۰۰" },
  { title: "کیک روز", note: "هر روز یک طعم تازه از تنور", meta: "۱۴۰٬۰۰۰" },
  { title: "نوشیدنی سرد", note: "لیموناد نعنا یا آیس لاته", meta: "۱۲۰٬۰۰۰" },
];

/**
 * A real, self-contained mini website rendered from the chosen presets.
 * Every visual property is driven by CSS variables so changes apply instantly.
 */
export default function StudioPreview({
  styleId,
  paletteId,
  fontId,
  motionId,
  device = "desktop",
  className = "",
  brandName = "برند شما",
  headline,
  customPalette,
  radiusOverride,
  densityOverride,
}: Props) {
  const style = getStyle(styleId);
  const palette = resolvePalette(paletteId, customPalette);
  const font = getFont(fontId);
  const motion = getMotion(motionId);
  const mobile = device === "mobile";

  const layout = style.layout;
  const centered = layout === "centered";
  const isShowcase = layout === "showcase";
  const isMenu = layout === "menu";
  const isListing = layout === "listing";
  const isEditorial = layout === "editorial";

  const radius = radiusOverride ?? style.radius;
  const density = densityOverride ?? style.density;
  const isShop = style.family === "shop";
  const isContent = style.family === "content";

  const vars = {
    "--pv-bg": palette.bg,
    "--pv-surface": palette.surface,
    "--pv-text": palette.text,
    "--pv-muted": palette.muted,
    "--pv-border": palette.border,
    "--pv-accent": palette.accent,
    "--pv-accent-text": palette.accentText,
    "--pv-radius": `${radius}px`,
    "--pv-font": font.stack,
    "--pv-heading-weight": font.headingWeight,
    "--pv-font-weight": font.weight,
    "--pv-dur": `${motion.duration}ms`,
    "--pv-rise": `${motion.rise}px`,
    "--pv-ease": motionEase,
    containerType: "inline-size",
  } as CSSProperties;

  const pad =
    density === "airy"
      ? "clamp(14px, 5cqw, 44px)"
      : density === "compact"
        ? "clamp(12px, 3.4cqw, 28px)"
        : "clamp(13px, 4.2cqw, 36px)";
  const cardRadius = `${Math.max(radius, 2)}px`;

  const cards = isShop
    ? [
        { title: "محصول اول", note: "توضیح کوتاه محصول", meta: "۲٫۴۰۰٫۰۰۰ تومان" },
        { title: "محصول دوم", note: "توضیح کوتاه محصول", meta: "۱٫۸۵۰٫۰۰۰ تومان" },
        { title: "محصول سوم", note: "توضیح کوتاه محصول", meta: "۳٫۲۰۰٫۰۰۰ تومان" },
      ]
    : isContent
      ? [
          { title: "دوره مقدماتی", note: "شروع از صفر با تمرین عملی", meta: "شروع دوره" },
          { title: "دوره متوسط", note: "پروژه‌محور و گام‌به‌گام", meta: "شروع دوره" },
          { title: "کارگاه عملی", note: "یک روزه، با خروجی واقعی", meta: "ثبت‌نام" },
        ]
      : [
          { title: "طراحی رابط کاربری", note: "تجربه‌ای روشن و منظم برای کاربر", meta: "بیشتر بدانید" },
          { title: "توسعه وب‌سایت", note: "سریع، امن و آماده رشد", meta: "بیشتر بدانید" },
          { title: "بهینه‌سازی تجربه", note: "جزئیات کوچک، تفاوت بزرگ", meta: "بیشتر بدانید" },
        ];

  const strip = isMenu
    ? [
        { k: "رست تازه", v: "هر هفته از رستری محلی" },
        { k: "صبحانه تا ظهر", v: "نان و شیرینی خانگی" },
        { k: "فضای دنج", v: "میزهای کاری و اینترنت" },
      ]
    : isShop
      ? [
          { k: "ارسال سریع", v: "به سراسر کشور" },
          { k: "پرداخت امن", v: "درگاه معتبر" },
          { k: "پشتیبانی", v: "پاسخ‌گویی سریع" },
        ]
      : [
          { k: "سریع", v: "بارگذاری بهینه و روان" },
          { k: "واکنش‌گرا", v: "موبایل، تبلت و دسکتاپ" },
          { k: "قابل توسعه", v: "ساختار تمیز و ماژولار" },
        ];

  const headingText = headline?.trim() || style.headline;
  const heroGap = density === "compact" ? "10px" : "12px";
  const heroPad =
    density === "airy" ? "clamp(22px, 6cqw, 64px)" : "clamp(18px, 4.6cqw, 46px)";
  const headingSize = isEditorial
    ? "clamp(20px, 5cqw, 44px)"
    : centered
      ? "clamp(19px, 4.8cqw, 42px)"
      : "clamp(17px, 4.4cqw, 38px)";

  const heroText = (
    <>
      {isEditorial ? (
        <span
          aria-hidden="true"
          style={{ width: "46px", height: "3px", background: "var(--pv-accent)", display: "block" }}
        />
      ) : null}
      <span
        style={{
          fontSize: "clamp(10.5px, 1.3cqw, 12px)",
          color: "var(--pv-accent)",
          letterSpacing: "0.02em",
          fontWeight: 600,
        }}
      >
        {isMenu ? "منوی فصلی" : isShop ? "مجموعه جدید" : "تجربه دیجیتال شما"}
      </span>
      <h3
        style={{
          margin: 0,
          fontFamily: "var(--pv-font)",
          fontWeight: Number(font.headingWeight) as CSSProperties["fontWeight"],
          fontSize: headingSize,
          lineHeight: 1.35,
          maxWidth: centered ? "28ch" : mobile ? "100%" : "22ch",
          color: "var(--pv-text)",
        }}
      >
        {headingText}
      </h3>
      <p
        style={{
          margin: 0,
          fontSize: "clamp(11px, 1.5cqw, 14px)",
          lineHeight: 1.9,
          color: "var(--pv-muted)",
          maxWidth: centered ? "46ch" : mobile ? "100%" : "40ch",
        }}
      >
        {style.subline}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginTop: "4px",
          justifyContent: centered ? "center" : "flex-start",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: "var(--pv-accent)",
            color: "var(--pv-accent-text)",
            padding: "9px 16px",
            borderRadius: "var(--pv-radius)",
            fontSize: "clamp(11px, 1.35cqw, 13px)",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {style.cta}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            border: "1px solid var(--pv-border)",
            color: "var(--pv-text)",
            padding: "9px 16px",
            borderRadius: "var(--pv-radius)",
            fontSize: "clamp(11px, 1.35cqw, 13px)",
            whiteSpace: "nowrap",
          }}
        >
          {isMenu ? "رزرو میز" : isShop ? "مشاهده همه" : "درباره ما"}
        </span>
      </div>
    </>
  );

  const heroVisual = (
    <div
      aria-hidden="true"
      style={{
        position: "relative",
        minHeight: "clamp(120px, 24cqw, 230px)",
        borderRadius: "var(--pv-radius)",
        border: "1px solid var(--pv-border)",
        background: "var(--pv-surface)",
        overflow: "hidden",
      }}
    >
      <span
        style={{
          position: "absolute",
          insetInlineEnd: "-10%",
          top: "-22%",
          width: "62%",
          aspectRatio: "1",
          borderRadius: "50%",
          background: "var(--pv-accent)",
          opacity: 0.92,
        }}
      />
      <span
        style={{
          position: "absolute",
          insetInlineStart: "8%",
          bottom: "14%",
          width: "46%",
          height: "34%",
          borderRadius: "max(var(--pv-radius), 4px)",
          background: "var(--pv-accent)",
          opacity: 0.28,
        }}
      />
      <span
        style={{
          position: "absolute",
          insetInlineStart: "12%",
          bottom: "20%",
          width: "26%",
          height: "8%",
          borderRadius: "2px",
          background: "var(--pv-text)",
          opacity: 0.55,
        }}
      />
      <span
        style={{
          position: "absolute",
          insetInlineEnd: "12%",
          bottom: "24%",
          width: "18%",
          height: "18%",
          border: "1.5px solid var(--pv-text)",
          borderRadius: "50%",
          opacity: 0.6,
        }}
      />
    </div>
  );

  return (
    <div
      dir="rtl"
      lang="fa"
      className={`overflow-hidden ${className}`}
      style={{
        ...vars,
        background: "var(--pv-bg)",
        color: "var(--pv-text)",
        fontFamily: "var(--pv-font)",
        fontWeight: Number(font.weight) as CSSProperties["fontWeight"],
        borderRadius: "max(var(--pv-radius), 6px)",
      }}
    >
      <div
        key={`${styleId}-${paletteId}-${fontId}-${motionId}-${device}-${radius}-${density}`}
        className="pv-enter"
        data-motion={motionId}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            padding: `${density === "compact" ? "10px" : "12px"} ${pad}`,
            borderBottom: "1px solid var(--pv-border)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                width: "clamp(18px, 2.6cqw, 26px)",
                height: "clamp(18px, 2.6cqw, 26px)",
                borderRadius: "var(--pv-radius)",
                background: "var(--pv-accent)",
                color: "var(--pv-accent-text)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: Number(font.headingWeight) as CSSProperties["fontWeight"],
                fontSize: "clamp(10px, 1.4cqw, 13px)",
                flex: "none",
              }}
            >
              {brandName.slice(0, 1)}
            </span>
            <span
              style={{
                fontWeight: Number(font.headingWeight) as CSSProperties["fontWeight"],
                fontSize: "clamp(11px, 1.8cqw, 15px)",
                whiteSpace: "nowrap",
              }}
            >
              {brandName}
            </span>
          </div>

          {mobile ? (
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                flexDirection: "column",
                gap: "3px",
                width: "16px",
              }}
            >
              <span style={{ height: "1.5px", background: "var(--pv-text)", opacity: 0.7 }} />
              <span style={{ height: "1.5px", background: "var(--pv-text)", opacity: 0.7 }} />
              <span
                style={{ height: "1.5px", background: "var(--pv-text)", opacity: 0.7, width: "65%" }}
              />
            </span>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "clamp(8px, 2cqw, 18px)",
                fontSize: "clamp(11px, 1.35cqw, 13px)",
                color: "var(--pv-muted)",
              }}
            >
              <span style={{ color: "var(--pv-text)" }}>خانه</span>
              <span>{isMenu ? "منو" : "خدمات"}</span>
              <span>{isMenu ? "درباره ما" : isShop ? "محصولات" : "نمونه‌کارها"}</span>
              <span>{isMenu ? "تماس" : "درباره"}</span>
              <span
                style={{
                  background: "var(--pv-accent)",
                  color: "var(--pv-accent-text)",
                  padding: "6px 12px",
                  borderRadius: "var(--pv-radius)",
                  fontWeight: 600,
                  fontSize: "clamp(10.5px, 1.3cqw, 12.5px)",
                  whiteSpace: "nowrap",
                }}
              >
                {isMenu ? "رزرو میز" : isShop ? "سبد خرید" : "تماس با ما"}
              </span>
            </div>
          )}
        </div>

        {/* Hero */}
        <div
          style={{
            padding: `${heroPad} ${pad}`,
            display: "grid",
            gap: heroGap,
            gridTemplateColumns: isShowcase && !mobile ? "1.05fr 0.95fr" : "1fr",
            alignItems: "center",
            justifyItems: centered ? "center" : "start",
            textAlign: centered ? "center" : "start",
            borderBottom: "1px solid var(--pv-border)",
          }}
        >
          <div
            style={{
              display: "grid",
              gap: heroGap,
              justifyItems: centered ? "center" : "start",
              textAlign: centered ? "center" : "start",
            }}
          >
            {heroText}
          </div>
          {isShowcase && !mobile ? heroVisual : null}
        </div>

        {/* Feature strip */}
        <div
          style={{
            padding: `${density === "compact" ? "14px" : "18px"} ${pad}`,
            display: "grid",
            gridTemplateColumns: mobile ? "1fr" : "repeat(3, 1fr)",
            gap: "clamp(8px, 1.6cqw, 16px)",
            background: "var(--pv-surface)",
            borderBottom: "1px solid var(--pv-border)",
            textAlign: centered ? "center" : "start",
          }}
        >
          {strip.map((item) => (
            <div key={item.k} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <span
                style={{
                  fontSize: "clamp(11px, 1.45cqw, 13.5px)",
                  fontWeight: 600,
                  color: "var(--pv-text)",
                }}
              >
                {item.k}
              </span>
              <span style={{ fontSize: "clamp(10.5px, 1.25cqw, 12px)", color: "var(--pv-muted)" }}>
                {item.v}
              </span>
            </div>
          ))}
        </div>

        {/* Menu list or cards */}
        {isMenu ? (
          <div
            style={{
              padding: `clamp(16px, 4cqw, 40px) ${pad}`,
              display: "grid",
              gridTemplateColumns: mobile ? "1fr" : "1fr 1fr",
              gap: `clamp(10px, 2cqw, 20px)`,
            }}
          >
            {MENU_ITEMS.slice(0, mobile ? 3 : 4).map((item, i) => (
              <div
                key={item.title}
                className="pv-card"
                style={{
                  border: "1px solid var(--pv-border)",
                  borderRadius: cardRadius,
                  background: "var(--pv-surface)",
                  padding: "clamp(9px, 1.5cqw, 14px)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "8px" }}>
                  <span
                    style={{
                      fontSize: "clamp(11px, 1.45cqw, 14px)",
                      fontWeight: 600,
                      color: "var(--pv-text)",
                    }}
                  >
                    {item.title}
                  </span>
                  <span
                    style={{
                      fontSize: "clamp(10.5px, 1.3cqw, 12.5px)",
                      fontWeight: 700,
                      color: "var(--pv-accent)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.meta}
                  </span>
                </span>
                <span style={{ fontSize: "clamp(10.5px, 1.2cqw, 12px)", color: "var(--pv-muted)", lineHeight: 1.7 }}>
                  {item.note}
                </span>
                {i === 0 ? (
                  <span
                    aria-hidden="true"
                    style={{
                      marginTop: "6px",
                      height: "clamp(30px, 6cqw, 64px)",
                      borderRadius: "2px",
                      background: "var(--pv-accent)",
                      opacity: 0.85,
                    }}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: `clamp(16px, 4cqw, 40px) ${pad}`,
              display: "grid",
              gridTemplateColumns: mobile
                ? "1fr"
                : isShowcase
                  ? "repeat(2, 1fr)"
                  : isListing && !isShop
                    ? "repeat(2, 1fr)"
                    : "repeat(3, 1fr)",
              gap: "clamp(8px, 1.6cqw, 16px)",
            }}
          >
            {cards.slice(0, mobile ? 2 : 3).map((card, i) => (
              <div
                key={card.title}
                className="pv-card"
                style={{
                  border: "1px solid var(--pv-border)",
                  borderRadius: cardRadius,
                  background: "var(--pv-surface)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    height: isShowcase
                      ? "clamp(56px, 11cqw, 120px)"
                      : "clamp(44px, 9cqw, 96px)",
                    background: i === 1 ? "var(--pv-accent)" : "var(--pv-bg)",
                    borderBottom: "1px solid var(--pv-border)",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: "10px",
                    gap: "6px",
                  }}
                >
                  <span
                    style={{
                      width: "26%",
                      height: "42%",
                      background: i === 1 ? "var(--pv-accent-text)" : "var(--pv-accent)",
                      opacity: i === 1 ? 0.85 : 0.9,
                      borderRadius: "2px",
                    }}
                  />
                  <span
                    style={{
                      width: "14%",
                      height: "70%",
                      background: i === 1 ? "var(--pv-accent-text)" : "var(--pv-muted)",
                      opacity: i === 1 ? 0.5 : 0.45,
                      borderRadius: "2px",
                    }}
                  />
                  <span
                    style={{
                      width: "38%",
                      height: "30%",
                      background: i === 1 ? "var(--pv-accent-text)" : "var(--pv-muted)",
                      opacity: i === 1 ? 0.6 : 0.3,
                      borderRadius: "2px",
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "clamp(9px, 1.5cqw, 14px)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "clamp(11px, 1.45cqw, 14px)",
                      fontWeight: 600,
                      color: "var(--pv-text)",
                    }}
                  >
                    {card.title}
                  </span>
                  <span
                    style={{
                      fontSize: "clamp(10.5px, 1.2cqw, 12px)",
                      color: "var(--pv-muted)",
                      lineHeight: 1.7,
                    }}
                  >
                    {card.note}
                  </span>
                  <span
                    style={{
                      marginTop: "4px",
                      fontSize: "clamp(10.5px, 1.2cqw, 12px)",
                      fontWeight: 600,
                      color: "var(--pv-accent)",
                    }}
                  >
                    {card.meta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            padding: `12px ${pad}`,
            borderTop: "1px solid var(--pv-border)",
            fontSize: "clamp(10.5px, 1.2cqw, 12px)",
            color: "var(--pv-muted)",
            background: "var(--pv-surface)",
          }}
        >
          <span>© {brandName}</span>
          <span style={{ display: mobile ? "none" : "inline" }}>حریم خصوصی · تماس</span>
        </div>
      </div>
    </div>
  );
}
