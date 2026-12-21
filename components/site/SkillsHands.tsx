"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowLeft, CircleAlert, MousePointerClick, X } from "lucide-react";
import FingertipArt, { artForSkill } from "./FingertipArt";
import ServiceIcon from "./ServiceIcon";
import type { Skill, SkillHand } from "@/lib/types";

type Props = {
  skills: Skill[];
  categories: { id: string; label: string; labelEn: string }[];
  levels: { id: Skill["level"]; label: string; note: string }[];
  projects: { slug: string; title: string }[];
  title?: string;
};

type HandMeta = {
  id: SkillHand;
  index: string;
  label: string;
  labelEn: string;
  mirrored: boolean;
};

const HANDS: HandMeta[] = [
  {
    id: "technical",
    index: "HAND 01",
    label: "دست فنی",
    labelEn: "Technical Craft",
    mirrored: false,
  },
  {
    id: "creative",
    index: "HAND 02",
    label: "دست خلاق",
    labelEn: "Creative & Digital Craft",
    mirrored: true,
  },
];

/** Fingertip anchors as percentages of the hand image (thumb … pinky). */
const FINGERS: { id: number; key: string; label: string; x: number; y: number }[] = [
  { id: 1, key: "thumb", label: "شست", x: 21.8, y: 42.5 },
  { id: 2, key: "index", label: "اشاره", x: 37.9, y: 19.9 },
  { id: 3, key: "middle", label: "میانی", x: 50.7, y: 17.0 },
  { id: 4, key: "ring", label: "حلقه", x: 62.9, y: 21.2 },
  { id: 5, key: "pinky", label: "کوچک", x: 73.8, y: 29.9 },
];

const levelTone: Record<Skill["level"], string> = {
  "hands-on": "bg-accent",
  familiar: "bg-ok",
  learning: "bg-clay",
  unconfirmed: "bg-paper-400",
};

const DEMO_INTERVAL = 1800;
/** Keep in sync with the .tf-demo-cursor transform transition in globals.css. */
const DEMO_TRAVEL = 620;

function tipStyle(finger: (typeof FINGERS)[number], mirrored: boolean): CSSProperties {
  const x = mirrored ? 100 - finger.x : finger.x;
  return { left: `${x}%`, top: `${finger.y}%` };
}

