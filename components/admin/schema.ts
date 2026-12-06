import type { SiteContent } from "@/lib/content/types";

/**
 * What the editor shows for each part of the site. Every key here exists in
 * SiteContent; the server sanitizes whatever comes back, so this file only
 * decides layout and labels.
 */
export type FieldDef =
  | { kind: "text"; key: string; label: string; help?: string; multiline?: boolean; placeholder?: string }
  | { kind: "number"; key: string; label: string; help?: string; prefix?: string }
  | { kind: "link"; key: string; label: string; help?: string }
  | { kind: "image"; key: string; label: string; help?: string }
  | { kind: "strings"; key: string; label: string; itemLabel: string; help?: string; multiline?: boolean }
  | {
      kind: "items";
      key: string;
      label: string;
      itemLabel: string;
      titleKey: string;
      help?: string;
      fields: FieldDef[];
      blank: Record<string, unknown>;
    }
  | { kind: "heading"; label: string; help?: string };

export interface SectionDef {
  key: keyof SiteContent;
  label: string;
  description: string;
  page?: string;
  fields: FieldDef[];
}

const PRICE_TOKENS = "Type {setup}, {monthly}, or {deposit} to insert the current price.";

const textItem = (itemLabel: string, label: string, key: string, help?: string): FieldDef => ({
  kind: "items",
  key,
  label,
  itemLabel,
  titleKey: "title",
  help,
  blank: { id: "", title: "", body: "" },
  fields: [
    { kind: "text", key: "title", label: "Title" },
    { kind: "text", key: "body", label: "Text", multiline: true },
  ],
});

