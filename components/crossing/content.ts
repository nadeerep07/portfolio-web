/**
 * Everything the page says. Change the words, links and pictures here:
 * the sections and the 3D scene both read from this file.
 */

export const PROFILE = {
  name: "Nadeer E P",
  email: "nadeerep.dev@gmail.com",
  phone: "+91 92078 74848",
  whatsapp: "https://wa.me/919207874848",
  linkedin: "https://www.linkedin.com/in/nadeerep",
  github: "https://github.com/nadeerep07",
  resume: "/Nadeer_EP_Flutter_Developer_Resume.pdf",
  /**
   * The photo behind the brass porthole. While this is null the porthole stays shut. Use a real photo:
   * cropping, sharpening and a new background are fine, but never an AI-redrawn or AI-retouched face.
   */
  portrait: {
    /** The whole picture. Search engines get this one. */
    picture: "/crossing/portrait.webp",
    /**
     * The same photo without its background, and the cabin that shows behind it in the 3D scene.
     * Without these two the porthole shows the whole picture.
     */
    layers: { photo: "/crossing/portrait-cutout.webp", cabin: "/crossing/cabin.webp" },
  } as Portrait | null,
};

export interface Portrait {
  picture: string;
  layers?: { photo: string; cabin: string };
}

/** The route, in sailing order. The camera positions in stage/rig.ts follow the same order. */
export const SCENES = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "build", label: "How I build" },
  { id: "apps", label: "Apps" },
  { id: "stack", label: "Stack" },
  { id: "open-source", label: "Open source" },
  { id: "tools", label: "Tools" },
  { id: "work", label: "Work" },
  { id: "start", label: "Start" },
] as const;

/** Anchors of the previous site, so that old links still land in the right place. */
export const OLD_ANCHORS: Record<string, string> = {
  contact: "start",
  services: "build",
  process: "build",
  projects: "apps",
  skills: "tools",
  experience: "work",
  education: "work",
};

export const FACTS = [
  { value: "4", text: "apps live in the stores", href: "#apps" },
  { value: "160", text: "out of 160 on pub.dev", href: "https://pub.dev/packages/dirham_symbol/score" },
  { value: "2", text: "months on site in Dubai", href: "#work" },
];

export const STEPS = [
  {
    name: "Keel",
    part: "the plan",
    text: "We agree the screens, the data and who can do what. No code before that.",
  },
  {
    name: "Ribs",
    part: "the back end",
    text: "The API, the database, sign-in and user roles, in Node.js.",
  },
  {
    name: "Planks",
    part: "the app",
    text: "One Flutter codebase for iPhone and Android, or a website in Next.js.",
  },
  {
    name: "Seal",
    part: "the tests",
    text: "Anything that touches money gets its own tests. Deploys run by themselves.",
  },
  {
    name: "Launch",
    part: "the stores",
    text: "App Store and Google Play. Then I stay to keep it updated.",
  },
];

export interface App {
  name: string;
  /** File name in /crossing/icons, without the extension. */
  icon: string;
  /** File names in /crossing/screens, without the extension. */
  screens: string[];
  /** Colour of the sun while this app is open. */
  sun: string;
  text: string;
  links: { label: string; href: string }[];
}

const PLAY = "https://play.google.com/store/apps/details?id=";
const APP_STORE = "https://apps.apple.com/in/app/";

