import type {
  CustomPaletteChoice,
  InfrastructureChoice,
  OrderData,
  OrderInfrastructure,
} from "./types";

const infrastructureDefaults: OrderInfrastructure = {
  domain: "",
  hosting: "",
  email: "",
  notes: "",
};

function asChoice(value: unknown): InfrastructureChoice {
  return value === "have" || value === "need" || value === "unknown" ? value : "";
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function asHex(value: unknown): string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : "";
}

function asDensity(value: unknown): OrderData["style"]["densityOverride"] {
  return value === "airy" || value === "regular" || value === "compact" ? value : null;
}

function asRadius(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(32, Math.max(0, Math.round(value)))
    : null;
}

function asCustomPalette(value: unknown): CustomPaletteChoice | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const bg = asHex(raw.bg);
  const surface = asHex(raw.surface);
  const text = asHex(raw.text);
  const accent = asHex(raw.accent);
  return bg && surface && text && accent ? { bg, surface, text, accent } : null;
}

/**
 * Fills in the fields added to the order form after some orders were already
 * saved. Older rows keep working instead of showing `undefined` in the admin.
 */
export function normalizeOrderData(raw: unknown): OrderData {
  const value = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const business = (value.business ?? {}) as Record<string, unknown>;
  const style = (value.style ?? {}) as Record<string, unknown>;
  const content = (value.content ?? {}) as Record<string, unknown>;
  const contact = (value.contact ?? {}) as Record<string, unknown>;
  const infrastructure = (value.infrastructure ?? {}) as Record<string, unknown>;

  return {
    service: asString(value.service),
    projectType: asString(value.projectType),
    goal: asString(value.goal),
    business: {
      brandName: asString(business.brandName),
      field: asString(business.field),
      description: asString(business.description),
      audience: asString(business.audience),
      market: asString(business.market),
      competitors: asString(business.competitors),
    },
    style: {
      styleId: asString(style.styleId) || "futuristic",
      paletteId: asString(style.paletteId) || "midnight-premium",
      fontId: asString(style.fontId) || "vazir",
      motionId: asString(style.motionId) || "balanced",
      customPalette: asCustomPalette(style.customPalette),
      radiusOverride: asRadius(style.radiusOverride),
      densityOverride: asDensity(style.densityOverride),
      customColors: asString(style.customColors),
      artisticDetails: asStringList(style.artisticDetails),
      artisticNote: asString(style.artisticNote),
    },
    infrastructure: {
      domain: asChoice(infrastructure.domain) || infrastructureDefaults.domain,
      hosting: asChoice(infrastructure.hosting) || infrastructureDefaults.hosting,
      email: asChoice(infrastructure.email) || infrastructureDefaults.email,
      notes: asString(infrastructure.notes),
    },
    pages: asStringList(value.pages),
    customPages: asStringList(value.customPages),
    features: asStringList(value.features),
    customFeatures: asStringList(value.customFeatures),
    content: {
      hasLogo: Boolean(content.hasLogo),
      hasImages: Boolean(content.hasImages),
      hasTexts: Boolean(content.hasTexts),
      hasPortfolio: Boolean(content.hasPortfolio),
      hasVideo: Boolean(content.hasVideo),
      hasReferences: Boolean(content.hasReferences),
      notes: asString(content.notes),
    },
    references: Array.isArray(value.references)
      ? (value.references as Record<string, unknown>[]).map((r) => ({
          url: asString(r?.url),
          note: asString(r?.note),
        }))
      : [],
    budget: asString(value.budget),
    timeline: asString(value.timeline),
    contact: {
      name: asString(contact.name),
      email: asString(contact.email),
      phone: asString(contact.phone),
      preferred: asString(contact.preferred),
      note: asString(contact.note),
    },
  };
}
