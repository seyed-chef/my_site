import { displayFontClassName } from "@/lib/display-fonts";

/* Adds the studio display fonts only on /start (the order form shows a live preview). */
export default function StartLayout({ children }: { children: React.ReactNode }) {
  return <div className={displayFontClassName}>{children}</div>;
}
