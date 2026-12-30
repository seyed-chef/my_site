import { z } from "zod";
import { toEnDigits } from "./utils";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const orderStatusSchema = z.enum([
  "new",
  "reviewing",
  "approved",
  "in_progress",
  "done",
  "archived",
]);

const shortText = z.string().trim().max(200);
const longText = z.string().trim().max(3000);

export const orderDataSchema = z.object({
  service: z.string().trim().max(150).default(""),
  projectType: z.string().trim().min(1, "نوع پروژه را انتخاب کنید").max(80),
  goal: z.string().trim().min(1, "هدف پروژه را انتخاب کنید").max(80),
  business: z.object({
    brandName: shortText,
    field: shortText,
    description: longText,
    audience: longText,
    market: shortText,
    competitors: longText,
  }),
  style: z.object({
    styleId: z.string().trim().min(1).max(40),
    paletteId: z.string().trim().min(1).max(40),
    fontId: z.string().trim().min(1).max(40),
    motionId: z.string().trim().min(1).max(40),
    customPalette: z
      .object({
        bg: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        surface: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        text: z.string().regex(/^#[0-9a-fA-F]{6}$/),
        accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      })
      .nullable()
      .default(null),
    radiusOverride: z.number().int().min(0).max(32).nullable().default(null),
    densityOverride: z.enum(["airy", "regular", "compact"]).nullable().default(null),
    customColors: z.string().trim().max(300).default(""),
    artisticDetails: z.array(z.string().trim().min(1).max(60)).max(8).default([]),
    artisticNote: z.string().trim().max(1200).default(""),
  }),
  infrastructure: z
    .object({
      domain: z.enum(["have", "need", "unknown", ""]),
      hosting: z.enum(["have", "need", "unknown", ""]),
      email: z.enum(["have", "need", "unknown", ""]),
      notes: z.string().trim().max(1000).default(""),
    })
    .default({ domain: "", hosting: "", email: "", notes: "" }),
  pages: z.array(z.string().trim().min(1).max(80)).max(40),
  customPages: z.array(z.string().trim().min(1).max(120)).max(20),
  features: z.array(z.string().trim().min(1).max(80)).max(40),
  customFeatures: z.array(z.string().trim().min(1).max(200)).max(20),
  content: z.object({
    hasLogo: z.boolean(),
    hasImages: z.boolean(),
    hasTexts: z.boolean(),
    hasPortfolio: z.boolean(),
    hasVideo: z.boolean(),
    hasReferences: z.boolean(),
    notes: longText,
  }),
  references: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .max(500)
          .refine(
            (v) => v === "" || /^(https?:\/\/|www\.)[^\s]+$/i.test(v),
            "نشانی نمونه باید با http یا https شروع شود",
          ),
        note: z.string().trim().max(600),
      }),
    )
    .max(10),
  budget: z.string().trim().min(1, "محدوده بودجه را انتخاب کنید").max(120),
  timeline: z.string().trim().min(1, "زمان‌بندی را انتخاب کنید").max(120),
  contact: z
    .object({
      name: z.string().trim().min(2, "نام را وارد کنید").max(100),
      email: z.string().trim().max(200).default(""),
      phone: z.preprocess(
        (v) => (typeof v === "string" ? toEnDigits(v) : ""),
        z
          .string()
          .trim()
          .max(30)
          .regex(/^[0-9+\-()\s]*$/, "شماره تماس معتبر وارد کنید"),
      ),
      preferred: z.string().trim().min(1, "روش ارتباط را انتخاب کنید").max(40),
      note: longText,
    })
    .superRefine((contact, ctx) => {
      const wantsEmail = contact.preferred === "ایمیل";
      if (contact.email) {
        if (!emailPattern.test(contact.email)) {
          ctx.addIssue({ code: "custom", path: ["email"], message: "ایمیل معتبر وارد کنید" });
        }
      } else if (wantsEmail) {
        ctx.addIssue({ code: "custom", path: ["email"], message: "ایمیل معتبر وارد کنید" });
      }
      const hasPhone = contact.phone.replace(/\s/g, "").length >= 6;
      if (!hasPhone && !wantsEmail) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: "شماره تماس معتبر وارد کنید",
        });
      }
    }),
});

