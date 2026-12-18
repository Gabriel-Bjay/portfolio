// Single place for personal details and the content shared across the site.
export const site = {
  name: "Bjay Makara",
  role: "Full-stack developer",
  location: "Nairobi, Kenya",
  fiverrUrl: "https://www.fiverr.com/bjay_makara",
  githubUrl: "https://github.com/Gabriel-Bjay",
  repoUrl: "https://github.com/Gabriel-Bjay/portfolio",
  cvUrl: "https://gabriel-bjay.github.io/Resume-Portfolio/",
} as const;

/** Section links in the header. They point at the home page so they work from every route. */
export const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Work" },
  { href: "/#how-i-work", label: "How I work" },
  { href: "/#faq", label: "FAQ" },
] as const;

export type ServiceIcon = "chat" | "document" | "chart";

export type Service = {
  name: string;
  icon: ServiceIcon;
  pitch: string;
  points: readonly string[];
  /** Route of the live demo; null while the demo is still being built. */
  demoHref: string | null;
};

// Only claims the demos (or a normal delivery) can back up. Nothing here promises a feature
// that does not exist yet.
export const services: readonly Service[] = [
  {
    name: "AI Support Assistant",
    icon: "chat",
    pitch: "Answers customer questions 24/7 from your own documents, and shows where each answer came from.",
    points: [
      "Uses your FAQs, policies and price lists",
      "Shows the source of every answer",
      "Says so when it doesn't know, and points customers to your team",
    ],
    demoHref: "/chatbot",
  },
  {
    name: "Document Data Extractor",
    icon: "document",
    pitch: "Turns invoices and receipts into clean, checked rows for your spreadsheet or system.",
    points: [
      "Pulls out supplier, dates, totals and line items",
      "Flags anything it is unsure of for a quick check",
      "Exports to CSV for Excel or Google Sheets, or JSON for your system",
    ],
    demoHref: "/extractor",
  },
  {
    name: "Sales Dashboard",
    icon: "chart",
    pitch: "Upload a sales spreadsheet and get charts, a forecast and plain-English insights.",
    points: [
      "Works with CSV and Excel exports",
      "Forecasts the coming weeks with a likely range",
      "Writes a summary you can export and share",
    ],
    demoHref: "/dashboard",
  },
];

export type WorkItem = {
  name: string;
  summary: string;
  points: readonly string[];
  stack: string;
  liveUrl: string;
  codeUrl: string;
};

/** Real projects with real links. Hosted on free plans, so the first load can take a moment. */
export const work: readonly WorkItem[] = [
  {
    name: "Property management system",
    summary: "Separate portals for owners, agents and tenants, with rent billing and dashboards.",
    points: ["Owner, agent and tenant logins", "Billing dashboard", "Try it with the demo accounts"],
    stack: "Angular, Laravel, PostgreSQL",
    liveUrl: "https://rems-frontend-mu.vercel.app",
    codeUrl: "https://github.com/Gabriel-Bjay/rems-frontend",
  },
  {
    name: "Fair task allocation app",
    summary: "Recommends who should take each task, based on skills and current workload.",
    points: ["Workload-aware suggestions", "Clear roles for every task", "Demo data refreshed every week"],
    stack: "React, Django, PostgreSQL",
    liveUrl: "https://equitask-task-manager.vercel.app",
    codeUrl: "https://github.com/Gabriel-Bjay/Equitask--task-manager",
  },
];

export const steps = [
  { title: "Tell me what you need", text: "Share the manual task, spreadsheet or customer question you want off your plate." },
  { title: "I confirm scope and price", text: "You get a plain-English plan, a fixed price and a delivery date before we start." },
  { title: "You see progress as it is built", text: "Try working links in your browser and give feedback early." },
  { title: "Delivered with a short guide", text: "Your tool goes live with a written guide your team can follow." },
] as const;

// Placeholder answers: the timings, revision rounds and support terms must match the Fiverr
// packages before launch.
export const faqs = [
  {
    q: "How long does a project take?",
    a: "It depends on the size. You get a fixed delivery date before we start, and the Fiverr packages show the usual timings.",
  },
  {
    q: "What do you need from me to get started?",
    a: "A few sample files, such as example invoices, a spreadsheet export or your current FAQ, and a short description of what your team does by hand today.",
  },
  {
    q: "How do revisions work?",
    a: "You try working versions as I build, so changes happen along the way. Each Fiverr package lists how many revision rounds are included.",
  },
  {
    q: "Where is it hosted, and do I own it?",
    a: "You own the code. I can set it up on hosting under your own account, so you are never locked in to me.",
  },
  {
    q: "Can it work in my language and currency?",
    a: "Yes. Each demo switches between a US business and a Kenyan one, in English or Swahili, and in dollars or shillings.",
  },
] as const;
