export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => faDigits[Number(d)]);
}

/** Converts Persian (۰۹) and Arabic-Indic (٠٩) digits to plain English digits. */
export function toEnDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function formatDateFa(iso: string, withTime = true): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(date);
  } catch {
    return toFaDigits(iso.slice(0, 10));
  }
}

export function formatNumberFa(n: number): string {
  return n.toLocaleString("fa-IR");
}

export function formatBytes(size: number): string {
  if (size < 1024) return `${toFaDigits(size)} بایت`;
  if (size < 1024 * 1024) return `${toFaDigits((size / 1024).toFixed(0))} کیلوبایت`;
  return `${toFaDigits((size / (1024 * 1024)).toFixed(1))} مگابایت`;
}

export function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
