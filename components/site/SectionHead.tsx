type Props = {
  index?: string;
  label: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "start" | "center";
  onDark?: boolean;
  className?: string;
};

export default function SectionHead({
  index,
  label,
  title,
  lead,
  align = "start",
  onDark = false,
  className = "",
}: Props) {
  return (
    <div
      className={`flex flex-col gap-4 ${align === "center" ? "items-center text-center" : "items-start"} ${className}`}
    >
      <div className={`eyebrow ${onDark ? "eyebrow-host" : ""}`}>
        {index ? <span className="mono-index">{index}</span> : null}
        <span className={onDark ? "ticks-short !opacity-60" : "ticks-short"} aria-hidden="true" />
        <span>{label}</span>
      </div>
      <h2 className={`display display-lg max-w-[780px] ${onDark ? "text-night" : "text-body"}`}>
        {title}
      </h2>
      {lead ? (
        <p className={`lead max-w-[660px] ${onDark ? "!text-night-muted" : ""}`}>{lead}</p>
      ) : null}
    </div>
  );
}
