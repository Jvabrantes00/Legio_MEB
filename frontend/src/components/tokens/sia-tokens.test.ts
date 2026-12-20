// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
const tailwind = readFileSync(new URL("../../../tailwind.config.ts", import.meta.url), "utf8");

describe("tokens SIA", () => {
  it("define os raios e as famílias tipográficas", () => {
    expect(tailwind).toContain('"sia-card": "14px"');
    expect(tailwind).toContain('"sia-card-g": "18px"');
    expect(tailwind).toContain('texto: ["var(--font-texto)", "sans-serif"]');
    expect(tailwind).toContain('titulo: ["var(--font-titulo)", "sans-serif"]');
  });
  const tokens: Record<string, string> = {
    tinta: "#001C38", acao: "#005EE9", "acao-forte": "#0047B3", "acao-noturno": "#5B9BFF",
    vermelho: "#FD1E2E", "vermelho-texto": "#C8000F", "vermelho-forte": "#A3000C",
    branco: "#FFFFFF", nevoa: "#F6FAFD", suave: "#EAF1F7", linha: "#DCE4EC",
    "texto-sec": "#4A5B6E", desativado: "#8496A9", sucesso: "#0E7A4D", "sucesso-fundo": "#E3F3EB",
    atencao: "#A85600", "atencao-texto": "#8A4700", "atencao-fundo": "#FDF0E1",
    "neutro-fundo": "#EEF2F6", "recusado-fundo": "#FDE8EA",
    "sombra-flutuante": "0 8px 16px rgb(0 28 56 / 10%)",
  };

  it("define todos os valores uma vez e os expõe ao Tailwind", () => {
    const root = css.match(/:root\s*\{([^}]+)\}/)?.[1] ?? "";
    for (const [nome, valor] of Object.entries(tokens)) {
      expect(root).toContain(`--sia-${nome}: ${valor};`);
      expect(tailwind).toContain(`var(--sia-${nome})`);
    }
  });

  it("liga os tokens do Calendário aos valores equivalentes", () => {
    const calendar = css.match(/\.institutional-calendar\s*\{([^}]+)\}/)?.[1] ?? "";
    const equivalentes = {
      ink: "tinta", accent: "acao", danger: "vermelho", surface: "branco",
      "surface-soft": "nevoa", "event-soft": "suave", border: "linha",
    };
    for (const [nome, token] of Object.entries(equivalentes)) {
      expect(calendar).toContain(`--calendar-${nome}: var(--sia-${token});`);
    }
  });

  it("preserva o tema escalada", () => {
    const escalada = tailwind.match(/escalada:\s*\{([^}]+)\}/)?.[1] ?? "";
    for (const [nome, valor] of Object.entries({
      azul: "#0071BC", vermelho: "#ED1C24", fundo: "#F8FAFC", texto: "#1E293B",
    })) expect(escalada).toContain(`${nome}: "${valor}"`);
  });
});
