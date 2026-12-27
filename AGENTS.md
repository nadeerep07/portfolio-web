# Portfolio Project Specification & Guidelines (AGENTS.md)

## 1. Project Overview & Rules
* **Project:** Personal Portfolio & Business Profile for **Nadeer E P**
* **Role:** Founding Engineer, Flutter & Full-Stack Developer / Independent Technology Consultant
* **Crucial Rule:** **DO NOT BUILD** until user explicitly says **start**. All requirements and notes must be continuously collected and updated here. (The owner said **start** for the rebuild in section 11 on 27 Dec 2026.)
* **Current Design:** Section 11, The crossing. It replaces the design blueprint and the section list below, which are kept as history.
* **Transition Goal (Pending 'start'):** Transform from a job-seeking hiring portfolio ("Download CV", resume focus) into a high-converting **Business & Engineering Consultancy Profile** (Client-facing solutions, MVP delivery, UAE & India tech partnerships, client case studies, discovery calls).
* **Theme Requirement (replaced by "Time of Day" in section 11):** 
  * **System Theme by Default** with an active theme switcher (System / Light / Dark).
  * Both Light mode (frosted glass, pearlescent glow, crisp shadows) and Dark mode (deep slate/obsidian glass with cyan/violet edge glows) must look clean, accessible, modern, and high-contrast.