export default function SkillsHands({ skills, categories, levels, projects, title }: Props) {
  const activeSkills = useMemo(() => skills.filter((s) => s.active), [skills]);

  /** Five fingers per hand: explicit placements first, then remaining skills by sort. */
  const handSlots = useMemo(() => {
    const placedIds = new Set<number>();
    const result: Record<SkillHand, { finger: (typeof FINGERS)[number]; skill: Skill }[]> = {
      technical: [],
      creative: [],
    };

    for (const hand of HANDS) {
      const pool = activeSkills
        .filter((s) => s.hand === hand.id)
        .sort((a, b) => a.sort - b.sort || a.id - b.id);
      for (const finger of FINGERS) {
        const match =
          pool.find((s) => s.finger === finger.id && !placedIds.has(s.id)) ??
          pool.find((s) => !placedIds.has(s.id));
        if (match) {
          placedIds.add(match.id);
          result[hand.id].push({ finger, skill: match });
        }
      }
    }
    return result;
  }, [activeSkills]);

  const ordered = useMemo(
    () => HANDS.flatMap((hand) => handSlots[hand.id].map((slot) => slot.skill)),
    [handSlots],
  );

  const [activeId, setActiveId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [demoOn, setDemoOn] = useState(true);
  const [demoPos, setDemoPos] = useState<{ x: number; y: number } | null>(null);
  const [inView, setInView] = useState(false);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const handsRef = useRef<HTMLDivElement | null>(null);

  const active = ordered.find((s) => s.id === activeId) ?? null;
  const activeIndex = active ? ordered.findIndex((s) => s.id === active.id) : -1;

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    sheetRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  // Only run the guided cursor while the hands are on screen.
  useEffect(() => {
    const node = handsRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Guided tour: a cursor walks over the fingertips in order until the
  // visitor touches, hovers, focuses or clicks any finger.
  useEffect(() => {
    if (!demoOn || !inView || !ordered.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const box = handsRef.current;
    if (!box) return;
    let step = 0;
    let timer = 0;
    let arrive = 0;

    function visit() {
      const skill = ordered[step % ordered.length];
      step += 1;
      const currentBox = handsRef.current;
      if (!currentBox) return;
      const target = currentBox.querySelector<HTMLButtonElement>(
        `.tf-hit[data-skill="${skill.id}"]`,
      );
      if (!target) return;
      const boxRect = currentBox.getBoundingClientRect();
      const tipRect = target.getBoundingClientRect();
      // Move the pointer first; reveal the skill only when the pointer lands on it.
      setDemoPos({
        x: tipRect.left + tipRect.width / 2 - boxRect.left,
        y: tipRect.top + tipRect.height / 2 - boxRect.top,
      });
      window.clearTimeout(arrive);
      arrive = window.setTimeout(() => setActiveId(skill.id), DEMO_TRAVEL);
    }

    visit();
    timer = window.setInterval(visit, DEMO_INTERVAL);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(arrive);
    };
  }, [demoOn, inView, ordered]);

  function stopDemo() {
    if (demoOn) setDemoOn(false);
  }

  if (!ordered.length) {
    return (
      <section className="tf-gallery">
        <div className="container-page">
          <p className="rounded-[14px] border border-[rgba(238,242,247,0.16)] px-6 py-12 text-center text-[13px] text-night-muted">
            هنوز مهارتی برای نمایش روی دست‌ها ثبت نشده است.
          </p>
        </div>
      </section>
    );
  }

  function choose(skill: Skill) {
    stopDemo();
    setActiveId(skill.id);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1199px)").matches) {
      setSheetOpen(true);
    }
  }

  function step(direction: 1 | -1) {
    stopDemo();
    const i = activeIndex < 0 ? -1 : activeIndex;
    const next = ordered[(i + direction + ordered.length) % ordered.length];
    if (next) setActiveId(next.id);
  }

  function renderDetails(skill: Skill, wide = false) {
    const category = categories.find((c) => c.id === skill.category);
    const level = levels.find((l) => l.id === skill.level);
    const relatedSlugs = Array.from(
      new Set([...skill.relatedProjects, skill.relatedProject].filter(Boolean)),
    );
    const related = relatedSlugs
      .map((slug) => projects.find((p) => p.slug === slug))
      .filter((p): p is { slug: string; title: string } => Boolean(p));

    return (
      <div
        className={
          wide
            ? "grid gap-x-10 gap-y-5 lg:grid-cols-[1.1fr_1.2fr_1fr_1.05fr] lg:items-start"
            : "flex flex-col gap-4"
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-[10px] border border-[rgba(238,242,247,0.16)] bg-ink-800 text-accent-bright">
              <ServiceIcon name={skill.icon} size={22} />
            </span>
            <div className="min-w-0">
              <h3 className="text-[19px] font-semibold text-paper-50">{skill.name}</h3>
              {category ? (
                <p className="mt-0.5 text-[11.5px] text-night-muted">{category.label}</p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`lamp ${levelTone[skill.level]}`} aria-hidden="true" />
            <span className="text-[13px] font-medium text-paper-50">{level?.label}</span>
            <span className="text-[11.5px] text-night-muted">— {level?.note}</span>
          </div>

          {skill.needsConfirmation ? (
            <p className="flex items-start gap-2 rounded-[8px] border border-clay-bright/40 bg-clay/15 px-3 py-2 text-[11.5px] leading-[1.8] text-paper-100">
              <CircleAlert size={13} strokeWidth={1.6} className="mt-1 flex-none text-clay-bright" />
              این مورد هنوز تأیید نشده است و به‌عنوان پیش‌نویس نمایش داده می‌شود.
            </p>
          ) : null}
        </div>

        <dl className="flex flex-col gap-3 text-[13px] leading-[1.95]">
          {skill.description ? (
            <div>
              <dt className="text-[10.5px] text-night-muted">توضیح</dt>
              <dd className="mt-0.5 text-paper-100">{skill.description}</dd>
            </div>
          ) : null}
          {skill.usage ? (
            <div>
              <dt className="text-[10.5px] text-night-muted">کاربرد واقعی</dt>
              <dd className="mt-0.5 text-paper-100">{skill.usage}</dd>
            </div>
          ) : null}
        </dl>

        <dl className="flex flex-col gap-3 text-[12.5px] leading-[1.9]">
          {skill.tools.length ? (
            <div>
              <dt className="text-[10.5px] text-night-muted">ابزارها و تکنولوژی‌ها</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {skill.tools.map((tool) => (
                  <span key={tool} className="tf-chip" dir="auto">
                    {tool}
                  </span>
                ))}
              </dd>
            </div>
          ) : null}
          {category ? (
            <div>
              <dt className="text-[10.5px] text-night-muted">حوزه</dt>
              <dd className="mt-0.5 text-paper-100">
                {category.label}
                <span className="mono-index mt-0.5 block text-[10.5px] text-night-muted" dir="ltr">
                  {category.labelEn}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>

        <div>
          <p className="text-[10.5px] text-night-muted">پروژه‌های مرتبط</p>
          <div className="mt-1.5 flex flex-col gap-1.5">
            {related.length ? (
              related.map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="link-underline on-dark !text-[12.5px]"
                >
                  {project.title}
                  <ArrowLeft size={13} strokeWidth={1.5} />
                </Link>
              ))
            ) : (
              <span className="text-[12.5px] text-night-muted">
                هنوز به پروژه منتشرشده‌ای وصل نشده است
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const showDemoCursor = demoOn && demoPos !== null;

  return (
    <section className="tf-gallery" aria-labelledby="tf-title">
      <div className="container-page relative">
        {/* Signature heading */}
        <div className="tf-head">
          <h2 id="tf-title" className="display display-lg text-paper-50">
            {title || "از هر انگشت، یک هنر."}
          </h2>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <a href="#hands" className="btn btn-light btn-sm">
              کشف مهارت‌ها
            </a>
            <Link href="/projects" className="btn btn-outline-light btn-sm">
              مشاهده پروژه‌های مرتبط
            </Link>
            <Link href="/start" className="btn btn-outline-light btn-sm">
              شروع همکاری
            </Link>
          </div>
        </div>

        {/* Hands and detail panel */}
        <div className="tf-layout mt-6">
          <div
            id="hands"
            ref={handsRef}
            className={`tf-hands ${active ? "" : "is-idle"}`}
            onMouseEnter={(event) => {
              if (event.target instanceof Element && event.target.closest(".tf-hit")) stopDemo();
            }}
            onPointerDown={stopDemo}
          >
            {showDemoCursor && demoPos ? (
              <span
                className="tf-demo-cursor"
                style={{ transform: `translate3d(${demoPos.x}px, ${demoPos.y}px, 0)` }}
                aria-hidden="true"
              >
                <svg className="tf-demo-pointer" viewBox="0 0 24 24" width="26" height="26">
                  <path
                    d="M5 3l14 8-6.2 1.6L10 19z"
                    fill="var(--color-paper-50)"
                    stroke="var(--color-ink-950)"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="tf-demo-touch" />
              </span>
            ) : null}

            <div className="grid gap-4 md:grid-cols-2">
              {HANDS.map((hand) => {
                const slots = handSlots[hand.id];
                return (
                  <div key={hand.id} className="tf-hand-card" data-hand={hand.id}>
                    <div className="border-b border-[rgba(238,242,247,0.1)] pb-3">
                      <h3 className="text-[15px] font-semibold text-paper-50">{hand.label}</h3>
                    </div>

                    <div className="tf-stage">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/skills/hand-obsidian.jpg"
                        alt={`${hand.label} — ${hand.labelEn}`}
                        className={`tf-hand-img ${hand.mirrored ? "is-mirrored" : ""}`}
                        width={720}
                        height={967}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                      />

                      {slots.map(({ finger, skill }) => {
                        const art = artForSkill(skill.art, skill.category, skill.nameEn);
                        const live = active?.id === skill.id;
                        const dim = Boolean(active) && active?.id !== skill.id;
                        const level = levels.find((l) => l.id === skill.level);
                        return (
                          <div
                            key={skill.id}
                            className={`tf-tip ${live ? "is-live" : ""} ${dim ? "is-dim" : ""}`}
                            style={{ ...tipStyle(finger, hand.mirrored), "--i": finger.id } as CSSProperties}
                            data-art={art}
                          >
                            <div className="tf-art" aria-hidden="true">
                              <span className="tf-beam" />
                              <FingertipArt kind={art} />
                            </div>
                            <button
                              type="button"
                              className={`tf-hit ${live ? "is-selected is-hover" : ""}`}
                              data-skill={skill.id}
                              aria-pressed={live}
                              aria-label={`${skill.name}، روی ${finger.label} ${hand.label} — ${level?.label ?? ""}`}
                              onClick={() => choose(skill)}
                              onMouseEnter={() => {
                                stopDemo();
                                setActiveId(skill.id);
                              }}
                              onFocus={() => {
                                stopDemo();
                                setActiveId(skill.id);
                              }}
                            >
                              <span
                                className={`tf-dot ${levelTone[skill.level]}`}
                                aria-hidden="true"
                              />
                              <span className="tf-label">{skill.name}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop detail panel on the side */}
          <aside className="tf-panel hidden min-[1200px]:flex" aria-live="polite">
            {active ? (
              <div key={active.id} className="tf-panel-body">
                {renderDetails(active)}
              </div>
            ) : (
              <div className="tf-panel-body tf-empty">
                <span className="tf-empty-icon" aria-hidden="true">
                  <MousePointerClick size={22} strokeWidth={1.5} />
                </span>
                <p className="text-[13px] text-night-muted">روی انگشت‌ها بروید یا ضربه بزنید.</p>
              </div>
            )}
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-[rgba(238,242,247,0.1)] pt-3">
              <button
                type="button"
                className="tf-step"
                onClick={() => step(-1)}
                aria-label="مهارت قبلی"
              >
                مهارت قبلی
              </button>
              <button
                type="button"
                className="tf-step"
                onClick={() => step(1)}
                aria-label="مهارت بعدی"
              >
                مهارت بعدی
              </button>
            </div>
          </aside>
        </div>

      </div>

      {/* Mobile detail sheet */}
      {sheetOpen && active ? (
        <div className="tf-sheet-wrap min-[1200px]:hidden" role="dialog" aria-modal="true" aria-labelledby="tf-sheet-title">
          <button
            type="button"
            className="tf-sheet-backdrop"
            aria-label="بستن جزئیات مهارت"
            onClick={() => setSheetOpen(false)}
          />
          <div ref={sheetRef} tabIndex={-1} className="tf-sheet">
            <div className="flex items-center justify-between gap-3 border-b border-[rgba(238,242,247,0.12)] pb-3">
              <span id="tf-sheet-title" className="text-[13px] font-semibold text-paper-50">
                جزئیات مهارت
              </span>
              <div className="flex items-center gap-1.5">
                <button type="button" className="tf-step" onClick={() => step(-1)} aria-label="مهارت قبلی">
                  قبلی
                </button>
                <button type="button" className="tf-step" onClick={() => step(1)} aria-label="مهارت بعدی">
                  بعدی
                </button>
                <button
                  type="button"
                  className="tf-close"
                  onClick={() => setSheetOpen(false)}
                  aria-label="بستن"
                >
                  <X size={18} strokeWidth={1.6} />
                </button>
              </div>
            </div>
            <div key={active.id} className="tf-panel-body mt-3 overflow-y-auto">
              {renderDetails(active)}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