export const orderSubmissionSchema = z.object({
  data: orderDataSchema,
  fileIds: z
    .array(z.string().regex(/^[a-f0-9-]{36}$/i))
    .max(6, "حداکثر ۶ فایل مجاز است")
    .optional(),
});

export const orderUpdateSchema = z.object({
  status: orderStatusSchema.optional(),
  notes: z.string().max(5000).optional(),
});

/* Contact form and the short "quick request" both post here. A valid email or
 * a valid phone number is enough to reply, so Instagram customers without a
 * work email can still send a request. */
export const messageSchema = z
  .object({
    name: z.string().trim().min(2, "نام را وارد کنید").max(100),
    email: z
      .string()
      .trim()
      .max(200)
      .refine((v) => v === "" || emailPattern.test(v), "ایمیل معتبر وارد کنید"),
    phone: z.preprocess(
      (v) => (typeof v === "string" ? toEnDigits(v) : ""),
      z
        .string()
        .trim()
        .max(30)
        .regex(/^[0-9+\-()\s]*$/, "شماره تماس معتبر وارد کنید"),
    ),
    subject: z.string().trim().max(200).default(""),
    body: z.string().trim().min(10, "متن پیام حداقل ۱۰ کاراکتر باشد").max(4000),
    /* Honeypot: hidden field real visitors never fill. */
    website: z.string().max(200).optional(),
  })
  .superRefine((msg, ctx) => {
    const hasPhone = msg.phone.replace(/\s/g, "").length >= 6;
    if (!msg.email && !hasPhone) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "شماره تماس یا ایمیل را وارد کنید",
      });
    }
  });

export const projectInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "نشانی فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد"),
  title: z.string().trim().min(2).max(200),
  kind: z.string().trim().max(100).default(""),
  category: z.string().trim().min(1).max(40),
  summary: z.string().trim().max(1000).default(""),
  year: z.string().trim().max(20).default(""),
  status: z.string().trim().max(40).default("منتشرشده"),
  visibility: z.enum(["public", "draft"]).default("draft"),
  featured: z.boolean().default(false),
  needsConfirmation: z.boolean().default(true),
  role: z.string().trim().max(500).default(""),
  goal: z.string().trim().max(4000).default(""),
  problem: z.string().trim().max(4000).default(""),
  solution: z.string().trim().max(4000).default(""),
  architecture: z.string().trim().max(6000).default(""),
  designNotes: z.string().trim().max(4000).default(""),
  features: z.array(z.string().trim().max(300)).max(40).default([]),
  tech: z.array(z.string().trim().max(60)).max(30).default([]),
  sections: z
    .array(z.object({ heading: z.string().trim().max(200), body: z.string().trim().max(4000) }))
    .max(20)
    .default([]),
  liveUrl: z.string().trim().max(500).default(""),
  repoUrl: z.string().trim().max(500).default(""),
  visual: z.enum(["portfolio", "studio", "order"]).default("portfolio"),
  sort: z.number().int().min(0).max(999).default(0),
});

const skillLevelSchema = z.enum(["hands-on", "familiar", "learning", "unconfirmed"]);

export const skillInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameEn: z.string().trim().max(100).default(""),
  category: z.string().trim().min(1).max(40),
  level: skillLevelSchema.default("familiar"),
  description: z.string().trim().max(600).default(""),
  usage: z.string().trim().max(600).default(""),
  icon: z.string().trim().max(60).default("Code2"),
  relatedProject: z.string().trim().max(100).default(""),
  relatedProjects: z.array(z.string().trim().max(100)).max(6).default([]),
  tools: z.array(z.string().trim().max(60)).max(10).default([]),
  hand: z.enum(["technical", "creative", ""]).default(""),
  finger: z.number().int().min(0).max(5).default(0),
  art: z.string().trim().max(30).default("auto"),
  needsConfirmation: z.boolean().default(false),
  active: z.boolean().default(true),
  sort: z.number().int().min(0).max(999).default(0),
});

