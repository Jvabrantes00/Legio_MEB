import { describe, expect, it } from "vitest";
import { siaNavigation } from "./sia-navigation";
import type { SiaSession } from "./sia-capabilities";

function session(...roles: string[]): SiaSession {
  return { id: 1, username: "teste", roles, superuser: false };
}

describe("navegação para rotas existentes", () => {
  it("Formação navega em Alpinistas, Encontros e Calendário", () => {
    expect(siaNavigation(session("Formação")).map((item) => item.rota))
      .toEqual(["/alpinistas", "/encontros", "/calendario"]);
  });
  it("Fichas vê os módulos atuais", () => {
    expect(siaNavigation(session("Fichas")).map((item) => item.rota))
      .toEqual(["/", "/alpinistas", "/encontros", "/calendario"]);
    expect(siaNavigation(session("Fichas"))[0].nome).toBe("Início");
  });

  it("Comunicação não vê dashboard nem páginas inexistentes", () => {
    expect(siaNavigation(session("Comunicação")).map((item) => item.rota))
      .toEqual(["/alpinistas", "/encontros", "/calendario"]);
  });

  it("papéis sem acesso ao módulo legado de Encontros ainda leem o Calendário", () => {
    expect(siaNavigation(session("MME")).map((item) => item.rota))
      .toEqual(["/alpinistas", "/calendario"]);
  });

  it("usuário sem papel mantém sessão sem links de negócio", () => {
    expect(siaNavigation(session())).toEqual([]);
  });

  it("Eventos e Configurações permanecem no backlog, sem links 404", () => {
    expect(siaNavigation(session("Suporte")).map((item) => item.rota))
      .not.toContain("/eventos");
    expect(siaNavigation(session("Suporte")).map((item) => item.rota))
      .not.toContain("/configuracoes");
  });
});
