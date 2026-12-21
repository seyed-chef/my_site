"use client";

import type { ReactNode } from "react";

/**
 * Ten distinct fingertip artworks. Each skill on the hand maps to one kind
 * through the `art` field; every kind has its own shape language and motion.
 * Animations are driven by CSS in globals.css and stop with reduced motion.
 */
export type ArtKind =
  | "code"
  | "interface"
  | "route"
  | "network"
  | "data"
  | "prompt"
  | "canvas"
  | "tokens"
  | "devices"
  | "motion"
  | "atom"
  | "layout";

const KINDS: ArtKind[] = [
  "code",
  "interface",
  "route",
  "network",
  "data",
  "prompt",
  "canvas",
  "tokens",
  "devices",
  "motion",
  "atom",
  "layout",
];

/** Exact artwork per known skill, so each finger matches its skill. */
const ART_BY_SKILL: Record<string, ArtKind> = {
  "HTML & CSS": "layout",
  JavaScript: "code",
  TypeScript: "code",
  React: "atom",
  "Next.js & API Design": "route",
  "Tailwind CSS": "tokens",
  "UI Design": "canvas",
  "Responsive Design": "devices",
  "Node.js": "network",
  "API Design": "route",
  "Zod Validation": "data",
  "Auth & Sessions": "network",
  SQLite: "data",
  SQL: "data",
  Git: "network",
  GitHub: "network",
  "Prompt Engineering": "prompt",
  "AI API Integration": "prompt",
  "Automation & Scripting": "code",
  "Custom Web Tools": "canvas",
  Python: "code",
  "Technical SEO": "prompt",
  "Micro-interactions": "motion",
};

export function isArtKind(value: string): value is ArtKind {
  return (KINDS as string[]).includes(value);
}

/** Fallback art for admins who leave the field on "auto". */
export function artForSkill(art: string, category: string, skillName = ""): ArtKind {
  if (isArtKind(art)) return art;
  const bySkill = ART_BY_SKILL[skillName];
  if (bySkill) return bySkill;
  switch (category) {
    case "frontend":
      return "interface";
    case "backend":
      return "network";
    case "database":
      return "data";
    case "ai":
      return "prompt";
    case "programming":
      return "code";
    case "other":
      return "motion";
    default:
      return "route";
  }
}

