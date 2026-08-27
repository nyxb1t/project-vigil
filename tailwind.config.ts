import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vigil: {
          950: "#06090e",
          900: "#0b0f17",
          850: "#0f1523",
          800: "#141c2e",
          750: "#1a243a",
          700: "#22304d",
          600: "#33466d",
          500: "#4f6a9e",
          400: "#7c97c7",
          300: "#a9c0e8",
          200: "#d0def7",
          100: "#eaf0fb",
          50: "#f5f8fd",
        },
        risk: {
          high: {
            bg: "rgba(239, 68, 68, 0.12)",
            border: "rgba(239, 68, 68, 0.4)",
            text: "#f87171",
            solid: "#ef4444",
            glow: "rgba(239, 68, 68, 0.35)",
          },
          medium: {
            bg: "rgba(245, 158, 11, 0.12)",
            border: "rgba(245, 158, 11, 0.4)",
            text: "#fbbf24",
            solid: "#f59e0b",
            glow: "rgba(245, 158, 11, 0.35)",
          },
          low: {
            bg: "rgba(34, 197, 94, 0.12)",
            border: "rgba(34, 197, 94, 0.4)",
            text: "#4ade80",
            solid: "#22c55e",
            glow: "rgba(34, 197, 94, 0.35)",
          },
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
