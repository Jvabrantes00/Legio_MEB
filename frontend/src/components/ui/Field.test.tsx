// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Field } from "./Field";

afterEach(cleanup);
describe("Field", () => {
  it("associa rótulo, ajuda e erro ao campo", async () => {
    render(<Field rotulo="Nome" ajuda="Nome completo" erro="Informe o nome" />);
    const campo = screen.getByLabelText("Nome");
    expect(campo.getAttribute("aria-invalid")).toBe("true");
    expect(campo.getAttribute("aria-describedby")?.split(" ")).toEqual([screen.getByText("Nome completo").id, screen.getByText("Informe o nome").id]);
    await userEvent.type(campo, "Ana");
    expect((campo as HTMLInputElement).value).toBe("Ana");
  });
  it("renderiza seleção e texto longo com id informado", () => {
    render(<><Field como="selecao" rotulo="Grupo"><option>Azul</option></Field><Field como="texto-longo" id="nota" rotulo="Nota" /></>);
    expect(screen.getByLabelText("Grupo").tagName).toBe("SELECT");
    expect(screen.getByLabelText("Nota").id).toBe("nota");
  });
  it("mantém a associação do rótulo ao renderizar ícone e ação", async () => {
    const user = userEvent.setup();
    render(<Field rotulo="Senha" icone={<span>Ícone</span>} acao={<button type="button">Mostrar</button>} />);
    await user.type(screen.getByLabelText("Senha"), "abc");
    expect((screen.getByLabelText("Senha") as HTMLInputElement).value).toBe("abc");
    expect(screen.getByText("Ícone")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mostrar" })).toBeTruthy();
  });
});
