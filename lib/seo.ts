import type { Metadata } from "next";

/**
 * Per-page metadata: its own canonical URL and matching Open Graph/Twitter
 * tags, so every page shares as itself instead of sharing the home page.
 */
export function pageMetadata({
  title,
  description,
  path,
  ogTitle,
  type = "website",
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}): Metadata {
  const shareTitle = ogTitle ?? title;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "fa_IR",
      title: shareTitle,
      description,
      url: path,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: shareTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: ["/og.png"],
    },
  };
}
