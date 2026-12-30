import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
  index: string;
  label: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  children?: React.ReactNode;
};

export default function PageHero({ index, label, title, lead, backHref, backLabel, children }: Props) {
  return (
    <section className="relative overflow-hidden bg-ink-900 text-night">
      <div
        className="dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(180deg,#000_10%,transparent_92%)]"
        aria-hidden="true"
      />
      <span className="blob -top-32 start-[-60px] h-[320px] w-[320px] bg-accent/20" aria-hidden="true" />
      <span className="blob top-10 end-[-80px] h-[260px] w-[260px] bg-clay/10" aria-hidden="true" />
      <div className="container-page relative pt-14 pb-12 md:pt-24 md:pb-16">
        {backHref ? (
          <Link
            href={backHref}
            className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-night-muted transition-colors hover:text-paper-50"
          >
            <ArrowRight size={15} strokeWidth={1.5} />
            {backLabel ?? "بازگشت"}
          </Link>
        ) : null}
        <div className="eyebrow eyebrow-host">
          <span className="mono-index text-accent-bright">{index}</span>
          <span className="ticks-short" aria-hidden="true" />
          <span>{label}</span>
        </div>
        <h1 className="display display-xl text-shine mt-6 max-w-[880px]">{title}</h1>
        {lead ? <p className="lead !text-night-muted mt-5 max-w-[640px]">{lead}</p> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
      <div className="hairline-glow relative" aria-hidden="true" />
    </section>
  );
}