* **Design Blueprint (Pinterest Reference, replaced by section 11):**
  * **Aesthetic:** Neomorphic / Glassmorphic with translucent cards (`backdrop-blur`), soft rounded corners (`rounded-2xl` / `rounded-3xl`), glowing ambient backdrops, and floating iridescent 3D glass orbs.
  * **Hero Section:**
    * Left: "HELLO, I'M" badge, Bold name **Nadeer E P**, gradient subtitle **Flutter & Full-Stack Developer**, punchy summary, primary CTAs ("View Work", "Download CV"), social proof / store tags.
    * Right: **Transparent Cutout Portrait** (`images/nadeer_cutout.png`) placed cleanly into the CSS layout. Framed in code by an organic curved 3D frosted-glass loop, with soft ambient halo glow blooming behind the head into the seamless canvas, surrounded by floating glass stat cards ("1+ Years Experience", "2 Stores Shipped", "160/160 Pub Points", floating iridescent glass star orb).
  * **Sections Structure:**
    1. Floating Pill Navbar (Logo, nav links, theme toggle, Let's Talk CTA)
    2. Hero Section (Left copy & CTAs, Right framed front-facing portrait with floating metric chips)
    3. About Me & Metric Highlights (30+ modules, 2 production stores, 160 pub points)
    4. Services / Engineering Domains (Mobile Engineering, Full-Stack Web, Backend & APIs, Cloud & DevOps)
    5. Technologies I Use (Interactive frosted squircle tiles with official colored SVG brand icons)
    6. Featured Projects / Selected Work (Dr Plus Team, Finovision, Duotek, dirham_symbol, QuickPitch, InvoZoyo, Aysha)
    7. Engineering Process / Workflow (01 Architecture -> 02 Backend & APIs -> 03 Flutter Client -> 04 Testing & CI/CD -> 05 Release)
    8. Work Experience & Impact (Dr Plus Star, Tathkarah, Brototype)
    9. Education & Certifications (BCA Manipal, Brototype Flutter, Best Coordinator Award)
    10. Let's Connect / Contact Card (Interactive contact form, email copy, WhatsApp/Call, location, 3D glass sphere)
    11. Footer

---

## 2. Technologies I Use (Official SVG Brand Icons Required)
Shown as signal flags on the ship, with the official brand icons and colors (`TOOLS` in `components/crossing/content.ts`):
1. **Flutter** (Official Flutter cyan/blue)
2. **Next.js** (Official Next.js icon)
3. **React** (Official React cyan atom)
4. **HTML5** (Official HTML5 orange shield)
5. **CSS3** (Official CSS3 blue shield)
6. **Node.js** (Official Node.js green hexagon)
7. **Dart** (Official Dart blue/teal symbol)
8. **JavaScript** (Official JS yellow shield/tile)
9. **MongoDB** (Official MongoDB green leaf)
10. **PostgreSQL** (Official PostgreSQL blue elephant)
11. **Supabase** (Official Supabase emerald lightning). Used in Orbit Life, the owner's personal money management app. Orbit Life is not listed as a project.
12. **Firebase** (Official Firebase flame/orange-yellow)
13. **Android Studio** (Official Android green robot / Studio badge)
14. **AWS** (Official AWS cloud / squircle)
15. **Git** (Official Git orange diamond)
16. **Postman** (Official Postman orange astronaut)
17. **Figma** (Official Figma colorful logo)
18. **Google Play** (Official Google Play colorful triangle)
19. **App Store** (Official Apple App Store blue icon)
20. **GitHub**
21. **GitHub Actions**

---

## 3. Personal & Contact Information
* **Name:** Nadeer E P
* **Title:** Flutter & Full-Stack Developer
* **Location:** Kozhikode, Kerala (Open to relocation & remote)
* **Email:** nadeerep.dev@gmail.com
* **Phone / WhatsApp:** +91 9207874848
* **GitHub:** Available / to link
* **LinkedIn:** Available / to link
* **Summary:** Flutter and full-stack developer with over a year of experience building production mobile and web applications using Flutter, Node.js, Next.js, and PostgreSQL. Sole engineer behind a production healthcare platform released on both app stores with end-to-end ownership of mobile, backend, payments, and deployment.

---

## 4. Work Experience

### 1. Dr Plus Star Home Healthcare
* **Role:** Founding Engineer (Full-Stack & Flutter, Contract)
* **Dates:** Jul 2025 – Present (Full-time Jul 2025 – Jan 2026; part-time since Feb 2026)
* **Location:** Dubai, UAE (Hybrid)
* **Description:** Dubai-based home healthcare provider.
* **Key Achievements:**
  * Sole engineer responsible for building and launching the Flutter healthcare app on iOS and Android, including 2 months on-site in Dubai; actively maintaining production releases.
  * Built the back end with Node.js, Express and MongoDB, and a web admin console.
  * Integrated AWS S3, Firebase Cloud Messaging, Stripe and Urban Ledger.
  * Wrote unit tests and set up CI/CD with GitHub Actions.
  * Developing a full-stack HRMS with Next.js, Fastify, PostgreSQL and Flutter.

### 2. Tathkarah Travel & Tourism Pvt. Ltd.
* **Role:** Flutter Developer (Full-time)
* **Dates:** Feb 2026 – Oct 2026
* **Location:** Remote, Kerala
* **Description:** Kuwait-based travel company with a consumer app exceeding 1M downloads and an internal booking console used across the Gulf and Egypt.
* **Key Achievements:**
  * Established MVVM architecture, Provider state management, and Dio API integration for a Flutter Web travel-booking console.
  * Built reusable configuration-driven forms and lists with shared pagination, filtering, validation, and reporting/export functionality.
  * Refactored a legacy 10k+ line GetX controller into maintainable feature-based controllers.
  * Migrated the booking website from Vue.js to Next.js, integrating existing APIs, Tap Payments, and English/Arabic RTL support.

---

## 5. Featured Projects & Latest Works

### Priority 1: Latest Works
1. **Dr Plus Home Healthcare (Consumer / Patient Healthcare App)**
   * **Play Store:** `https://play.google.com/store/apps/details?id=com.drplus.homecare.user`
   * **App Store:** `https://apps.apple.com/in/app/dr-plus-home-healthcare/id6757393421`
   * **Tech:** Flutter, Node.js, MongoDB, AWS S3, Firebase Cloud Messaging, Payment Gateways.
2. **Dr Plus Team (Staff / Healthcare App)**
   * **Play Store:** `https://play.google.com/store/apps/details?id=com.drplus.staff`
   * **App Store:** `https://apps.apple.com/in/app/dr-plus-team/id6827041110`
3. **Finovision**
   * **Live Link:** `https://www.finovision.net/`
   * Web showcase / fintech platform.
4. **Duotek**
   * **Live Link:** `https://duotek.ae/`
   * Corporate agency / technology platform.

### Priority 2: Core Engineering & Training Projects
5. **InterviewMind Pro (AI Interview Coach)**
   * **Live Link:** `https://interview-mind-pro.vercel.app/`
   * **Tech:** Next.js, Express.js, MongoDB, AI-driven evaluation, JWT Auth.
6. **QuickPitch (Service Marketplace)**
   * **Links:** Google Play Store | GitHub
   * **Tech:** Flutter, BLoC, Firebase Auth, Google Maps provider search, Cloudinary uploads, server-verified Razorpay payments.
7. **InvoZoyo (Offline Billing & Inventory)**
   * **Links:** Google Play Store | GitHub
   * **Tech:** Flutter, Hive DB, cart discounts, PDF invoice generation, low-stock alerts.

### Priority 3: Additional Projects (Lower Priority)
8. **Aysha**
   * **Live Link:** `https://ayysshhaa.vercel.app/`
   * Mentioned as least priority project.

### Open-Source Packages (contributions, not apps)
Show these apart from the apps, never as an app in a phone (owner's decision, 27 Dec 2026).
* **dirham_symbol (Flutter)**
   * **pub.dev:** `https://pub.dev/packages/dirham_symbol`
   * **GitHub:** `https://github.com/nadeerep07/dirham-symbol`
   * **Details:** MIT, 160/160 pub points. Puts the official UAE dirham symbol in front of a price, with unit tests and an example app.
* **dirham-kit (JavaScript)**
   * **npm:** `https://www.npmjs.com/package/dirham-kit`
   * **Docs & Playground:** `https://nadeerep07.github.io/dirham-kit/`
   * **GitHub:** `https://github.com/nadeerep07/dirham-kit`
   * **Details:** v0.1.2 (MIT), the JavaScript counterpart of `dirham_symbol`. Formats and parses UAE dirham amounts, calculates in exact fils, and includes React and Next.js components. The core has no runtime dependencies.

---

## 6. Skills & Tech Stack Matrix
* **Mobile & Web:** Flutter, Dart, Android, iOS, Flutter Web, Next.js, React
* **Backend & Databases:** Node.js, Express, Fastify, MongoDB, PostgreSQL, REST APIs
* **Architecture & State:** MVVM, Clean Architecture, Riverpod, Provider, BLoC, GetX, JWT, RBAC
* **Cloud & Integrations:** Firebase, AWS S3, Cloudinary, Hive, Stripe, Urban Ledger, Tap Payments, Razorpay
* **Tools & Testing:** Git, GitHub Actions, Unit Testing, Postman, Figma, Play Console, App Store Connect
* **AI-Assisted Development:** Claude Code, OpenAI Codex, Google Antigravity

---

## 7. Education & Certifications
* **Certifications:**
  * **Google Play Store Listing Certificate:** Google Play Academy (Certificate ID: `164453155`, Issued Oct 28, 2025, Valid through Oct 28, 2028)
  * **Introduction to DevOps:** IBM / Coursera (Verification URL: `https://coursera.org/verify/J754RUM09U89`, Issued Jul 30, 2026, authorized by IBM T.J. Watson Research Center)
  * **AI Tools & Claude Workshop:** be10x (Completed Oct 7, 2026, AI-assisted engineering with Claude Code)
* **Academic Degrees & Training:**
  * **Bachelor of Computer Applications (BCA):** Manipal University Jaipur (Online, 2026 – 2029 expected)
  * **Flutter Mobile App Development:** Brototype, Calicut (2024 – 2025 certified)
* **Honors / Awards:**
  * **"Best Coordinator of the Month"** at Brototype

---

## 8. Media & Assets Available
* **Used by the site:** everything in `public/crossing/`: app icons, app screens, certificates, still pictures and the share picture.
* **Portrait:** `public/crossing/portrait.webp`, a real photo chosen on 27 Dec 2026. See the portrait rule in section 11.
* **Kept from the old site:** `images/nadeer-signature.jpg` (the signature that the site icon is made from) and `public/images/linkedin-cover.png`. All other old pictures were deleted on 28 Dec 2026 and are still in the Git history.

---

## 9. SEO & GEO Implementation
* **Primary Canonical Domain:** `https://www.nadeerep.in/`
* **Dynamic Sitemap & Robots:**
  * `app/sitemap.ts` generates `/sitemap.xml` under `https://www.nadeerep.in` with an entry for each of the nine sections, and the share picture, app screens and certificates as images. Old anchors such as `#contact` and `#skills` still open the right section (`OLD_ANCHORS` in `content.ts`).
  * `app/robots.ts` generates `/robots.txt` granting access to search crawlers and AI bots (GPTBot, ClaudeBot, PerplexityBot, Google-Extended).
* **AI Optimization (`public/llms.txt`):**
  * Markdown knowledge manifest for AI search models documenting biography, roles, contact channels, live apps, the pub.dev and npm packages, and credentials.
* **Knowledge Graph Schema (JSON-LD):**
  * Injected via `app/layout.tsx` with full `@graph` containing `Person` (with postal address, geo coordinates, work locations, contact point), `WebSite`, `ProfilePage`, `BreadcrumbList`, `SoftwareApplication` entries for the apps and websites, and `SoftwareSourceCode` entries for the two open-source packages.
* **Geographic Targeting:**
  * Meta tags for regional recruiter discovery: `geo.region` (`IN-KL, AE-DU`), `geo.placename` (`Kozhikode, Kerala, India; Dubai, United Arab Emirates`), `geo.position` (`11.2588;75.7804`), `ICBM` (`11.2588, 75.7804`), `target-country` (`IN, AE, US, GB, CA`), `coverage` (`Worldwide`).
* **Web App Manifest & Google Favicon Compliance:**
  * Native web app manifest for installability, PWA readiness, and mobile search discoverability.
  * Google Favicon Search compliance: Multi-size icons in exact multiples of 48px (`icon-48.png`, `icon-96.png`, `icon-192.png`) and multi-layer `favicon.ico` (16px, 32px, 48px), crawled via `Googlebot-Image` and `Google Favicon`.

---

## 10. Business Profile Transformation (Requirements & Spec)
* **Objective:** Transition from an employee/candidate job-seeker portfolio into a high-converting **Independent Engineering Consultant & Technical Partner Profile** (personal brand, first-person "I", NOT a company or agency).
* **Identity & Voice:**
  * **Personal Brand:** Under **Nadeer E P** (first-person "I" / "I build", authentic, approachable, elite solo engineer).
  * **Core Positioning:** Independent Flutter & Full-Stack Engineer partnering with startups, founders, and businesses to build and launch production-grade mobile and web applications.
* **Key Strategic Shifts:**
  1. **Hero & Primary CTAs:**
     * Replace employee-oriented "Download CV" as the primary button with client-oriented CTAs: **"Discuss Your Project"** / **"Book a Consultation"** (direct WhatsApp / Call / Email).
     * Provide a subtle secondary link for full-time recruiters who still want the traditional CV ("Looking for my resume? [Download CV]").
  2. **Client-Centric Value Propositions (What I Do For You):**
     * **Turnkey Mobile App Delivery:** Taking mobile products from idea/Figma to Google Play & Apple App Store in 30–60 days.
     * **Production Full-Stack Web & SaaS:** Next.js, Node.js, and PostgreSQL systems that scale smoothly.
     * **Payment & API Architecture:** Direct integration of UAE (Urban Ledger, Tap) & India (Razorpay) payment gateways, AWS S3, and real-time push notifications.
     * **Founding Engineer / Fractional Tech Partner:** Helping non-technical founders and early-stage startups navigate architectural decisions and launch MVPs.
  3. **Case Studies (Outcomes & Business Impact vs Just Code):**
     * **Dr Plus Home Healthcare (Dubai):** Built and launched the mobile apps on iOS & Android in under 3 months.
     * **Finovision & Duotek:** Production fintech and enterprise web platforms.
     * **dirham_symbol:** 160/160 pub points open-source currency engine powering Flutter apps across the UAE.
  4. **Interactive "Start a Project" Contact Experience:**
     * Clean interactive inquiry where clients can select what they need: Mobile App, Full-Stack Web, Backend/API, or Consultation.
     * Instant direct connection via WhatsApp (+91 9207874848) and Email (nadeerep.dev@gmail.com).
  5. **SEO & Structured Data:**
     * Schema.org `Person` combined with `ProfessionalService` (Nadeer E P as an independent Software Consultant & Mobile App Specialist in Kerala & Dubai).

---

## 11. Full Rebuild v2: The Crossing
* **Status (28 Dec 2026):** The owner picked direction **B, The crossing**, said **start**, and approved publishing on 28 Dec 2026. It is live on `https://www.nadeerep.in/`. Vercel did not react to the push to the main branch, probably because the GitHub repository was renamed to `portfolio-web`, so the page was deployed with the Vercel command (`vercel deploy --prod`). Until the repository is connected again in the Vercel project `nadeerep` (Settings, Git), a push does not go live by itself. The page is tested in Chrome only since the sailing was added. The version before that was also tested in Safari on simulated iPhones. A test on a real phone is still missing.
* **Request:** Rebuild the page completely. The old design felt outdated. The new page must be fully interactive, suit a software engineer, and use 3D effects where possible.
* **Direction: B, The crossing.** A wooden Beypore ship carries the projects from Kozhikode to Dubai through nine scenes. Directions A (Out of the phone) and C (Off the shirt) are not used.
  1. **Home:** The ship leaves Kozhikode with seven crates on deck, one for each app or website. Visitors drag to look around it.
  2. **About:** The camera moves to the cabin. The owner's photo sits behind a brass porthole cover that swings open, and shuts again when the ship sails on (owner's request, 28 Dec 2026).
  3. **How I Build:** The ship is built in five steps (plan, back end, app, tests, stores). It builds itself when the visitor arrives, and a click on a step builds up to that step. There is no slider: the owner found it unnecessary (27 Dec 2026).
  4. **Apps:** Clicking a crate raises a phone with the real app and its links.
  5. **Stack:** The hull opens and shows eight rooms with the technologies, third-party APIs and SDKs the owner builds with. A click on a kind or on a room lights it up. It replaces "Inside Dr Plus", see the rule for client products below.
  6. **Open Source:** A canoe comes alongside with a chest of dirhams, for `dirham_symbol` and `dirham-kit`. The visitor types a price, and the real `dirham-kit` package writes it on the sail.
  7. **Tools:** 21 signal flags, one for each tool. Visitors point at a flag or type its letter.
  8. **Work:** The ship sails a map to Dubai, Kuwait and Kozhikode, one stop for each job. Certificates open full size.
  9. **Start a Project:** Visitors label their own crate, which becomes a ready WhatsApp or email message.
* **Sailing (requested by the owner, 27 Dec 2026):** Going from one section to the next must feel like sailing, not like a zoom. The page scrolls at once, and the ship follows with its own weight: the sails fill, the bow throws up spray, and the coasts, boats, buoys, a lighthouse and dolphins pass by. A wave washes over the page for the change to the map and back, and for long jumps from the menu. Nothing that the ship sails past may stay on the screen once it has stopped, because the text stands there.
* **Speed (28 Dec 2026):** The owner found the first version too fast. The ship now sails about its own length in a second and needs some three seconds from one section to the next. `CRUISE` in `voyage.ts` is the one number for this. One swipe or one turn of the wheel goes to the next section and no further, however hard it was. When a visitor hurries far ahead of the ship, mist closes in, and the ship comes out of it close to the section where the visitor stopped.
* **Time of Day (owner's request, 28 Dec 2026):** There is no light and dark switch. The sky follows the visitor's own clock: the sun rises low in the morning (6:00 to 9:00), stands high at noon, sets low in the evening (16:00 to 18:30), and at night the moon takes the same way across the sky. `daytime.ts` holds the hours. Add `?hour=17.5` to the address to see another hour, here half past five in the evening.
* **Client Products (owner's decision, 28 Dec 2026):** Never show the public how a client's product works inside: no data flows, no steps of a booking, nothing about where data is kept. Name the stack, the third-party APIs and the SDKs instead (`KINDS` and `ROOMS` in `content.ts`). This also holds for `llms.txt`, the JSON-LD and this file, because the repository is public.
* **Where Things Are (`components/crossing/`):**
  * `content.ts`: every text, link, app, package, tool, job and certificate. Change the words here.
  * `scenes/`: the nine sections as real page text and controls. They work without the 3D scene.
  * `stage/`: the three.js scene. It loads after the page. `stage.ts` runs it, `rig.ts` holds the camera positions for wide and narrow screens, `palette.ts` the colors for each time of day. `voyage.ts` says how far and how fast the ship sails, `passing.ts` what it sails past, `swell.ts` draws the wave, `hold.ts` holds the rooms of the Stack section, `giveaway.ts` is the canoe with the chest, and `porthole.ts` shows the photo.
  * `use-stage.ts`: loads the scene, or falls back to still pictures. `use-route.ts`: scrolling, the wheel, and the address.
  * `daytime.ts`: when each sky begins, and how far the sun or the moon has come. `use-hour.ts` looks at the clock.
  * `edges.ts`: the colors at the top and bottom edge of each section, for the bars of phone browsers.
  * `crossing.css`: all styles. The site no longer uses Tailwind.
* **Rules:**
  * The visitor's clock decides between day and night. Do not bring back a theme switch.
  * All copy is real page text. Text loads first, then the 3D. Visitors with reduced motion, data saving or no WebGL get still pictures, and so does a tab in which the browser has crashed the page twice (`hasCrashed` in `use-stage.ts`). Without JavaScript all texts are open (`app/page.tsx`).
  * "Start a project" is the main button. The resume stays a small link.
  * Text must keep a contrast of 4.5 (3 for large text) against the scene behind it, at every time of day. On narrow screens the sun fades behind the text for this reason.
  * Keep the existing SEO, JSON-LD, sitemap and `llms.txt` in step with `content.ts`.
* **Portrait Rule (replaces the portrait entries in section 1):**
  * Never publish an AI-redrawn or AI-retouched face. Cropping, resizing, sharpening and a new background are allowed. Do not use AI upscalers or face restorers.
  * Do not bring back the old portraits from the Git history. They are AI-made or AI-edited, and the owner does not want the one real photo among them.
  * **Photo in use (27 Dec 2026):** the owner in a striped shirt, looking at the camera. At the owner's request it was sharpened and got a new background that matches the ship: a teal cabin with a lantern, a sea chart and bunting. The sharpening is plain deblurring, without AI. The face was only about 90 pixels wide in the owner's picture, so a crop of the original camera file would be sharper still.
  * **To change the photo:** `PROFILE.portrait` in `content.ts` names three files in `public/crossing/`. `portrait.webp` is the whole photo, which search engines get too (`app/layout.tsx`, `app/sitemap.ts`). `portrait-cutout.webp` is the same photo without its background, and `cabin.webp` is the background. Replace the first two, or replace only the first and delete `layers`: the porthole then shows the whole photo. An upright photo with the face in the upper half fits best. If the files are missing, the porthole stays shut. Afterwards, render the About still pictures again.
* **Still Pictures (`public/crossing/stills/`):** Screenshots of the running scene without page text, one for each section, layout (`wide` 1920×1200, `tall` 780×1328) and sky (`sunrise`, `day`, `sunset`, `night`, taken at 7:15, 12:15, 17:24 and 22:30). They show while the 3D loads, so they must match it. Render them again whenever the scene changes. In Apps they leave out the phone, because the page draws that itself. In Stack and Work they carry the labels.
* **InvoZoyo Pictures:** The app screens show demo data. Their product photos were rendered for this page (`public/crossing/screens/`).
* **Open-Source Packages (27 Dec 2026):** The owner first asked for dirham-kit on the page, and then for both packages to be shown as open-source contributions, not as apps. They have their own section, without a phone.
* **Resolution:** Phones draw the 3D scene in every pixel of their screen (three times the size of the page on the iPhone 17), and larger screens in at most twice the size. A device that cannot keep up draws fewer (`quality.ts`).
* **QuickPitch Picture:** Keep the current store screenshot (owner's decision, 27 Dec 2026).
* **Left Out:** Aysha, as the lowest-priority project.
* **Waiting on the Owner:** A test on a real iPhone, and a check of the page text.
