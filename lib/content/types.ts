/**
 * Everything the site editor at /configuration can change.
 *
 * Defaults live in ./defaults.ts. Saved edits are stored as a diff against
 * them in content/site-content.json, so adding a field here shows up for the
 * team without wiping anything already saved.
 */

export interface LinkContent {
  label: string;
  href: string;
}

export interface TextItem {
  id: string;
  title: string;
  body: string;
}

export interface SiteInfo {
  name: string;
  tagline: string;
  metaDescription: string;
  email: string;
  location: string;
  hoursDays: string;
  hoursTime: string;
  hoursShort: string;
  replyTime: string;
  /** Small status line in the header and hero, e.g. "Booking projects for January". */
  availability: string;
}

export interface PricingContent {
  setup: number;
  monthly: number;
  deposit: number;
  note: string;
  included: string[];
  monthlyIncluded: string[];
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: LinkContent;
  secondaryCta: LinkContent;
  showcaseTitle: string;
  showcaseSteps: TextItem[];
  offerTitle: string;
  offerIntro: string;
  offerPoints: TextItem[];
  ctaTitle: string;
  ctaBody: string;
  ctaButton: LinkContent;
}

export interface ServiceItem {
  id: string;
  name: string;
  summary: string;
  bullets: string[];
}

export interface ServicesContent {
  title: string;
  intro: string;
  items: ServiceItem[];
  addOnsTitle: string;
  addOns: TextItem[];
}

export interface ProcessStep {
  id: string;
  title: string;
  duration: string;
  body: string;
  deliverables: string[];
}

export interface ProcessContent {
  title: string;
  intro: string;
  steps: ProcessStep[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PricingPageContent {
  title: string;
  intro: string;
  monthlyTitle: string;
  customTitle: string;
  customCards: TextItem[];
  faqTitle: string;
  faqs: FaqItem[];
}

export interface Project {
  id: string;
  name: string;
  category: string;
  location: string;
  year: string;
  url: string;
  summary: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  highlights: string[];
}

export interface WorkContent {
  title: string;
  intro: string;
  projects: Project[];
  ctaTitle: string;
  ctaBody: string;
}

export interface Founder {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo: string;
}

export interface AboutContent {
  title: string;
  intro: string;
  story: string[];
  teamTitle: string;
  founders: Founder[];
  valuesTitle: string;
  values: TextItem[];
}

export interface ContactContent {
  title: string;
  intro: string;
  promptsTitle: string;
  prompts: string[];
}

export interface SiteContent {
  site: SiteInfo;
  pricing: PricingContent;
  home: HomeContent;
  services: ServicesContent;
  process: ProcessContent;
  pricingPage: PricingPageContent;
  work: WorkContent;
  about: AboutContent;
  contact: ContactContent;
}

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[]
    ? U[]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

export type ContentOverrides = DeepPartial<SiteContent>;

export interface StorageStatus {
  mode: "github" | "disk";
  writable: boolean;
  error: string | null;
  /** True when a save becomes visible through the deploy its commit triggers. */
  publishesViaDeploy: boolean;
}
