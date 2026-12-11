import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0B3D2E",
        secondary: "#00DFE8",
        background: "#F3F6F4",
        darktext: "#1A2E26",
        dove: {
          cyan: "#00DFE8",
          "cyan-soft": "#DFF8F9",
          green: "#0B3D2E",
          ink: "#1A2E26",
          muted: "#5C6E66",
          surface: "#F3F6F4",
          paper: "#FAFBFA",
        },
      },
      fontFamily: {
        sans: ["var(--font-body)", "Segoe UI", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