export const APPS: App[] = [
  {
    name: "Dr Plus",
    icon: "dr-plus",
    screens: ["dr-plus-home", "dr-plus-services"],
    sun: "#e0304f",
    text: "Patients in Dubai book nurses, doctor visits and blood tests at home. I built the app, the API, the payments and both store releases.",
    links: [
      { label: "App Store", href: `${APP_STORE}dr-plus-home-healthcare/id6757393421` },
      { label: "Google Play", href: `${PLAY}com.drplus.homecare.user` },
    ],
  },
  {
    name: "Dr Plus Team",
    icon: "dr-plus-team",
    screens: ["dr-plus-team"],
    sun: "#8a5bff",
    text: "The staff side of Dr Plus. Nurses and doctors see their roster, clock in by GPS, ask for leave and read their payslips.",
    links: [
      { label: "App Store", href: `${APP_STORE}dr-plus-team/id6827041110` },
      { label: "Google Play", href: `${PLAY}com.drplus.staff` },
    ],
  },
  {
    name: "QuickPitch",
    icon: "quickpitch",
    screens: ["quickpitch"],
    sun: "#ff6f91",
    text: "Post a job, get pitches from people nearby, pay when it is done. Flutter and Firebase, with Razorpay payments checked on the server.",
    links: [{ label: "Google Play", href: `${PLAY}com.quickpitch` }],
  },
  {
    name: "InvoZoyo",
    icon: "invozoyo",
    screens: ["invozoyo-home", "invozoyo-products", "invozoyo-manage"],
    sun: "#3aa7e0",
    text: "Billing and stock for a bathware shop that works with no internet. PDF invoices, cart discounts and low-stock alerts.",
    links: [{ label: "Google Play", href: `${PLAY}com.zoyo.bathware` }],
  },
  {
    name: "Duotek",
    icon: "duotek",
    screens: ["duotek"],
    sun: "#f08a4e",
    text: "Website for a Dubai company that installs and supports IT and building systems. Built with Next.js.",
    links: [{ label: "Visit duotek.ae", href: "https://duotek.ae/" }],
  },
  {
    name: "Finovision",
    icon: "finovision",
    screens: ["finovision"],
    sun: "#58c79a",
    text: "Website for a finance advisory firm in Sharjah. Built with Next.js, React and TypeScript.",
    links: [{ label: "Visit finovision.net", href: "https://www.finovision.net/" }],
  },
  {
    name: "InterviewMind Pro",
    icon: "interviewmind-pro",
    screens: ["interviewmind-pro"],
    sun: "#7a5cff",
    text: "Practice job interviews with an AI that marks your answers. Built with Next.js, Express and MongoDB.",
    links: [{ label: "Visit the site", href: "https://interview-mind-pro.vercel.app/" }],
  },
];

/** Open-source packages. They are not apps, so they have a section of their own. */
export const PACKAGES = [
  {
    name: "dirham_symbol",
    use: "for Flutter, on pub.dev",
    text: "One line puts the official symbol in front of a price in any Flutter app. It scores 160 out of 160 on pub.dev.",
    install: "flutter pub add dirham_symbol",
    /** What a developer writes. "price" stands for the number that the visitor types. */
    code: "price.toDirham()",
    links: [
      { label: "pub.dev", href: "https://pub.dev/packages/dirham_symbol" },
      { label: "GitHub", href: "https://github.com/nadeerep07/dirham-symbol" },
    ],
  },
  {
    name: "dirham-kit",
    use: "for JavaScript, on npm",
    text: "The same for React, Next.js and plain JavaScript. It counts in whole fils, so prices never drift, and it needs no other package.",
    install: "npm install dirham-kit",
    code: "formatDirham(price)",
    links: [
      { label: "npm", href: "https://www.npmjs.com/package/dirham-kit" },
      { label: "Docs", href: "https://nadeerep07.github.io/dirham-kit/" },
      { label: "GitHub", href: "https://github.com/nadeerep07/dirham-kit" },
    ],
  },
];

/** The price on the sail before the visitor types. */
export const FIRST_PRICE = "1250.5";

/**
 * What I build with, in general. The owner does not want the page to show how one product works inside,
 * so nothing here names a product.
 */
export const KINDS = ["Stack", "Third-party APIs", "SDKs"];

/** Rooms on the open ship, one for each part of the stack. Their places are in stage/hold.ts, in the same order. */
export const ROOMS = [
  { tag: "Apps", kind: 0, uses: "Flutter, Dart, BLoC, Riverpod, Provider" },
  { tag: "Websites", kind: 0, uses: "Next.js, React, TypeScript" },
  { tag: "Back end", kind: 0, uses: "Node.js, Express, Fastify" },
  { tag: "Databases", kind: 0, uses: "MongoDB, PostgreSQL, Supabase, Hive" },
  { tag: "Payments", kind: 1, uses: "Stripe, Razorpay, Tap, Urban Ledger" },
  { tag: "Files", kind: 1, uses: "AWS S3, Cloudinary" },
  { tag: "Firebase", kind: 2, uses: "Cloud Messaging, Authentication" },
  { tag: "Maps", kind: 2, uses: "Google Maps" },
];

