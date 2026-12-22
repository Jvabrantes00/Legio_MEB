// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { EncounterWorkspaceCapabilities, EncounterWorkspaceSummary } from "../lib/encounter-workspace-contract";
import { EncounterCandidatesFunnel } from "./EncounterCandidatesFunnel";

const resumo = {
  encontristas: { inscricoes_recebidas: 20, pendentes: 7, confirmados: 12 },
  pre_encontro: { capacidade: 15, quantidade_checkins: 5 },
} as EncounterWorkspaceSummary;
const capabilities = { acessar_pre_encontro: true } as EncounterWorkspaceCapabilities;

describe("números de Encontristas", () => {
  afterEach(cleanup);
  it("mostra os números, capacidade e vagas disponíveis", () => {
    render(<EncounterCandidatesFunnel resumo={resumo} capabilities={capabilities} />);
    expect(screen.getByText("20")).toBeTruthy();
    expect(screen.getByText("7")).toBeTruthy();
    expect(screen.getByText("12").parentElement?.textContent).toContain("15");
    expect(screen.getByText("3 vagas livres")).toBeTruthy();
    expect(screen.getByText("5")).toBeTruthy();
  });
  it("limita a barra e não mostra vagas negativas", () => {
    const { container } = render(<EncounterCandidatesFunnel resumo={{ ...resumo, pre_encontro: { ...resumo.pre_encontro, capacidade: 2 } }} capabilities={capabilities} />);
    expect(screen.getByText("0 vagas livres")).toBeTruthy();
    expect(container.querySelector('[aria-hidden="true"] > div')?.getAttribute("style")).toContain("100%");
  });
  it("omite barra e vagas sem capacidade ou acesso ao Pré-Encontro", () => {
    const { container, rerender } = render(<EncounterCandidatesFunnel resumo={{ ...resumo, pre_encontro: { ...resumo.pre_encontro, capacidade: null } }} capabilities={{ ...capabilities, acessar_pre_encontro: false }} />);
    expect(screen.queryByText(/vagas livres/)).toBeNull();
    expect(screen.queryByText("Check-ins do Pré-Encontro")).toBeNull();
    expect(container.querySelector('[aria-hidden="true"] > div')).toBeNull();
    rerender(<EncounterCandidatesFunnel resumo={{ ...resumo, pre_encontro: { ...resumo.pre_encontro, capacidade: 0 } }} capabilities={capabilities} />);
    expect(within(container).queryByText(/vagas livres/)).toBeNull();
  });
});
