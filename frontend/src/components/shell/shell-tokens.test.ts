// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const shell = dirname(fileURLToPath(import.meta.url));
const proibido = /(?:#[\da-f]{3,8}\b|\brgba?\s*\(|\bescalada\b|\b(?:bg|text|border|outline|ring|fill|stroke|decoration|placeholder)-(?!sia-|offset-|\d+\b|(?:t|b|l|r|x|y|xs|sm|base|lg|xl|left|right|center|justify)\b)[\w\[\]#.-]+|\b(?:bg|text|border|outline|ring|fill|stroke|decoration|placeholder)-sia-[\w-]+\/[^\s"'`}]+)/i;

describe("tokens do shell", () => {
  it("rejeita cores e opacidade, aceitando classes de estrutura", () => {
    for (const exemplo of ["escalada", "#abcdef", "rgb(1, 2, 3)", "bg-gray-500", "text-white", "border-slate-200", "bg-sia-acao/10"]) expect(proibido.test(exemplo)).toBe(true);
    for (const exemplo of ["border-t", "border-b", "text-sm", "bg-sia-suave"]) expect(proibido.test(exemplo)).toBe(false);
  });
  it("usa apenas tokens de cor", () => {
    const arquivos = readdirSync(shell).filter((nome) => nome.endsWith(".tsx") && !nome.endsWith(".test.tsx"));
    if (arquivos.length > 100) throw new Error("Limite da inspeção excedido");
    for (const nome of arquivos) expect(readFileSync(join(shell, nome), "utf8"), nome).not.toMatch(proibido);
  });
});