export default function FingertipArt({ kind }: { kind: ArtKind }) {
  const body: Record<ArtKind, ReactNode> = {
    code: (
      <>
        <path className="fa-stroke fa-brace" d="M36 34c-7 0-7 8-7 12v8c0 5-3 6-6 6 3 0 6 1 6 6v8c0 4 0 12 7 12" />
        <path className="fa-stroke fa-brace" d="M84 34c7 0 7 8 7 12v8c0 5 3 6 6 6-3 0-6 1-6 6v8c0 4 0 12-7 12" />
        <rect className="fa-bar fa-accent" x="51" y="46" width="22" height="4" rx="2" />
        <rect className="fa-bar fa-silver" x="46" y="58" width="32" height="4" rx="2" />
        <rect className="fa-bar fa-clay" x="54" y="70" width="18" height="4" rx="2" />
        <rect className="fa-bar fa-silver" x="48" y="82" width="26" height="4" rx="2" />
      </>
    ),
    interface: (
      <>
        <rect className="fa-panel fa-silver" x="24" y="34" width="52" height="38" rx="6" />
        <rect className="fa-panel fa-accent fa-lift" x="40" y="48" width="54" height="40" rx="6" />
        <rect className="fa-fill fa-accent" x="47" y="55" width="18" height="4" rx="2" />
        <rect className="fa-fill fa-silver" x="47" y="65" width="30" height="3" rx="1.5" />
        <rect className="fa-fill fa-silver" x="47" y="73" width="22" height="3" rx="1.5" />
        <circle className="fa-fill fa-clay" cx="58" cy="63" r="0" />
        <path className="fa-fill fa-clay fa-pointer" d="M84 84l4 12 3-5 5-1z" />
      </>
    ),
    route: (
      <>
        <path className="fa-stroke fa-draw" d="M60 30v14M32 62V50h56v12M60 44v18" />
        <circle className="fa-node fa-accent" cx="60" cy="28" r="6" />
        <circle className="fa-node fa-silver" cx="32" cy="68" r="6" />
        <circle className="fa-node fa-silver" cx="60" cy="68" r="6" />
        <circle className="fa-node fa-clay" cx="88" cy="68" r="6" />
        <rect className="fa-fill fa-silver fa-pop" x="52" y="82" width="16" height="12" rx="2" />
      </>
    ),
    network: (
      <>
        <path className="fa-stroke fa-draw" d="M60 58L34 38M60 58l26-20M60 58L30 82M60 58l34 20M60 58V92" />
        <circle className="fa-node fa-accent fa-pulse" cx="60" cy="58" r="10" />
        <circle className="fa-node fa-silver" cx="34" cy="38" r="6" />
        <circle className="fa-node fa-clay" cx="86" cy="38" r="6" />
        <circle className="fa-node fa-silver" cx="30" cy="82" r="6" />
        <circle className="fa-node fa-silver" cx="94" cy="78" r="6" />
        <circle className="fa-node fa-accent" cx="60" cy="92" r="5" />
        <circle className="fa-fill fa-clay fa-packet" cx="60" cy="58" r="3" />
      </>
    ),
    data: (
      <>
        <ellipse className="fa-panel fa-silver" cx="60" cy="84" rx="30" ry="10" />
        <ellipse className="fa-panel fa-silver" cx="60" cy="66" rx="30" ry="10" />
        <ellipse className="fa-panel fa-accent fa-lift" cx="60" cy="48" rx="30" ry="10" />
        <path className="fa-stroke fa-draw" d="M44 48h32M48 58h24M44 74h32" />
        <circle className="fa-fill fa-clay fa-pop" cx="40" cy="48" r="3" />
        <circle className="fa-fill fa-silver fa-pop" cx="78" cy="48" r="3" />
        <circle className="fa-fill fa-accent fa-pop" cx="60" cy="66" r="3" />
      </>
    ),
    prompt: (
      <>
        <rect className="fa-bar fa-silver" x="16" y="40" width="26" height="4" rx="2" />
        <rect className="fa-bar fa-silver" x="16" y="52" width="20" height="4" rx="2" />
        <rect className="fa-bar fa-silver" x="16" y="64" width="28" height="4" rx="2" />
        <rect className="fa-bar fa-silver" x="16" y="76" width="16" height="4" rx="2" />
        <path className="fa-stroke fa-accent fa-draw" d="M54 60h12M62 55l6 5-6 5" />
        <rect className="fa-panel fa-accent fa-lift" x="78" y="38" width="16" height="16" rx="4" />
        <rect className="fa-panel fa-silver fa-pop" x="78" y="60" width="16" height="16" rx="4" />
        <path className="fa-fill fa-clay fa-spark" d="M96 22l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
      </>
    ),
    canvas: (
      <>
        <rect className="fa-stroke fa-silver fa-dash" x="22" y="28" width="76" height="64" rx="6" />
        <rect className="fa-fill fa-accent" x="20" y="26" width="6" height="6" rx="1" />
        <rect className="fa-fill fa-accent" x="94" y="26" width="6" height="6" rx="1" />
        <rect className="fa-fill fa-accent" x="20" y="88" width="6" height="6" rx="1" />
        <rect className="fa-fill fa-accent" x="94" y="88" width="6" height="6" rx="1" />
        <path className="fa-stroke fa-accent fa-draw fa-curve" d="M30 76C44 34 70 86 90 44" />
        <path className="fa-stroke fa-silver" d="M30 76L42 48M90 44L76 62" />
        <circle className="fa-fill fa-clay fa-pulse" cx="30" cy="76" r="4" />
        <circle className="fa-fill fa-silver" cx="90" cy="44" r="4" />
        <circle className="fa-fill fa-silver" cx="42" cy="48" r="3" />
        <circle className="fa-fill fa-silver" cx="76" cy="62" r="3" />
      </>
    ),
    tokens: (
      <>
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2].map((col) => (
            <rect
              key={`${row}-${col}`}
              className={`fa-chip ${
                (row + col) % 5 === 0
                  ? "fa-accent"
                  : (row + col) % 5 === 2
                    ? "fa-clay"
                    : "fa-silver"
              } ${row === 3 && col === 1 ? "fa-lift" : ""}`}
              x={28 + col * 24}
              y={28 + row * 18}
              width="18"
              height="13"
              rx="4"
            />
          )),
        )}
        <path className="fa-stroke fa-draw" d="M28 100h18M52 100h10M68 100h18" />
      </>
    ),
    devices: (
      <>
        <rect className="fa-panel fa-silver" x="20" y="38" width="56" height="38" rx="5" />
        <path className="fa-stroke fa-silver" d="M42 82h12M48 76v6" />
        <rect className="fa-panel fa-accent fa-lift" x="66" y="46" width="34" height="50" rx="6" />
        <path className="fa-fill fa-silver fa-pop" d="M76 56h14M76 64h10M76 72h14" />
        <rect className="fa-panel fa-clay fa-pop" x="80" y="24" width="22" height="36" rx="5" />
      </>
    ),
    motion: (
      <>
        <path className="fa-stroke fa-accent fa-draw fa-curve" d="M20 84C40 84 38 40 60 40s20 30 40 30" />
        <circle className="fa-fill fa-clay fa-pulse" cx="60" cy="40" r="5" />
        <path className="fa-fill fa-silver fa-pointer" d="M62 60l8 26 5-9 10-2z" />
        <circle className="fa-ring fa-accent fa-ripple" cx="74" cy="84" r="10" />
        <circle className="fa-ring fa-accent fa-ripple fa-delay" cx="74" cy="84" r="10" />
      </>
    ),
    atom: (
      <>
        <ellipse className="fa-stroke fa-silver" cx="60" cy="60" rx="34" ry="14" transform="rotate(30 60 60)" />
        <ellipse className="fa-stroke fa-silver" cx="60" cy="60" rx="34" ry="14" transform="rotate(-30 60 60)" />
        <ellipse className="fa-stroke fa-accent" cx="60" cy="60" rx="14" ry="34" transform="rotate(0 60 60)" />
        <circle className="fa-fill fa-accent fa-pulse" cx="60" cy="60" r="5" />
        <circle className="fa-fill fa-clay fa-pop" cx="87" cy="42" r="4" />
        <circle className="fa-fill fa-silver fa-pop" cx="34" cy="77" r="3" />
      </>
    ),
    layout: (
      <>
        <rect className="fa-panel fa-silver" x="20" y="26" width="80" height="68" rx="6" />
        <rect className="fa-fill fa-accent" x="20" y="26" width="80" height="12" rx="6" />
        <rect className="fa-fill fa-silver" x="28" y="46" width="28" height="40" rx="4" />
        <rect className="fa-fill fa-accent" x="63" y="46" width="29" height="15" rx="4" />
        <rect className="fa-fill fa-clay" x="63" y="67" width="29" height="19" rx="4" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 120 120"
      width="120"
      height="120"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`fa fa-${kind}`}
    >
      {body[kind]}
    </svg>
  );
}
