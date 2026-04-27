import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", "[data-theme='dark']"],
  content: ["./src/**/*.{ts,tsx,js,jsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eef3ff",
          500: "#2e4a8a",
          600: "#253a70",
          700: "#1f3a8a",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
