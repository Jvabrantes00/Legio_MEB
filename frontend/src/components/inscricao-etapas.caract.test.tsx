// @vitest-environment jsdom
// TESTE PROTEGIDO do L3h: contrato das 5 etapas. O DEV nao altera.
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../lib/sia-api", () => ({ ensureCsrfToken: vi.fn().mockResolvedValue("csrf-publico") }));

import { PublicRegistrationForm } from "./PublicRegistrationForm";
import { buildPublicRegistrationPayload, emptyPublicRegistrationValues, type PublicRegistrationEncounter } from "../lib/public-registration-contract";

const encounter: PublicRegistrationEncounter = {
  titulo: "Encontro Ficticio", tipo: "Escalada", inscricoes_abrem_em: "2030-01-01T00:00:00-03:00",
  inscricoes_encerram_em: "2030-05-01T00:00:00-03:00", inscricoes_abertas: true, primeiro_dia_oficial: "2030-06-01",
};
const ID = "123e4567-e89b-42d3-a456-426614174000";

beforeEach(() => { Object.defineProperty(window, "scrollTo", { value: vi.fn(), writable: true }); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const botao = (name: string) => screen.getByRole("button", { name });
const radio = (grupo: RegExp, name: string) => within(screen.getByRole("group", { name: grupo })).getByRole("radio", { name });

describe("inscrição em 5 etapas", () => {
  it("valida por etapa, guarda os dados ao voltar e envia uma vez o mesmo payload", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json(encounter))
      .mockResolvedValueOnce(Response.json({ mensagem: "ok" }, { status: 201 }));
    const user = userEvent.setup();
    render(<PublicRegistrationForm publicId={ID} />);
    await screen.findByRole("heading", { name: "Encontro Ficticio" });

    expect(screen.getByText("Etapa 1 de 5")).toBeTruthy();
    expect(screen.queryByLabelText(/^CEP/)).toBeNull();
    await user.click(botao("Continuar"));
    expect(screen.getByRole("alert").textContent).toContain("Revise os campos destacados.");
    expect(screen.getByText("Etapa 1 de 5")).toBeTruthy();

    await user.type(screen.getByLabelText(/^Nome completo/), "Pessoa Teste");
    await user.type(screen.getByLabelText(/^Data de nascimento/), "2000-01-01");
    await user.type(screen.getByLabelText(/^E-mail$/), "pessoa@example.test");
    await user.click(botao("Continuar"));
    expect(screen.getByText("Etapa 2 de 5")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();

    await user.click(botao("Voltar"));
    expect((screen.getByLabelText(/^Nome completo/) as HTMLInputElement).value).toBe("Pessoa Teste");
    await user.click(botao("Continuar"));

    await user.type(screen.getByLabelText(/^CEP/), "70000000");
    await user.type(screen.getByLabelText(/^Logradouro/), "Rua Um");
    await user.type(screen.getByLabelText(/^Número/), "1");
    await user.type(screen.getByLabelText(/^Bairro/), "Centro");
    await user.type(screen.getByLabelText(/^Cidade/), "Brasília");
    await user.type(screen.getByLabelText(/^UF/), "DF");
    await user.click(botao("Continuar"));

    expect(screen.getByText("Etapa 3 de 5")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText(/^Como conheceu o Movimento Escalada\?/), "indicacao");
    await user.selectOptions(screen.getByLabelText(/^Batismo/), "sim");
    await user.selectOptions(screen.getByLabelText(/^Primeira Comunhão/), "nao");
    await user.selectOptions(screen.getByLabelText(/^Crisma/), "nao_informado");
    await user.click(botao("Continuar"));

    expect(screen.getByText("Etapa 4 de 5")).toBeTruthy();
    await user.click(radio(/^Possui alergias\?/, "Não"));
    await user.click(radio(/^Possui intolerância ou restrição alimentar\?/, "Não"));
    await user.click(radio(/^Usa medicamentos\?/, "Não"));
    await user.click(radio(/Existe neurodivergência/, "Não"));
    await user.click(botao("Revisar inscrição"));

    expect(await screen.findByRole("heading", { name: "Revise antes de enviar" })).toBeTruthy();
    expect(screen.getByText("Etapa 5 de 5")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(botao("Editar Endereço"));
    expect((screen.getByLabelText(/^CEP/) as HTMLInputElement).value).toBe("70000-000");
    await user.click(botao("Continuar"));
    await user.click(botao("Continuar"));
    await user.click(botao("Revisar inscrição"));
    await user.click(await screen.findByRole("button", { name: "Finalizar inscrição" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Inscrição recebida com sucesso." })).toBeTruthy());

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const esperado = buildPublicRegistrationPayload({
      ...emptyPublicRegistrationValues(), nome_completo: "Pessoa Teste", data_nascimento: "2000-01-01",
      email: "pessoa@example.test", cep: "70000-000", logradouro: "Rua Um", numero: "1", bairro: "Centro",
      cidade: "Brasília", uf: "DF", como_conheceu: "indicacao", batismo: "sim", primeira_comunhao: "nao",
      crisma: "nao_informado", possui_alergias: "nao", possui_restricoes_intolerancias: "nao",
      usa_medicamentos: "nao", neurodivergencia_apoio: "nao",
    }, encounter);
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual(esperado);
  });

  it("no ESPPA o estado civil fica na etapa 2", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({ ...encounter, tipo: "Esppa" }));
    const user = userEvent.setup();
    render(<PublicRegistrationForm publicId={ID} />);
    await screen.findByRole("heading", { name: "Encontro Ficticio" });
    expect(screen.queryByRole("group", { name: /^Estado civil/ })).toBeNull();
    await user.type(screen.getByLabelText(/^Nome completo/), "Pessoa Teste");
    await user.type(screen.getByLabelText(/^Data de nascimento/), "2000-01-01");
    await user.type(screen.getByLabelText(/^E-mail$/), "pessoa@example.test");
    await user.click(botao("Continuar"));
    expect(screen.getByRole("group", { name: /^Estado civil/ })).toBeTruthy();
  });
});
