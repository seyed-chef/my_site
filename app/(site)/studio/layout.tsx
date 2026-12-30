import { displayFontClassName } from "@/lib/display-fonts";

/* Adds the studio display fonts only on /studio. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className={displayFontClassName}>{children}</div>;
}