export const experienceInputSchema = z.object({
  title: z.string().trim().min(2).max(200),
  field: z.string().trim().max(150).default(""),
  period: z.string().trim().max(60).default(""),
  type: z.string().trim().max(60).default(""),
  description: z.string().trim().max(3000).default(""),
  role: z.string().trim().max(600).default(""),
  problem: z.string().trim().max(1500).default(""),
  tech: z.array(z.string().trim().max(60)).max(20).default([]),
  relatedProject: z.string().trim().max(100).default(""),
  needsConfirmation: z.boolean().default(false),
  sort: z.number().int().min(0).max(999).default(0),
});

export const serviceInputSchema = z.object({
  slug: z.string().trim().max(80).default(""),
  title: z.string().trim().min(2).max(150),
  icon: z.string().trim().max(60).default("LayoutTemplate"),
  summary: z.string().trim().max(600).default(""),
  problem: z.string().trim().max(1000).default(""),
  audience: z.string().trim().max(600).default(""),
  deliverable: z.string().trim().max(1000).default(""),
  steps: z.array(z.string().trim().max(200)).max(12).default([]),
  active: z.boolean().default(true),
  sort: z.number().int().min(0).max(999).default(0),
});

export const settingsSchema = z.object({
  brandFa: z.string().trim().min(1).max(100),
  brandEn: z.string().trim().max(100),
  studioFa: z.string().trim().max(120),
  roleFa: z.string().trim().max(150),
  roleEn: z.string().trim().max(150),
  heroEyebrow: z.string().trim().max(150),
  heroTitle: z.string().trim().max(300),
  heroLead: z.string().trim().max(1000),
  workTitle: z.string().trim().max(200).default(""),
  servicesTitle: z.string().trim().max(200).default(""),
  skillsTitle: z.string().trim().max(200).default(""),
  processTitle: z.string().trim().max(200).default(""),
  studioTitle: z.string().trim().max(200).default(""),
  studioLead: z.string().trim().max(1000).default(""),
  ctaTitle: z.string().trim().max(300).default(""),
  ctaLead: z.string().trim().max(1000).default(""),
  availability: z.string().trim().max(100),
  contactEmail: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "ایمیل معتبر وارد کنید"),
  phone: z.string().trim().max(40),
  location: z.string().trim().max(100),
  socials: z.object({
    github: z.string().trim().max(300),
    linkedin: z.string().trim().max(300),
    instagram: z.string().trim().max(300),
    telegram: z.string().trim().max(300),
    x: z.string().trim().max(300),
  }),
  aboutLead: z.string().trim().max(1000),
  aboutBody: z.string().trim().max(6000),
  aboutPrinciples: z.string().trim().max(3000),
  contactIntro: z.string().trim().max(2000),
  budgets: z.array(z.object({ id: z.string().trim().min(1).max(60), label: z.string().trim().min(1).max(120) })).max(12),
  timelines: z.array(z.string().trim().min(1).max(120)).max(12),
  seoTitle: z.string().trim().max(200),
  seoDescription: z.string().trim().max(400),
  siteUrl: z.string().trim().max(300),
  processSteps: z
    .array(z.object({ title: z.string().trim().min(1).max(150), description: z.string().trim().max(800) }))
    .max(12),
});

const PERSIAN_DEFAULT_ERROR = "اطلاعات ارسالی کامل یا معتبر نیست. صفحه را تازه کنید و دوباره تلاش کنید.";

export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return PERSIAN_DEFAULT_ERROR;
  // Zod's built-in messages are English and technical; show a clear Persian one.
  return /[\u0600-\u06FF]/.test(issue.message) ? issue.message : PERSIAN_DEFAULT_ERROR;
}