export const SECTIONS: SectionDef[] = [
  {
    key: "home",
    label: "Home page",
    description: "The 3D hero, the device story, what you get, and the closing message.",
    page: "/",
    fields: [
      { kind: "heading", label: "Hero" },
      { kind: "text", key: "heroTitle", label: "Headline", multiline: true },
      { kind: "text", key: "heroSubtitle", label: "Text under the headline", multiline: true, help: PRICE_TOKENS },
      { kind: "link", key: "primaryCta", label: "Main button" },
      { kind: "link", key: "secondaryCta", label: "Second button" },
      { kind: "heading", label: "Laptop and phone story", help: "The first three steps show beside the 3D devices." },
      { kind: "text", key: "showcaseTitle", label: "Heading" },
      textItem("Step", "Steps", "showcaseSteps"),
      { kind: "heading", label: "What you get", help: "The first four points each get an animation." },
      { kind: "text", key: "offerTitle", label: "Heading", multiline: true },
      { kind: "text", key: "offerIntro", label: "Intro", multiline: true },
      textItem("Point", "Points", "offerPoints"),
      { kind: "heading", label: "Closing message" },
      { kind: "text", key: "ctaTitle", label: "Heading", multiline: true },
      { kind: "text", key: "ctaBody", label: "Text", multiline: true },
      { kind: "link", key: "ctaButton", label: "Button" },
    ],
  },
  {
    key: "work",
    label: "Portfolio",
    description: "Client projects shown on the Work page and the home page.",
    page: "/portfolio",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      {
        kind: "items",
        key: "projects",
        label: "Projects",
        itemLabel: "Project",
        titleKey: "name",
        help: "Change the order with the arrows. The first two also appear on the home page.",
        blank: {
          id: "",
          name: "",
          category: "",
          location: "",
          year: "",
          url: "",
          summary: "",
          description: "",
          desktopImage: "",
          mobileImage: "",
          highlights: [],
        },
        fields: [
          { kind: "text", key: "name", label: "Business name" },
          { kind: "text", key: "category", label: "Type of business", placeholder: "Coffee shop" },
          { kind: "text", key: "location", label: "Location", placeholder: "Springfield, Missouri" },
          { kind: "text", key: "year", label: "Year launched" },
          { kind: "text", key: "url", label: "Live website address", placeholder: "https://example.com" },
          { kind: "text", key: "summary", label: "One sentence summary", multiline: true },
          { kind: "text", key: "description", label: "Full description", multiline: true },
          {
            kind: "image",
            key: "desktopImage",
            label: "Desktop screenshot",
            help: "A full-page capture 1440px wide. It scrolls inside the laptop.",
          },
          {
            kind: "image",
            key: "mobileImage",
            label: "Phone screenshot",
            help: "A full-page capture from a phone. It scrolls inside the phone.",
          },
          { kind: "strings", key: "highlights", label: "What we built", itemLabel: "Highlight" },
        ],
      },
      { kind: "heading", label: "Closing message" },
      { kind: "text", key: "ctaTitle", label: "Heading", multiline: true },
      { kind: "text", key: "ctaBody", label: "Text", multiline: true },
    ],
  },
  {
    key: "services",
    label: "Services page",
    description: "What ZAG offers, add-ons, and the monthly plan.",
    page: "/services",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      {
        kind: "items",
        key: "items",
        label: "Services",
        itemLabel: "Service",
        titleKey: "name",
        blank: { id: "", name: "", summary: "", bullets: [] },
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "summary", label: "Summary", multiline: true },
          { kind: "strings", key: "bullets", label: "What's included", itemLabel: "Item" },
        ],
      },
      { kind: "heading", label: "Add-ons" },
      { kind: "text", key: "addOnsTitle", label: "Heading" },
      textItem("Add-on", "Add-ons", "addOns"),
    ],
  },
  {
    key: "process",
    label: "Process page",
    description: "The steps from first email to launch.",
    page: "/process",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      {
        kind: "items",
        key: "steps",
        label: "Steps",
        itemLabel: "Step",
        titleKey: "title",
        blank: { id: "", title: "", duration: "", body: "", deliverables: [] },
        fields: [
          { kind: "text", key: "title", label: "Title" },
          { kind: "text", key: "duration", label: "When", placeholder: "Day 1" },
          { kind: "text", key: "body", label: "Description", multiline: true },
          { kind: "strings", key: "deliverables", label: "What the client gets", itemLabel: "Item" },
        ],
      },
    ],
  },
  {
    key: "pricing",
    label: "Prices",
    description: "The numbers used everywhere on the site and charged at checkout.",
    page: "/pricing",
    fields: [
      {
        kind: "heading",
        label: "Prices",
        help: "Whole dollars. Stripe checkout charges exactly these amounts after the site redeploys.",
      },
      { kind: "number", key: "setup", label: "Setup fee", prefix: "$" },
      { kind: "number", key: "monthly", label: "Monthly plan", prefix: "$" },
      { kind: "number", key: "deposit", label: "Deposit paid up front", prefix: "$", help: "Can't be more than the setup fee." },
      { kind: "text", key: "note", label: "Pricing note", multiline: true },
      { kind: "strings", key: "included", label: "Included in the setup", itemLabel: "Item" },
      { kind: "strings", key: "monthlyIncluded", label: "Covered by the monthly plan", itemLabel: "Item" },
    ],
  },
  {
    key: "pricingPage",
    label: "Pricing page",
    description: "Headlines, custom quote cards, and the FAQ.",
    page: "/pricing",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true, help: PRICE_TOKENS },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      { kind: "text", key: "monthlyTitle", label: "Monthly plan heading" },
      { kind: "text", key: "customTitle", label: "Custom quotes heading" },
      textItem("Card", "Custom quote cards", "customCards"),
      { kind: "text", key: "faqTitle", label: "FAQ heading" },
      {
        kind: "items",
        key: "faqs",
        label: "Questions",
        itemLabel: "Question",
        titleKey: "question",
        help: PRICE_TOKENS,
        blank: { id: "", question: "", answer: "" },
        fields: [
          { kind: "text", key: "question", label: "Question" },
          { kind: "text", key: "answer", label: "Answer", multiline: true },
        ],
      },
    ],
  },
  {
    key: "about",
    label: "About page",
    description: "Your story, the team, and what you stand for.",
    page: "/about",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      { kind: "strings", key: "story", label: "Story paragraphs", itemLabel: "Paragraph", multiline: true },
      { kind: "heading", label: "Team" },
      { kind: "text", key: "teamTitle", label: "Heading" },
      {
        kind: "items",
        key: "founders",
        label: "People",
        itemLabel: "Person",
        titleKey: "name",
        blank: { id: "", name: "", role: "", bio: "", photo: "" },
        fields: [
          { kind: "text", key: "name", label: "Name" },
          { kind: "text", key: "role", label: "Role" },
          { kind: "text", key: "bio", label: "Bio", multiline: true },
          { kind: "image", key: "photo", label: "Photo", help: "Optional. Without a photo, initials are shown." },
        ],
      },
      { kind: "heading", label: "Values" },
      { kind: "text", key: "valuesTitle", label: "Heading" },
      textItem("Value", "Values", "values"),
    ],
  },
  {
    key: "contact",
    label: "Contact page",
    description: "The text beside the contact form.",
    page: "/contact",
    fields: [
      { kind: "text", key: "title", label: "Page headline", multiline: true },
      { kind: "text", key: "intro", label: "Intro", multiline: true },
      { kind: "text", key: "promptsTitle", label: "Prompts heading" },
      { kind: "strings", key: "prompts", label: "Prompts", itemLabel: "Prompt" },
    ],
  },
  {
    key: "site",
    label: "Business info",
    description: "Name, contact details, and hours used across the site.",
    fields: [
      { kind: "text", key: "name", label: "Business name" },
      { kind: "text", key: "tagline", label: "Tagline", help: "Shown in browser tabs and search results." },
      { kind: "text", key: "metaDescription", label: "Search description", multiline: true, help: PRICE_TOKENS },
      { kind: "text", key: "availability", label: "Status line", help: "Shown with the orange dot in the menu and hero." },
      { kind: "text", key: "email", label: "Email" },
      { kind: "text", key: "location", label: "Location" },
      { kind: "text", key: "hoursDays", label: "Days open" },
      { kind: "text", key: "hoursTime", label: "Hours" },
      { kind: "text", key: "hoursShort", label: "Short hours", help: "Used in the footer." },
      { kind: "text", key: "replyTime", label: "Reply time" },
    ],
  },
];
