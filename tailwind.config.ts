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
        background: "var(--background)",
        foreground: "var(--foreground)",
        teal: {
          primary: "#1D9E75",
          light: "#5DCAA5",
          surface: "#E1F5EE",
        },
        charcoal: "#2C2C2A",
      },
    },
  },
  plugins: [],
};
export default config;
