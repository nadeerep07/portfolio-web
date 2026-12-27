import type { Metadata, Viewport } from "next";
import { Anek_Malayalam, Rakkas } from "next/font/google";
import { PROFILE, SCENES } from "@/components/crossing/content";
import { SKY_SCRIPT } from "@/components/crossing/daytime";

const siteUrl = "https://www.nadeerep.in";

const rakkas = Rakkas({ weight: "400", subsets: ["latin"], variable: "--font-rakkas" });
const anek = Anek_Malayalam({ subsets: ["latin"], variable: "--font-anek" });

export const viewport: Viewport = {
  themeColor: "#a1dae3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Nadeer E P | Flutter & Full-Stack Developer — Kerala & Dubai",
    template: "%s | Nadeer E P",
  },
  description:
    "Nadeer E P | Independent Flutter & Full-Stack Developer based in Kerala & Dubai. Partnering with founders & businesses to build and launch production mobile apps and scalable web platforms.",
  keywords: [
    "Nadeer E P",
    "Nadeer EP",
    "Nadeer Flutter",
    "Nadeer Developer",
    "nadeerep.in",
    "www.nadeerep.in",
    "Flutter Developer",
    "Flutter Developer Dubai",
    "Flutter Developer UAE",
    "Flutter Developer Kerala",
    "Flutter Developer Kozhikode",
    "Flutter Developer India",
    "Hire Flutter Developer Kerala",
    "Freelance Flutter Developer Dubai",
    "Flutter MVP Development",
    "Flutter Consultant Kerala",
    "Full-Stack Developer",
    "Founding Engineer",
    "Remote Flutter Developer",
    "Mobile App Developer Dubai",
    "Flutter Web Developer",
    "Next.js Developer India",
    "Node.js Developer",
    "PostgreSQL Developer",
    "Clean Architecture Flutter",
    "dirham_symbol",
    "dirham-kit",
    "UAE Dirham npm package",
    "Dr Plus Home Healthcare",
    "Dr Plus Team",
  ],
  authors: [{ name: "Nadeer E P", url: siteUrl }],
  creator: "Nadeer E P",
  publisher: "Nadeer E P",
  alternates: {
    canonical: siteUrl,
    languages: {
      "en-US": siteUrl,
      "en-IN": siteUrl,
      "en-AE": siteUrl,
      "x-default": siteUrl,
    },
  },
  verification: {
    google: ["BNlDQi7oSQEuSt5A02l5HY7xPJcP62plsAL2ktydd30", "BUpT6ky_RDU5c3PEXpDc3eTXmAF8nAK2IXda8VAhciI"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.png", sizes: "1024x1024", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Nadeer E P | Flutter & Full-Stack Developer — Kerala & Dubai",
    description:
      "Production-grade mobile and full-stack applications. Sole engineer behind Dr Plus (Dubai Healthcare on iOS & Android) and author of dirham_symbol on pub.dev (160/160 pts).",
    url: siteUrl,
    siteName: "Nadeer E P Portfolio",
    images: [
      {
        url: "/crossing/share.jpg",
        width: 1200,
        height: 630,
        alt: "Nadeer E P, Flutter and full-stack developer. A wooden ship leaves Kozhikode with app crates on deck.",
      },
      {
        url: "/icon.png",
        width: 1024,
        height: 1024,
        alt: "Nadeer E P Official Logo",
      },
    ],
    locale: "en_US",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nadeer E P | Flutter & Full-Stack Developer — Kerala & Dubai",
    description:
      "Founding Engineer & Full-Stack Flutter Developer based in Kerala & Dubai. Sole engineer behind Dr Plus and creator of dirham_symbol on pub.dev.",
    images: ["/crossing/share.jpg"],
  },
  other: {
    "geo.region": "IN-KL, AE-DU",
    "geo.placename": "Kozhikode, Kerala, India; Dubai, United Arab Emirates",
    "geo.position": "11.2588;75.7804",
    ICBM: "11.2588, 75.7804",
    "target-country": "IN, AE, US, GB, CA",
    coverage: "Worldwide",
    distribution: "Global",
    rating: "General",
    "revisit-after": "7 days",
    author: "Nadeer E P",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Nadeer E P",
      alternateName: ["Nadeer EP", "Nadeer", "nadeerep07", "Nadeer E P Developer"],
      jobTitle: "Flutter Developer | Founding Engineer & Full-Stack Developer",
      hasOccupation: {
        "@type": "Occupation",
        name: "Flutter Developer",
        occupationalCategory: "15-1252.00",
        skills: "Flutter, Dart, Mobile App Development, iOS, Android, Node.js, Next.js, PostgreSQL",
      },
      description:
        "Flutter and full-stack developer with over a year of experience building production mobile and web applications using Flutter, Node.js, Next.js, and PostgreSQL. Sole engineer behind Dr Plus production healthcare platform in Dubai and author of dirham_symbol on pub.dev (160/160 pub points).",
      url: siteUrl,
      image: `${siteUrl}${PROFILE.portrait?.picture ?? "/icon.png"}`,
      email: "mailto:nadeerep.dev@gmail.com",
      telephone: "+919207874848",
      nationality: "Indian",
      knowsLanguage: ["en", "ml", "hi"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kozhikode",
        addressRegion: "Kerala",
        postalCode: "673001",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 11.2588,
        longitude: 75.7804,
      },
      workLocation: [
        {
          "@type": "Place",
          name: "Kozhikode, Kerala, India",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Kozhikode",
            addressRegion: "Kerala",
            addressCountry: "IN",
          },
        },
        {
          "@type": "Place",
          name: "Dubai, United Arab Emirates",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Dubai",
            addressCountry: "AE",
          },
        },
      ],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "Project inquiries",
        email: "nadeerep.dev@gmail.com",
        telephone: "+919207874848",
        availableLanguage: ["English", "Malayalam", "Hindi"],
        areaServed: ["India", "United Arab Emirates", "Worldwide"],
      },
      sameAs: [
        "https://www.nadeerep.in",
        "https://nadeerep.in",
        "https://github.com/nadeerep07",
        "https://www.linkedin.com/in/nadeerep/",
        "https://pub.dev/packages/dirham_symbol",
        "https://www.npmjs.com/package/dirham-kit",
        "https://play.google.com/store/apps/details?id=com.drplus.homecare.user",
        "https://apps.apple.com/in/app/dr-plus-home-healthcare/id6757393421",
        "https://play.google.com/store/apps/details?id=com.drplus.staff",
        "https://apps.apple.com/in/app/dr-plus-team/id6827041110",
        "https://interview-mind-pro.vercel.app/",
        "https://www.finovision.net/",
        "https://duotek.ae/",
      ],
      worksFor: [
        {
          "@type": "Organization",
          name: "Dr Plus Star Home Healthcare",
          location: "Dubai, UAE",
        },
      ],
      alumniOf: [
        {
          "@type": "EducationalOrganization",
          name: "Manipal University Jaipur",
        },
        {
          "@type": "EducationalOrganization",
          name: "Brototype",
        },
      ],
      hasCredential: [
        {
          "@type": "EducationalOccupationalCredential",
          name: "Google Play Store Listing Certificate",
          credentialCategory: "Certificate",
          recognizedBy: {
            "@type": "Organization",
            name: "Google Play Academy",
          },
        },
        {
          "@type": "EducationalOccupationalCredential",
          name: "Introduction to DevOps",
          credentialCategory: "Certificate",
          recognizedBy: {
            "@type": "Organization",
            name: "IBM / Coursera",
          },
          url: "https://coursera.org/verify/J754RUM09U89",
        },
        {
          "@type": "EducationalOccupationalCredential",
          name: "AI Tools & Claude Workshop",
          credentialCategory: "Certificate",
          recognizedBy: {
            "@type": "Organization",
            name: "be10x",
          },
        },
      ],
      knowsAbout: [
        "Flutter",
        "Dart",
        "Next.js",
        "React",
        "Node.js",
        "PostgreSQL",
        "MongoDB",
        "Supabase",
        "Firebase",
        "AWS S3",
        "Riverpod",
        "BLoC",
        "Provider",
        "Clean Architecture",
        "MVVM",
        "REST APIs",
        "Fastify",
        "CI/CD with GitHub Actions",
        "Google Play Console",
        "App Store Connect",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "Nadeer E P | Flutter Developer in Kerala & Dubai",
      description:
        "Official portfolio and engineering showcase of Nadeer E P — Founding Engineer & Flutter Developer based in Kozhikode, Kerala and Dubai, UAE.",
      publisher: {
        "@id": `${siteUrl}/#person`,
      },
      inLanguage: "en",
    },
    {
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/#service`,
      name: "Nadeer E P — Flutter & Full-Stack Engineering Services",
      description:
        "Independent software engineering consultancy specializing in turnkey Flutter mobile app development, Next.js web applications, and backend systems for startups and businesses.",
      url: siteUrl,
      provider: {
        "@id": `${siteUrl}/#person`,
      },
      areaServed: ["India", "United Arab Emirates", "Worldwide"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kozhikode",
        addressRegion: "Kerala",
        postalCode: "673001",
        addressCountry: "IN",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Engineering Solutions",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Turnkey Mobile App Development (iOS & Android)",
              description:
                "End-to-end Flutter engineering taking products from idea to App Store and Google Play launch.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Full-Stack Web & SaaS Platforms",
              description:
                "Production Next.js, Node.js, and PostgreSQL web platforms built for speed and scale.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Backend APIs & Payment Gateway Integration",
              description:
                "REST APIs with UAE and India payment gateway integrations (Urban Ledger, Tap, Razorpay).",
            },
          },
        ],
      },
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profilepage`,
      url: siteUrl,
      name: "Nadeer E P — Flutter & Full-Stack Developer Portfolio",
      mainEntity: {
        "@id": `${siteUrl}/#person`,
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: SCENES.map(({ id, label }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: label,
        item: i ? `${siteUrl}#${id}` : siteUrl,
      })),
    },
    {
      "@type": "SoftwareApplication",
      name: "Dr Plus Home Healthcare",
      operatingSystem: "Android, iOS",
      applicationCategory: "HealthApplication",
      url: "https://apps.apple.com/in/app/dr-plus-home-healthcare/id6757393421",
      sameAs: [
        "https://play.google.com/store/apps/details?id=com.drplus.homecare.user",
        "https://apps.apple.com/in/app/dr-plus-home-healthcare/id6757393421",
      ],
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Home healthcare app for patients in Dubai: nurses, doctor visits and blood tests at home. Live on iOS and Android.",
    },
    {
      "@type": "SoftwareApplication",
      name: "Dr Plus Team",
      operatingSystem: "Android, iOS",
      applicationCategory: "HealthApplication",
      url: "https://apps.apple.com/in/app/dr-plus-team/id6827041110",
      sameAs: [
        "https://play.google.com/store/apps/details?id=com.drplus.staff",
        "https://apps.apple.com/in/app/dr-plus-team/id6827041110",
      ],
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "The staff app of Dr Plus, for nurses and doctors. Built with Flutter, live on iOS and Android.",
    },
    {
      "@type": "SoftwareSourceCode",
      name: "dirham_symbol",
      programmingLanguage: "Dart",
      runtimePlatform: "Flutter",
      codeRepository: "https://github.com/nadeerep07/dirham-symbol",
      license: "https://opensource.org/license/mit",
      url: "https://pub.dev/packages/dirham_symbol",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Open-source Flutter/Dart package for standardized UAE Dirham (AED) currency symbol formatting with 160/160 pub points on pub.dev.",
    },
    {
      "@type": "SoftwareSourceCode",
      name: "dirham-kit",
      programmingLanguage: "JavaScript",
      codeRepository: "https://github.com/nadeerep07/dirham-kit",
      license: "https://opensource.org/license/mit",
      url: "https://www.npmjs.com/package/dirham-kit",
      sameAs: "https://nadeerep07.github.io/dirham-kit/",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Open-source npm package that formats and parses UAE Dirham (AED) amounts, calculates in exact fils, and includes React and Next.js components.",
    },
    {
      "@type": "SoftwareApplication",
      name: "Finovision",
      operatingSystem: "Web",
      applicationCategory: "FinanceApplication",
      url: "https://www.finovision.net/",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Website for a finance advisory firm in Sharjah, built with Next.js, React and TypeScript.",
    },
    {
      "@type": "SoftwareApplication",
      name: "Duotek",
      operatingSystem: "Web",
      applicationCategory: "BusinessApplication",
      url: "https://duotek.ae/",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Website for a Dubai company that installs and supports IT and building systems, built with Next.js.",
    },
    {
      "@type": "SoftwareApplication",
      name: "InterviewMind Pro",
      operatingSystem: "Web",
      applicationCategory: "EducationalApplication",
      url: "https://interview-mind-pro.vercel.app/",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description: "AI-powered interview preparation coach with automated questions and smart evaluation.",
    },
    {
      "@type": "SoftwareApplication",
      name: "QuickPitch",
      operatingSystem: "Android",
      applicationCategory: "BusinessApplication",
      url: "https://play.google.com/store/apps/details?id=com.quickpitch",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Two-sided Flutter service marketplace with Google Maps integration and Razorpay payments.",
    },
    {
      "@type": "SoftwareApplication",
      name: "InvoZoyo",
      operatingSystem: "Android",
      applicationCategory: "BusinessApplication",
      url: "https://play.google.com/store/apps/details?id=com.zoyo.bathware",
      author: {
        "@id": `${siteUrl}/#person`,
      },
      description:
        "Offline-first retail billing and inventory management POS application built on local Hive database.",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${rakkas.variable} ${anek.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
