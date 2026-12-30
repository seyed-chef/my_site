import type { Metadata } from "next";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { getSettings, listPublicServices } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl || "http://127.0.0.1:3010";
  return {
    metadataBase: new URL(base),
    title: {
      default: settings.seoTitle || settings.brandFa,
      template: `%s | ${settings.brandFa}`,
    },
    description: settings.seoDescription,
    /* No site-wide canonical here: each page sets its own canonical URL. */
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: settings.brandFa,
      title: settings.seoTitle || settings.brandFa,
      description: settings.seoDescription,
      images: [
        { url: "/og.png", width: 1200, height: 630, alt: settings.brandFa },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle || settings.brandFa,
      description: settings.seoDescription,
      images: ["/og.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = getSettings();
  const services = listPublicServices();
  const base = process.env.NEXT_PUBLIC_SITE_URL || settings.siteUrl || "http://127.0.0.1:3000";

  const socialUrls = Object.values(settings.socials).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.brandFa,
    alternateName: settings.brandEn,
    jobTitle: settings.roleFa,
    description: settings.seoDescription,
    url: base,
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(socialUrls.length ? { sameAs: socialUrls } : {}),
    knowsAbout: ["Web Development", "UI Design", "Next.js", "React", "TypeScript"],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        رفتن به محتوای اصلی
      </a>
      <noscript>
        <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <Header
        brandFa={settings.brandFa}
        brandEn={settings.brandEn}
        studioFa={settings.studioFa}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} services={services} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
