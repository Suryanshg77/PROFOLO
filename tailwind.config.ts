import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        deepgreen: "#103F30",
        forest: "#174F3D",
        gold: "#D6AD57",
        champagne: "#E8D5A5",
        ivory: "#F8F5EC",
        darktext: "#24352D",
        muted: "#758078",
        line: "#E8E1D2",
        pos: "#1F7A5C",
        neg: "#C84B4B",
        warn: "#C98A2E"
      }
    }
  },
  plugins: []
};
export default config;