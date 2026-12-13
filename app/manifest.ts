import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PROFOLO — Business Profitability & Pricing Intelligence",
    short_name: "PROFOLO",
    description: "Understand Revenue. Diagnose Profit. Optimise Pricing.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F5EC",
    theme_color: "#103F30",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml"
      }
    ]
  };
}