import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 px-5 text-night">
      <div className="max-w-[460px] text-center">
        <p className="mono-index text-accent-bright">404</p>
        <h1 className="display display-lg mt-4 text-paper-50">این صفحه پیدا نشد</h1>
        <p className="mt-4 text-[14.5px] leading-[1.95] text-night-muted">
          ممکن است نشانی تغییر کرده باشد یا این صفحه هنوز منتشر نشده است.
        </p>
        <div className="ticks mx-auto mt-8 max-w-[200px] text-night-muted" aria-hidden="true" />
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn btn-light">
            بازگشت به صفحه اصلی
          </Link>
          <Link href="/projects" className="btn btn-outline-light">
            مشاهده پروژه‌ها
          </Link>
        </div>
      </div>
    </div>
  );
}
