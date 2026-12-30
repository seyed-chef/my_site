export type SkillLevel = "hands-on" | "familiar" | "learning" | "unconfirmed";

export type ProjectVisibility = "public" | "draft";

export interface ProjectSection {
  heading: string;
  body: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  kind: string;
  category: string;
  summary: string;
  year: string;
  status: string;
  visibility: ProjectVisibility;
  featured: boolean;
  needsConfirmation: boolean;
  role: string;
  goal: string;
  problem: string;
  solution: string;
  architecture: string;
  designNotes: string;
  features: string[];
  tech: string[];
  sections: ProjectSection[];
  liveUrl: string;
  repoUrl: string;
  visual: string;
  sort: number;
  createdAt: string;
  updatedAt: string;
}

export type SkillHand = "technical" | "creative";

export interface Skill {
  id: number;
  name: string;
  nameEn: string;
  category: string;
  level: SkillLevel;
  description: string;
  usage: string;
  icon: string;
  relatedProject: string;
  relatedProjects: string[];
  tools: string[];
  hand: SkillHand | "";
  /** 1 = thumb, 2 = index, 3 = middle, 4 = ring, 5 = pinky; 0 = not placed. */
  finger: number;
  /** Fingertip artwork key (see skillArtOptions), or "auto". */
  art: string;
  needsConfirmation: boolean;
  active: boolean;
  sort: number;
}

export interface Experience {
  id: number;
  title: string;
  field: string;
  period: string;
  type: string;
  description: string;
  role: string;
  problem: string;
  tech: string[];
  relatedProject: string;
  needsConfirmation: boolean;
  sort: number;
}

export interface Service {
  id: number;
  slug: string;
  title: string;
  icon: string;
  summary: string;
  problem: string;
  audience: string;
  deliverable: string;
  steps: string[];
  active: boolean;
  sort: number;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface BudgetOption {
  id: string;
  label: string;
}

export interface SiteSettings {
  brandFa: string;
  brandEn: string;
  studioFa: string;
  roleFa: string;
  roleEn: string;
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  workTitle: string;
  servicesTitle: string;
  skillsTitle: string;
  processTitle: string;
  studioTitle: string;
  studioLead: string;
  ctaTitle: string;
  ctaLead: string;
  availability: string;
  contactEmail: string;
  phone: string;
  location: string;
  socials: {
    github: string;
    linkedin: string;
    instagram: string;
    telegram: string;
    x: string;
  };
  aboutLead: string;
  aboutBody: string;
  aboutPrinciples: string;
  contactIntro: string;
  budgets: BudgetOption[];
  timelines: string[];
  seoTitle: string;
  seoDescription: string;
  siteUrl: string;
  processSteps: ProcessStep[];
}

export type OrderStatus =
  | "new"
  | "reviewing"
  | "approved"
  | "in_progress"
  | "done"
  | "archived";

export interface CustomPaletteChoice {
  bg: string;
  surface: string;
  text: string;
  accent: string;
}

export interface OrderStyleChoice {
  styleId: string;
  paletteId: string;
  fontId: string;
  motionId: string;
  /** Exact colours chosen in the studio, when paletteId is "custom" */
  customPalette: CustomPaletteChoice | null;
  /** Corner radius chosen in the studio (null = use the style default) */
  radiusOverride: number | null;
  /** Layout density chosen in the studio (null = use the style default) */
  densityOverride: "airy" | "regular" | "compact" | null;
  /** Free-text colours the customer likes, e.g. "سبز جنگلی و کرم" */
  customColors: string;
  /** Chips of artistic directions the customer wants */
  artisticDetails: string[];
  /** Free-text artistic notes */
  artisticNote: string;
}

export type InfrastructureChoice = "have" | "need" | "unknown" | "";

export interface OrderInfrastructure {
  domain: InfrastructureChoice;
  hosting: InfrastructureChoice;
  email: InfrastructureChoice;
  notes: string;
}

export interface OrderReference {
  url: string;
  note: string;
}

export interface OrderData {
  service: string;
  projectType: string;
  goal: string;
  business: {
    brandName: string;
    field: string;
    description: string;
    audience: string;
    market: string;
    competitors: string;
  };
  style: OrderStyleChoice;
  infrastructure: OrderInfrastructure;
  pages: string[];
  customPages: string[];
  features: string[];
  customFeatures: string[];
  content: {
    hasLogo: boolean;
    hasImages: boolean;
    hasTexts: boolean;
    hasPortfolio: boolean;
    hasVideo: boolean;
    hasReferences: boolean;
    notes: string;
  };
  references: OrderReference[];
  budget: string;
  timeline: string;
  contact: {
    name: string;
    email: string;
    phone: string;
    preferred: string;
    note: string;
  };
}

export interface OrderFileRecord {
  id: string;
  orderId: string | null;
  originalName: string;
  storedName: string;
  mime: string;
  size: number;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  data: OrderData;
  status: OrderStatus;
  notes: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPromptRecord {
  id: number;
  orderId: string;
  version: number;
  content: string;
  createdAt: string;
}

export interface MessageRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  body: string;
  read: boolean;
  createdAt: string;
}
