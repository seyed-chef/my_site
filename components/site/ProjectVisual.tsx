const VISUALS: Record<string, { src: string; label: string }> = {
  portfolio: { src: "/projects/portfolio.jpg", label: "shs — personal studio" },
  lara: { src: "/projects/lara.jpg", label: "lara — for skill, not skin" },
  studio: { src: "/projects/studio.jpg", label: "studio — design your experience" },
  order: { src: "/projects/order.jpg", label: "start — new project" },
};

/**
 * Project preview inside a small browser frame.
 * Shows a real screenshot of the running product (`public/projects/*.jpg`).
 */
export default function ProjectVisual({
  variant,
  alt,
  className = "",
}: {
  variant: string;
  alt?: string;
  className?: string;
}) {
  const visual = VISUALS[variant] ?? VISUALS.portfolio;

  return (
    <div
      className={`zoom-media relative overflow-hidden rounded-[14px] border border-[rgba(238,242,247,0.12)] bg-ink-850 ${className}`}
    >
      <div className="flex items-center gap-2 border-b border-[rgba(238,242,247,0.1)] bg-ink-900 px-3.5 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-ink-500" />
          <span className="h-2 w-2 rounded-full bg-ink-500" />
          <span className="h-2 w-2 rounded-full bg-ink-500" />
        </span>
        <span
          className="mx-auto truncate rounded-[4px] border border-[rgba(238,242,247,0.08)] bg-ink-950 px-2.5 py-0.5 text-[10px] text-night-muted"
          dir="ltr"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {visual.label}
        </span>
        <span className="w-8" aria-hidden="true" />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={visual.src}
        alt={alt || `پیش‌نمایش ${visual.label}`}
        className="aspect-[16/10] w-full object-cover object-top"
        loading="lazy"
        decoding="async"
        draggable={false}
      />
      <span
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-950/70 to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
