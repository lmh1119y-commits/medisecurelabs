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
        brand: {
          50: "#eef9ff",
          100: "#dcf2ff",
          500: "#0284c7",
          600: "#0369a1",
          900: "#0c4a6e",
          950: "#082f49",
        },
        mediblue: "#0066FF",
        darknavy: "#0B132B",
      },
    },
  },
  plugins: [],
};
export default config;
