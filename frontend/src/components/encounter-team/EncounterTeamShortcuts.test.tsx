// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import { EncounterTeamShortcuts, type TeamSection } from "./EncounterTeamShortcuts";

afterEach(cleanup);
const todas: { id: TeamSection; rotulo: string }[] = [{ id: "equipes", rotulo: "Equipes" }, { id: "formacao", rotulo: "Formação" }];
const conteudo = (ativa: TeamSection | undefined) => <><div hidden={ativa !== "equipes"}><label>Rascunho <input /></label></div><div hidden={ativa !== "formacao"}>Conteúdo da formação</div></>;

it("exibe o grupo somente com duas ou mais seções", () => {
  const view = render(<EncounterTeamShortcuts secoes={todas.slice(0, 1)}>{conteudo}</EncounterTeamShortcuts>);
  expect(screen.queryByRole("group", { name: "Seções de Equipe e Formação" })).toBeNull();
  view.rerender(<EncounterTeamShortcuts secoes={todas}>{conteudo}</EncounterTeamShortcuts>);
  expect(screen.getByRole("group", { name: "Seções de Equipe e Formação" })).toBeTruthy();
});

it("mantém conteúdo montado, valor digitado e retorna à primeira seção quando a ativa desaparece", async () => {
  const user = userEvent.setup();
  const view = render(<EncounterTeamShortcuts secoes={todas}>{conteudo}</EncounterTeamShortcuts>);
  const input = screen.getByLabelText("Rascunho") as HTMLInputElement;
  await user.type(input, "preservado");
  await user.click(screen.getByRole("button", { name: "Formação" }));
  expect(input.closest("[hidden]")).toBeTruthy();
  expect(screen.getByText("Conteúdo da formação").closest("[hidden]")).toBeNull();
  expect(screen.getByRole("button", { name: "Formação" }).getAttribute("aria-pressed")).toBe("true");
  view.rerender(<EncounterTeamShortcuts secoes={todas.slice(0, 1)}>{conteudo}</EncounterTeamShortcuts>);
  expect(input.closest("[hidden]")).toBeNull();
  expect(input.value).toBe("preservado");
  expect(screen.getByText("Conteúdo da formação").closest("[hidden]")).toBeTruthy();
});
