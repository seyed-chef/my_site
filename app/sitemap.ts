import type { MetadataRoute } from "next";
import { getSettings, listPublicProjects } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const settings = getSettings();
  const base = (process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl || "http://127.0.0.1:3000").replace(/\/$/, "");
  const now = new Date();

  const staticPaths = [
    "",
    "/about",
    "/skills",
    "/projects",
    "/services",
    "/process",
    "/studio",
    "/start",
    "/contact",
  ];

  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: (path === "" ? "weekly" : "monthly") as "weekly" | "monthly",
      priority: path === "" ? 1 : path === "/projects" || path === "/start" ? 0.9 : 0.7,
    })),
    ...listPublicProjects().map((p) => ({
      url: `${base}/projects/${p.slug}`,
      lastModified: new Date(p.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
