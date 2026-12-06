import type { SiteContent } from "./types";

/**
 * Baseline content shipped with the code. Anything changed in /configuration
 * is stored separately and layered on top of this, so deploying new code
 * never overwrites saved edits.
 */
export const defaultContent: SiteContent = {
  site: {
    name: "ZAG Development",
    tagline: "Custom websites for small businesses",
    metaDescription:
      "ZAG Development designs and hand-codes fast, modern websites for small businesses in Springfield, Missouri. ${setup} to build, ${monthly} a month to host and maintain.",
    email: "andrew@zagdevelopment.com",
    location: "Springfield, Missouri",
    hoursDays: "Monday to Friday",
    hoursTime: "8:00 AM to 6:00 PM CT",
    hoursShort: "Mon–Fri, 8am–6pm CT",
    replyTime: "Within one business day",
    availability: "Booking new projects",
  },

  pricing: {
    setup: 750,
    monthly: 75,
    deposit: 375,
    note: "Pricing is negotiable. Every business is different, so reach out and we'll put together a quote that fits yours.",
    included: [
      "A custom design made for your business",
      "Up to six pages",
      "Layouts built for phones first",
      "A contact form that emails you",
      "Search basics, sitemap, and page titles",
      "Hosting and SSL set up for you",
      "Help connecting your domain",
      "A launch checklist we walk through together",
    ],
    monthlyIncluded: [
      "Hosting, SSL, and uptime monitoring",
      "Up to 30 minutes of content edits each month",
      "Security and software updates",
      "Backups you can roll back to",
      "Email support the same business day",
      "A performance check every quarter",
    ],
  },

  home: {
    heroTitle: "Websites designed and built for small businesses.",
    heroSubtitle:
      "Every site is hand-coded, quick on any phone, and live in about five days.",
    primaryCta: { label: "Start your project", href: "/contact" },
    secondaryCta: { label: "See our work", href: "/portfolio" },
    showcaseTitle: "This is how a ZAG website comes together.",
    showcaseSteps: [
      {
        id: "design",
        title: "We design it around your business.",
        body: "We start from your menu, your services, and the way your customers look for you. Nothing comes from a template.",
      },
      {
        id: "screens",
        title: "It works on every screen your customers use.",
        body: "Most visitors arrive on a phone, so we design for the phone first and then scale up to laptops and desktops.",
      },
      {
        id: "launch",
        title: "Your site goes live in about five days.",
        body: "We handle the domain, hosting, and launch. After that we keep it updated for one flat monthly fee.",
      },
    ],
    offerTitle: "We handle your website so you can run your business.",
    offerIntro:
      "After launch we host the site, keep it updated, and make your edits, so your website never turns into another job on your list.",
    offerPoints: [
      {
        id: "custom",
        title: "Designed from a blank page",
        body: "Your site gets its own design, built around your brand. We never drop your logo into a theme.",
      },
      {
        id: "fast",
        title: "Fast and easy to find",
        body: "Pages load quickly, even on a weak phone signal, and Google can read every one of them.",
      },
      {
        id: "own",
        title: "No contract and no cancellation fees",
        body: "Cancel the monthly plan whenever you like. Your domain stays in your name, and you can buy the site outright to host it yourself.",
      },
      {
        id: "people",
        title: "Support from the people who built it",
        body: "Email us and one of the three of us writes back the same business day.",
      },
    ],
    ctaTitle: "Tell us about your business and we'll show you what your site could look like.",
    ctaBody:
      "Send a few sentences. Within one business day we'll reply with a written quote and a free homepage idea.",
    ctaButton: { label: "Start your project", href: "/contact" },
  },

  services: {
    title: "We build new websites and rebuild outdated ones.",
    intro:
      "Most small businesses need one of these two things. Both come with the same flat pricing and the same monthly care plan.",
    items: [
      {
        id: "new",
        name: "A new website",
        summary:
          "A custom site designed and coded from scratch, built for the screen most of your customers use: their phone.",
        bullets: [
          "Up to six pages",
          "A design made for your brand",
          "Layouts built for phones first",
          "A contact form that emails you",
          "Search basics set up from day one",
          "Hosting and SSL configured for you",
        ],
      },
      {
        id: "rebuild",
        name: "A website rebuild",
        summary:
          "Your current site moved onto a modern, faster setup with a cleaner design and better search basics.",
        bullets: [
          "We move your existing content over",
          "A modern Next.js and Vercel setup",
          "Faster load times on every page",
          "A cleaner design that fits your brand",
          "The same flat setup price",
          "Hosted and maintained after launch",
        ],
      },
    ],
    addOnsTitle: "We can add more when your business needs it.",
    addOns: [
      {
        id: "pages",
        title: "Add pages beyond the first six",
        body: "Each extra page is a flat add-on, and we quote it before we start.",
      },
      {
        id: "forms",
        title: "Take bookings and requests online",
        body: "Forms that let customers book a time, request a quote, or send you files.",
      },
      {
        id: "store",
        title: "Sell products with a small online store",
        body: "We set up a simple Stripe storefront when you're ready to take orders online.",
      },
      {
        id: "illustration",
        title: "Get illustrations drawn for your brand",
        body: "Icons and artwork made for your business instead of pulled from a stock library.",
      },
      {
        id: "analytics",
        title: "See which pages bring in customers",
        body: "Privacy-friendly analytics that show where your visitors come from and what they read.",
      },
      {
        id: "google",
        title: "Show up on Google Maps",
        body: "We help you claim your Google Business Profile and fill it out for local search.",
      },
    ],
  },

  process: {
    title: "We take your site from first email to launch in four steps.",
    intro:
      "There are no surprise invoices and no vague timelines. This is exactly how a project runs, start to finish.",
    steps: [
      {
        id: "consult",
        title: "We start with a free consultation",
        duration: "Day 1",
        body: "Send us a few sentences about your business. We talk for about 20 minutes, or trade emails if you prefer, and then send a written quote. It costs nothing.",
        deliverables: [
          "A short call or questionnaire",
          "A fixed price and timeline in writing",
          "A first idea for your homepage",
        ],
      },
      {
        id: "design",
        title: "We design your homepage and revise it with you",
        duration: "Days 2 and 3",
        body: "The homepage comes first because it's the page most visitors see. You tell us what to change, and we keep going until it feels like your business.",
        deliverables: [
          "A clickable homepage preview",
          "Revisions until you're happy",
          "A plan for the rest of your pages",
        ],
      },
      {
        id: "build",
        title: "We build every page and launch the site",
        duration: "Days 4 and 5",
        body: "Once you approve the design, we build the remaining pages, connect your domain, and put the site live on Vercel.",
        deliverables: [
          "Every page built and tested",
          "Your domain and SSL connected",
          "A launch checklist we go through together",
        ],
      },
      {
        id: "care",
        title: "We keep the site running after launch",
        duration: "After launch",
        body: "Your monthly plan starts after launch. It covers hosting, updates, and small edits, and we answer email the same business day. You can cancel anytime.",
        deliverables: [
          "Hosting and uptime monitoring",
          "Monthly content edits",
          "Same day email support",
        ],
      },
    ],
  },

  pricingPage: {
    title: "Our websites cost ${setup} to build and ${monthly} a month after launch.",
    intro:
      "Both numbers are written into your agreement before we start, so there are no hidden fees later.",
    monthlyTitle: "Here is everything the monthly plan covers.",
    customTitle: "We also quote custom builds and work out fair prices.",
    customCards: [
      {
        id: "custom",
        title: "We quote bigger builds before you commit",
        body: "If you need more than six pages, online booking, a store, or a connection to software you already use, we price it up front.",
      },
      {
        id: "community",
        title: "We work out fair prices for non-profits",
        body: "If you run a non-profit or a student group, tell us. We're happy to work something out.",
      },
    ],
    faqTitle: "Answers to the questions we hear most often.",
    faqs: [
      {
        id: "domain",
        question: "What about the domain name?",
        answer:
          "If you don't have one yet, it costs about $10 to $20 a year from a registrar like Namecheap or Cloudflare. It's registered in your name, so you always own it.",
      },
      {
        id: "payments",
        question: "How do payments work?",
        answer:
          "Half of the setup fee is paid up front and half at launch. You can pay the deposit here through Stripe's secure checkout, or we can invoice you once the project is scoped. The monthly plan is billed on the 1st of each month, starting after launch.",
      },
      {
        id: "cancel",
        question: "Can I cancel the monthly plan?",
        answer:
          "Anytime, with no contract and no fee. Billing stops right away and we take the site down. If you'd rather keep it, you can buy the design and code outright for a flat $300 and host it yourself.",
      },
    ],
  },

  work: {
    title: "Websites we've designed and built for local businesses.",
    intro:
      "Each of these sites was designed and coded by our team and is live today. Open any of them to see the live site.",
    projects: [
      {
        id: "nine-lives",
        name: "9 Lives Tavern",
        category: "Tavern and cocktail bar",
        location: "Ozark, Missouri",
        year: "2026",
        url: "https://9livestavern.com",
        summary:
          "A dark, warm website for an old-English tavern in downtown Ozark. The owners update it themselves with an editor we built for them.",
        description:
          "9 Lives Tavern sits in a 1905 building on Church Street, and the owners wanted the website to feel like the room itself. We built the site around their drinks menu, an events calendar that syncs from their Google Calendar, a gallery of specials, and a merch catalog. Amos and Shelby change the specials, events, and photos on their own through a password-protected editor we made for them.",
        desktopImage: "/work/ninelives-full.jpeg",
        mobileImage: "/work/ninelives-mobile-full.jpeg",
        highlights: [
          "Owner editor",
          "Live drinks menu",
          "Synced events calendar",
          "Visitor analytics",
        ],
      },
      {
        id: "ichiban",
        name: "Ichiban Buffet",
        category: "Chinese buffet",
        location: "Springfield, Missouri",
        year: "2025",
        url: "https://ichibanbuffet.vercel.app",
        summary:
          "A clean website for a Springfield buffet with the prices and hours right on the first screen.",
        description:
          "Most people looking up a buffet are checking the price before they drive over. So the price table sits right under the opening photo, next to the address and hours. Further down there's a photo gallery of the buffet, reviews from Google, and buttons to order through DoorDash or Uber Eats. The whole site is light and loads fast on a phone.",
        desktopImage: "/work/ichiban-full.jpeg",
        mobileImage: "/work/ichiban-mobile-full.jpeg",
        highlights: [
          "Prices on the first screen",
          "Photo gallery",
          "Google reviews",
          "DoorDash and Uber Eats ordering",
        ],
      },
    ],
    ctaTitle: "Your business could be the next website on this page.",
    ctaBody:
      "We're taking on new projects now. Tell us a little about your business and we'll reply within one business day.",
  },

  about: {
    title: "We're three students from Springfield who build websites for local businesses.",
    intro:
      "ZAG Development was started by three high school students from the Springfield, Missouri area. Most of the businesses we knew were stuck with a website that was ten years out of date, or paying far too much for one that still didn't look right. We started ZAG to fix that.",
    story: [
      "The diners, farms, and shops our families have gone to for years all needed websites that didn't look like they'd been sitting in a drawer since 2014.",
      "So we split the work three ways: engineering, design, and client communication. We build with hand-written Next.js, host on Vercel, and design for the screen most of your customers already use, which is their phone.",
      "We stay small on purpose. When you email us, one of the three people who built your site writes back. Staying small is also how we keep our prices low.",
    ],
    teamTitle: "You work directly with the three people who build your site.",
    founders: [
      {
        id: "zain",
        name: "Zain Saquer",
        role: "Co-founder, Engineering",
        bio: "Leads the build and deployment. Writes clean, fast Next.js code that keeps working long after launch.",
        photo: "",
      },
      {
        id: "andrew",
        name: "Andrew Stanfield",
        role: "Co-founder, Client Success",
        bio: "Your first point of contact. Handles scoping and communication, and makes sure every project lands on time.",
        photo: "",
      },
      {
        id: "gavin",
        name: "Gavin Luo",
        role: "Co-founder, Design",
        bio: "Owns the visual side. Turns rough ideas into layouts that look polished on every screen size.",
        photo: "",
      },
    ],
    valuesTitle: "We hold every project to the same three rules.",
    values: [
      {
        id: "honest",
        title: "We quote honestly and stick to it",
        body: "The price we give you is the price you pay. You won't get a surprise invoice halfway through.",
      },
      {
        id: "local",
        title: "We build for our own community",
        body: "We live here, and our families shop at the businesses we work with. Every site we ship has our name on it.",
      },
      {
        id: "care",
        title: "We give every project our full attention",
        body: "We're students who care about doing this well, and every client gets our full attention from start to finish.",
      },
    ],
  },

  contact: {
    title: "Tell us about your business and what you need from a website.",
    intro:
      "A few sentences is enough to get started. We reply within one business day with a written quote and, if you'd like, a free homepage idea.",
    promptsTitle: "Not sure what to write? Start with these.",
    prompts: [
      "What does your business do, in one sentence?",
      "Who are you trying to reach?",
      "Do you already have a website? What don't you like about it?",
      "Do you have a rough timeline or budget in mind?",
    ],
  },
};
