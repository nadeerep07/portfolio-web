import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nadeer E P | Flutter & Full-Stack Developer",
    short_name: "Nadeer E P",
    description:
      "Official portfolio of Nadeer E P — Founding Engineer, Flutter & Full-Stack Developer based in Kerala, India and Dubai, UAE.",
    start_url: "/",
    display: "standalone",
    background_color: "#a9ddd3",
    theme_color: "#0b2f3a",
    icons: [
      {
        src: "/icon-48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "1024x1024",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
