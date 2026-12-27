import type { MetadataRoute } from "next";
import { APPS, CERTIFICATES, PROFILE, SCENES } from "@/components/crossing/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.nadeerep.in";
  const lastModified = new Date();

  return SCENES.map(({ id }, i) =>
    i === 0
      ? {
          url: baseUrl,
          lastModified,
          changeFrequency: "weekly",
          priority: 1.0,
          images: [
            `${baseUrl}/crossing/share.jpg`,
            ...(PROFILE.portrait ? [`${baseUrl}${PROFILE.portrait.picture}`] : []),
            ...APPS.flatMap((app) => app.screens.map((name) => `${baseUrl}/crossing/screens/${name}.webp`)),
            ...CERTIFICATES.map(({ file }) => `${baseUrl}/crossing/certificates/${file}.webp`),
          ],
        }
      : {
          url: `${baseUrl}#${id}`,
          lastModified,
          changeFrequency: "monthly",
          priority: id === "apps" || id === "work" ? 0.9 : 0.8,
        },
  );
}
