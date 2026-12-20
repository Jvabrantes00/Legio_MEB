import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        escalada: {
          azul: "#0071BC",
          vermelho: "#ED1C24",
          fundo: "#F8FAFC",
          texto: "#1E293B",
        },
        sia: {
          tinta: "var(--sia-tinta)",
          acao: { DEFAULT: "var(--sia-acao)", forte: "var(--sia-acao-forte)", noturno: "var(--sia-acao-noturno)" },
          vermelho: { DEFAULT: "var(--sia-vermelho)", texto: "var(--sia-vermelho-texto)", forte: "var(--sia-vermelho-forte)" },
          branco: "var(--sia-branco)",
          nevoa: "var(--sia-nevoa)",
          suave: "var(--sia-suave)",
          linha: "var(--sia-linha)",
          "texto-sec": "var(--sia-texto-sec)",
          desativado: "var(--sia-desativado)",
          sucesso: { DEFAULT: "var(--sia-sucesso)", fundo: "var(--sia-sucesso-fundo)" },
          atencao: { DEFAULT: "var(--sia-atencao)", texto: "var(--sia-atencao-texto)", fundo: "var(--sia-atencao-fundo)" },
          neutro: { fundo: "var(--sia-neutro-fundo)" },
          recusado: { fundo: "var(--sia-recusado-fundo)" },
        },
      },
      boxShadow: { flutuante: "var(--sia-sombra-flutuante)" },
      borderRadius: { "sia-card": "14px", "sia-card-g": "18px" },
      fontFamily: { texto: ["var(--font-texto)", "sans-serif"], titulo: ["var(--font-titulo)", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
