import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["'The Seasons'", "Georgia", "serif"],
        sans: ["'The Seasons'", "Georgia", "serif"],
        handwriting: ["'Great Vibes'", "cursive"],
      },
      colors: {
        crema: "#F0EDE9",
        grisCalido: "#E7E5E2",
        grisAzulado: "#E0E2E5",
        verdeOscuro: "#486030",
        verdeMedio: "#607848",
        verdeClaro: "#90A860",
        verdeProfundo: "#304830",
        rojoAdorno: "#A84848",
        rojoRosado: "#A86060",
        rosaFrambuesa: "#A84860",
        mauveRosado: "#A86078",
        doradoApagado: "#A89048",
        amarilloVerdoso: "#A8A860",
      },
    },
  },
  plugins: [],
};

export default config;