/** One flag for each tool. Cloth and logo are in stage/flags.ts, in the same order. */
export const TOOLS = [
  {
    name: "Flutter",
    key: "F",
    text: "Used in Dr Plus, Dr Plus Team, QuickPitch, InvoZoyo and dirham_symbol",
  },
  { name: "Dart", key: "D", text: "Used in every Flutter app, and in the dirham_symbol package" },
  {
    name: "Next.js",
    key: "N",
    text: "Used in Finovision, Duotek, InterviewMind Pro and the Tathkarah booking site",
  },
  { name: "React", key: "R", text: "Used in every Next.js site here, and in the dirham-kit components" },
  { name: "Node.js", key: "O", text: "Used in the Dr Plus and Dr Plus Team back ends" },
  { name: "JavaScript", key: "J", text: "Used in my APIs, my websites and the dirham-kit package" },
  { name: "MongoDB", key: "M", text: "Used in Dr Plus, Dr Plus Team and InterviewMind Pro" },
  { name: "PostgreSQL", key: "P", text: "Used in the HR system I am building for Dr Plus" },
  { name: "Firebase", key: "B", text: "Push messages and sign-in" },
  { name: "AWS", key: "A", text: "S3 file storage" },
  { name: "GitHub Actions", key: "C", text: "Automatic deploys" },
  { name: "Git", key: "G", text: "Used in every project" },
  { name: "GitHub", key: "H", text: "Source for QuickPitch, InvoZoyo and more" },
  { name: "Google Play", key: "Y", text: "Four apps published" },
  { name: "App Store", key: "E", text: "Dr Plus and Dr Plus Team published" },
  { name: "Android Studio", key: "U", text: "Android builds, profiling and signing" },
  { name: "HTML5", key: "5", text: "Used in every website here" },
  { name: "CSS3", key: "3", text: "Used in every website here" },
  { name: "Figma", key: "I", text: "Where a design becomes a build plan" },
  { name: "Postman", key: "T", text: "Where I test every endpoint" },
  { name: "Supabase", key: "S", text: "Used in Orbit Life, my personal money management app" },
];

/** Stops on the map. Their coordinates are in stage/map.ts, in the same order. */
export const PORTS = [
  { name: "Kozhikode", local: "കോഴിക്കോട്", lang: "ml" },
  { name: "Kuwait", local: "الكويت", lang: "ar" },
  { name: "Dubai", local: "دبي", lang: "ar" },
];

export const JOBS = [
  {
    place: "Dr Plus Star, Dubai",
    role: "Founding engineer, Jul 2025 to now",
    text: "Two store apps, their API and the payments, built alone. Now adding an HR system with Next.js, Fastify and PostgreSQL.",
    port: 2,
  },
  {
    place: "Tathkarah Travel, Kuwait",
    role: "Flutter developer, Feb to Oct 2026",
    text: "Moved the booking website from Vue to Next.js, in English and Arabic. Split a 10,000-line controller into small ones.",
    port: 1,
  },
  {
    place: "Brototype, Kozhikode",
    role: "Flutter training, 2024 to 2025",
    text: "Shipped QuickPitch and InvoZoyo to Google Play. Named best coordinator of the month.",
    port: 0,
  },
];

/** File names in /crossing/certificates, without the extension. Each has a "-small" version for the button. */
export const CERTIFICATES = [
  {
    file: "google-play-store-listing",
    title: "Google Play Academy, Store Listing Certificate, valid to October 2028",
    width: 792,
    height: 612,
  },
  {
    file: "ibm-devops",
    title: "IBM on Coursera, Introduction to DevOps, July 2026",
    width: 1024,
    height: 536,
  },
  {
    file: "be10x-ai-tools",
    title: "be10x, AI Tools and Claude Workshop, October 2026",
    width: 1024,
    height: 680,
  },
  {
    file: "brototype-best-coordinator",
    title: "Brototype, Best Coordinator of the Month",
    width: 640,
    height: 640,
  },
];

export const NEEDS = [
  { label: "Mobile app", message: "a mobile app" },
  { label: "Website", message: "a website" },
  { label: "Back end", message: "a back end" },
  { label: "Advice", message: "some advice" },
];

export const TIMES = [
  { label: "Now", message: "I want to start now." },
  { label: "Next month", message: "I want to start next month." },
  { label: "Just asking", message: "I am just asking for now." },
];
